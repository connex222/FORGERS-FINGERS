'use strict';

const { test } = require('node:test');
const { startServer, tv, player, connect, enterDraw, submit, assert } = require('./helpers');

test('eight-player match preserves auction outcomes, spotlight timing and Master rotation', async t => {
  const server = await startServer();
  t.after(() => server.stop());
  const host = await tv(server.port);
  const artists = [];
  t.after(() => { host.c.close(); artists.forEach(artist => artist.c.close()); });
  for (let i = 0; i < 8; i++) artists.push(await player(server.port, host.code, 'Artist ' + i));
  const lobby = await host.c.wait('state', s => s.players.length === 8);
  assert.equal(lobby.matchEstimateMinutes, 25);
  artists[0].c.send({ t: 'settings', drawTime: 60, laps: 2 });
  assert.equal((await host.c.wait('state', s => s.settings.laps === 2)).matchEstimateMinutes, 41);
  artists[0].c.send({ t: 'settings', laps: 1 });
  await host.c.wait('state', s => s.settings.drawTime === 60 && s.settings.laps === 1);
  artists[0].c.send({ t: 'cmd', cmd: 'start' });

  const masters = new Set();
  for (let round = 1; round <= artists.length; round++) {
    await host.c.wait('state', s => s.phase === 'intro' && s.round === round);
    host.c.send({ t: 'tv_cmd', cmd: 'skip' });
    const draw = await host.c.wait('state', s => s.phase === 'draw' && s.round === round);
    masters.add(draw.masterId);
    for (const artist of artists) await submit(artist, round);
    await host.c.wait('state', s => s.phase === 'auction' && s.round === round);
    const letters = {};
    for (const artist of artists) {
      const gallery = await artist.c.wait('lots', m => m.round === round);
      letters[artist.pid] = gallery.lots.find(lot => lot.mine).letter;
    }
    const collectors = artists.filter(artist => artist.pid !== draw.masterId);
    const offset = (round - 1) % collectors.length;
    const [correct, fooled, forger, ...otherCollectors] = collectors.slice(offset).concat(collectors.slice(0, offset));
    correct.c.send({ t: 'bid', lot: letters[draw.masterId], amount: 1 });
    await correct.c.wait('bid_accepted', m => m.round === round);
    fooled.c.send({ t: 'bid', lot: letters[forger.pid], amount: 3 });
    await fooled.c.wait('bid_accepted', m => m.round === round);
    for (const collector of [forger, ...otherCollectors]) {
      collector.c.send({ t: 'pass' });
      await collector.c.wait('pass_accepted', m => m.round === round);
    }
    const reveal = await host.c.wait('state', s => s.phase === 'reveal' && s.round === round);
    assert.equal(reveal.results.lots.length, 8);
    assert.deepEqual(reveal.results.spotlights, [letters[forger.pid], letters[draw.masterId]]);
    assert.deepEqual(reveal.results.transfers, [{ from: fooled.pid, to: forger.pid, amount: 300 }]);
    assert.equal(reveal.results.masterEarned, 200);
    assert.ok(reveal.timeLeft > 11000 && reveal.timeLeft <= 11700);
    host.c.send({ t: 'tv_cmd', cmd: 'next' });
    await host.c.wait('state', s => s.phase === 'scores' && s.round === round);
    host.c.send({ t: 'tv_cmd', cmd: 'next' });
  }
  const final = await host.c.wait('state', s => s.phase === 'final');
  assert.equal(masters.size, 8);
  assert.equal(final.final.ranking.length, 8);
});

test('Curator reconnect grace protects pending painting and bidding without inventing a Pass', async t => {
  const server = await startServer({ env: { FF_TEST_RECONNECT_GRACE_MS: '600' } });
  t.after(() => server.stop());
  const host = await tv(server.port);
  const artists = [];
  t.after(() => { host.c.close(); artists.forEach(artist => artist.c.close()); });
  for (const name of ['Ada', 'Bea', 'Cleo']) artists.push(await player(server.port, host.code, name));
  const draw = await enterDraw(host.c, artists);
  const [returning, missing] = artists.filter(artist => artist.pid !== draw.masterId);

  returning.c.close();
  await host.c.wait('state', s => s.reconnectGraceMs > 0);
  host.c.send({ t: 'tv_cmd', cmd: 'skip' });
  await host.c.wait('toast', m => m.msg.includes('reconnecting'));
  returning.c = await connect(server.port);
  returning.c.send({ t: 'join', code: host.code, pid: returning.pid, resumeToken: returning.resumeToken });
  await returning.c.wait('state', s => s.phase === 'draw' && !s.you.submitted);
  for (const artist of artists) await submit(artist, draw.round);
  await host.c.wait('state', s => s.phase === 'auction');

  missing.c.close();
  await host.c.wait('state', s => s.phase === 'auction' && s.reconnectGraceMs > 0);
  host.c.send({ t: 'tv_cmd', cmd: 'skip' });
  await host.c.wait('toast', m => m.msg.includes('reconnecting'));
  returning.c.send({ t: 'pass' });
  await returning.c.wait('pass_accepted');
  await new Promise(resolve => setTimeout(resolve, 650));
  host.c.send({ t: 'tv_cmd', cmd: 'skip' });
  const reveal = await host.c.wait('state', s => s.phase === 'reveal');
  assert.equal(reveal.players.find(p => p.id === missing.pid).bid, false);
  assert.equal(reveal.players.find(p => p.id === returning.pid).bid, true);
  assert.equal(reveal.results.totalBids, 0);
  assert.deepEqual(reveal.results.spotlights, [reveal.results.genuine]);

  missing.c = await connect(server.port);
  missing.c.send({ t: 'join', code: host.code, pid: missing.pid, resumeToken: missing.resumeToken });
  assert.equal((await missing.c.wait('state', s => s.phase === 'reveal')).you.bid, null);
});
