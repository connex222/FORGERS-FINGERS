'use strict';
// Abuse limits added in the 5 December 2026 security review.
const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const crypto = require('node:crypto');
const http = require('node:http');
const { startServer } = require('./helpers');
const { clientIp, isLocalAddress, makeBudget, safeSend } = require('../lib/abuse');

// A tiny WebSocket client that can claim to come from a given public address
// (the server trusts X-Forwarded-For only when TRUST_PROXY=1, as on Render).
function rawWs(port, ip) {
  return new Promise((resolve, reject) => {
    const sock = net.connect(port, '127.0.0.1');
    const key = crypto.randomBytes(16).toString('base64');
    let buf = Buffer.alloc(0), open = false;
    const client = { inbox: [], closed: false, sock,
      send(obj) {
        const data = Buffer.from(JSON.stringify(obj)), mask = crypto.randomBytes(4);
        const head = data.length < 126 ? Buffer.from([0x81, 0x80 | data.length]) : Buffer.from([0x81, 0x80 | 126, data.length >> 8, data.length & 255]);
        const body = Buffer.from(data.map((b, i) => b ^ mask[i & 3]));
        sock.write(Buffer.concat([head, mask, body]));
      },
      wait(pred, ms = 3000) {
        const start = Date.now();
        return new Promise((res, rej) => { (function poll() {
          const hit = client.inbox.find(pred); if (hit) return res(hit);
          if (Date.now() - start > ms) return rej(new Error('timeout; inbox=' + JSON.stringify(client.inbox).slice(0, 400)));
          setTimeout(poll, 10); })(); });
      },
      close() { sock.destroy(); } };
    sock.on('data', chunk => {
      buf = Buffer.concat([buf, chunk]);
      if (!open) {
        const end = buf.indexOf('\r\n\r\n'); if (end < 0) return;
        const status = buf.subarray(0, end).toString().split(' ')[1];
        buf = buf.subarray(end + 4);
        if (status !== '101') { sock.destroy(); return reject(Object.assign(new Error('HTTP ' + status), { status: Number(status) })); }
        open = true; resolve(client);
      }
      while (buf.length >= 2) {
        let len = buf[1] & 127, p = 2;
        if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); p = 4; }
        else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); p = 10; }
        if (buf.length < p + len) return;
        const op = buf[0] & 15, payload = buf.subarray(p, p + len); buf = buf.subarray(p + len);
        if (op === 1) client.inbox.push(JSON.parse(payload.toString()));
        if (op === 8) client.closed = true;
      }
    });
    sock.on('close', () => { client.closed = true; });
    sock.on('error', reject);
    sock.write(`GET /ws HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\nX-Forwarded-For: ${ip}\r\n\r\n`);
  });
}

function get(port, rawPath) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: rawPath }, res => { res.resume(); res.on('end', () => resolve(res.statusCode)); });
    req.on('error', reject); req.end();
  });
}

const PROXY = { env: { TRUST_PROXY: '1' } };

test('a NUL byte or bad encoding in the address gets 400 and does not crash the server', async () => {
  const s = await startServer();
  try {
    assert.equal(await get(s.port, '/a%00b'), 400);
    assert.equal(await get(s.port, '/%E0'), 400);
    assert.equal(await get(s.port, '/health'), 200);
    assert.equal(s.child.exitCode, null);
  } finally { await s.stop(); }
});

test('one public address can open at most 3 galleries', async () => {
  const s = await startServer(PROXY);
  const socks = [];
  try {
    for (let i = 0; i < 3; i++) {
      const c = await rawWs(s.port, '203.0.113.5'); socks.push(c);
      c.send({ t: 'tv_create' });
      await c.wait(m => m.t === 'tv_ok');
    }
    const extra = await rawWs(s.port, '203.0.113.5'); socks.push(extra);
    extra.send({ t: 'tv_create' });
    assert.equal((await extra.wait(m => m.t === 'error' || m.t === 'tv_ok')).code, 'too_many_rooms');
    const other = await rawWs(s.port, '198.51.100.7'); socks.push(other);
    other.send({ t: 'tv_create' });
    assert.ok(await other.wait(m => m.t === 'tv_ok'));
  } finally { socks.forEach(c => c.close()); await s.stop(); }
});

test('one public address can hold at most 20 connections; home networks are exempt', async () => {
  const s = await startServer(PROXY);
  const socks = [];
  try {
    for (let i = 0; i < 20; i++) socks.push(await rawWs(s.port, '203.0.113.9'));
    await assert.rejects(rawWs(s.port, '203.0.113.9'), e => e.status === 403);
    socks.pop().close();
    await new Promise(r => setTimeout(r, 150));
    socks.push(await rawWs(s.port, '203.0.113.9'));
    for (let i = 0; i < 25; i++) socks.push(await rawWs(s.port, '192.168.1.20'));
  } finally { socks.forEach(c => c.close()); await s.stop(); }
});

test('guessing gallery codes is limited to 30 wrong tries a minute', async () => {
  const s = await startServer(PROXY);
  const socks = [];
  try {
    const tvc = await rawWs(s.port, '198.51.100.1'); socks.push(tvc);
    tvc.send({ t: 'tv_create' });
    const { code } = await tvc.wait(m => m.t === 'tv_ok');
    const guesser = await rawWs(s.port, '203.0.113.44'); socks.push(guesser);
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let sent = 0;
    for (let i = 0; sent < 30; i++) {
      const guess = 'Z' + letters[Math.floor(i / 576) % 24] + letters[Math.floor(i / 24) % 24] + letters[i % 24];
      if (guess === code) continue;
      guesser.inbox.length = 0;
      guesser.send({ t: 'join', code: guess, name: 'X' });
      assert.equal((await guesser.wait(m => m.t === 'error')).code, 'noroom');
      sent++;
    }
    guesser.inbox.length = 0;
    guesser.send({ t: 'join', code, name: 'X' });
    assert.equal((await guesser.wait(m => m.t === 'error' || m.t === 'joined')).code, 'slow_down');
    const friend = await rawWs(s.port, '198.51.100.2'); socks.push(friend);
    friend.send({ t: 'join', code, name: 'Pal' });
    assert.ok(await friend.wait(m => m.t === 'joined'));
  } finally { socks.forEach(c => c.close()); await s.stop(); }
});

test('a connection that keeps flooding past the rate limit is closed', async () => {
  const s = await startServer(PROXY);
  try {
    const c = await rawWs(s.port, '203.0.113.60');
    for (let i = 0; i < 400; i++) c.send({ t: 'ping' });
    const start = Date.now();
    while (!c.closed && Date.now() - start < 3000) await new Promise(r => setTimeout(r, 20));
    assert.equal(c.closed, true);
    c.close();
  } finally { await s.stop(); }
});

test('hidden format characters are removed from player names', async () => {
  const s = await startServer();
  try {
    const tvc = await rawWs(s.port, '127.0.0.1');
    tvc.send({ t: 'tv_create' });
    const { code } = await tvc.wait(m => m.t === 'tv_ok');
    const p = await rawWs(s.port, '127.0.0.1');
    p.send({ t: 'join', code, name: 'Ev‮il​' });
    assert.equal((await p.wait(m => m.t === 'joined')).name, 'Evil');
    const q = await rawWs(s.port, '127.0.0.1');
    q.send({ t: 'join', code, name: '\u{1F468}‍\u{1F3A8}' });
    assert.equal((await q.wait(m => m.t === 'joined')).name, '\u{1F468}‍\u{1F3A8}');
    tvc.close(); p.close(); q.close();
  } finally { await s.stop(); }
});

test('a client that stops reading is dropped instead of buffering forever', () => {
  const s = { readyState: 1, bufferedAmount: 0, sent: 0, send() { this.sent++; }, terminate() { this.readyState = 3; this.terminated = true; } };
  assert.equal(safeSend(s, 'x', 1000), true);
  s.bufferedAmount = 5000;
  assert.equal(safeSend(s, 'x', 1000), false);
  assert.equal(s.terminated, true);
});

test('client address: right-most X-Forwarded-For only behind a trusted proxy', () => {
  const req = { headers: { 'x-forwarded-for': '1.2.3.4, 203.0.113.8' }, socket: { remoteAddress: '10.0.0.5' } };
  assert.equal(clientIp(req, { RENDER: 'true' }), '203.0.113.8');
  assert.equal(clientIp(req, {}), '10.0.0.5');
  for (const ip of ['127.0.0.1', '::1', '10.1.2.3', '192.168.0.9', '172.20.0.1', '::ffff:192.168.1.1', 'fd12::1']) assert.ok(isLocalAddress(ip), ip);
  for (const ip of ['203.0.113.8', '172.32.0.1', '8.8.8.8']) assert.ok(!isLocalAddress(ip), ip);
  const b = makeBudget(2);
  assert.equal(b('k', 0), true); assert.equal(b('k', 1), true); assert.equal(b('k', 2), false);
  assert.equal(b('k', 60001), true);
});

function rawUpgrade(port, extraHeaders = '', path = '/ws') {
  const sock = net.connect(port, '127.0.0.1');
  sock.on('error', () => {});
  sock.write(`GET ${path} HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${crypto.randomBytes(16).toString('base64')}\r\nSec-WebSocket-Version: 13\r\n${extraHeaders}\r\n`);
  return sock;
}

test('resetting a refused upgrade does not crash the server', async () => {
  const s = await startServer();
  try {
    for (let i = 0; i < 300; i++) {
      const sock = rawUpgrade(s.port, 'Origin: http://evil.example\r\n', i % 2 ? '/ws' : '/wsx');
      sock.resetAndDestroy();
    }
    await new Promise(r => setTimeout(r, 300));
    assert.equal(s.child.exitCode, null);
    assert.equal(await get(s.port, '/health'), 200);
  } finally { await s.stop(); }
});

test('endless empty continuation frames are refused', async () => {
  const s = await startServer();
  try {
    const c = await rawWs(s.port, '127.0.0.1');
    const mask = Buffer.alloc(4);
    c.sock.write(Buffer.concat([Buffer.from([0x01, 0x81]), mask, Buffer.from('{')]));   // text frame, no FIN
    const empty = Buffer.concat([Buffer.from([0x00, 0x80]), mask]);
    c.sock.write(Buffer.concat(Array(100).fill(empty)));
    const start = Date.now();
    while (!c.closed && Date.now() - start < 2000) await new Promise(r => setTimeout(r, 20));
    assert.equal(c.closed, true);
    c.close();
  } finally { await s.stop(); }
});

test('a flood of control frames is cut off', async () => {
  const s = await startServer();
  try {
    const c = await rawWs(s.port, '127.0.0.1');
    const ping = Buffer.concat([Buffer.from([0x89, 0x80]), Buffer.alloc(4)]);
    c.sock.write(Buffer.concat(Array(500).fill(ping)));
    const start = Date.now();
    while (!c.closed && Date.now() - start < 2000) await new Promise(r => setTimeout(r, 20));
    assert.equal(c.closed, true);
    c.close();
  } finally { await s.stop(); }
});

test('a message split into tiny pieces still arrives intact', async () => {
  const s = await startServer();
  try {
    const c = await rawWs(s.port, '127.0.0.1');
    const data = Buffer.from(JSON.stringify({ t: 'ping', pad: 'x'.repeat(3000) })), mask = crypto.randomBytes(4);
    const frame = Buffer.concat([Buffer.from([0x81, 0x80 | 126, data.length >> 8, data.length & 255]), mask, Buffer.from(data.map((b, i) => b ^ mask[i & 3]))]);
    for (let i = 0; i < frame.length; i += 7) { c.sock.write(frame.subarray(i, i + 7)); if (i % 700 === 0) await new Promise(r => setTimeout(r, 1)); }
    assert.ok(await c.wait(m => m.t === 'pong'));
    c.close();
  } finally { await s.stop(); }
});

test('QR images: cached, and limited to 60 a minute per public address', async () => {
  const s = await startServer(PROXY);
  try {
    const ask = () => new Promise((resolve, reject) => {
      http.get({ host: '127.0.0.1', port: s.port, path: '/qr.png?code=ABCD', headers: { 'X-Forwarded-For': '203.0.113.70' } }, res => { res.resume(); res.on('end', () => resolve(res.statusCode)); }).on('error', reject);
    });
    for (let i = 0; i < 60; i++) assert.equal(await ask(), 200);
    assert.equal(await ask(), 429);
    assert.equal(await get(s.port, '/qr.png?code=ABCD'), 200);   // local addresses are not limited
  } finally { await s.stop(); }
});

test('passing makes the same TV sound as bidding', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'server.js'), 'utf8');
  const pass = src.slice(src.indexOf("case 'pass':"), src.indexOf("case 'heart':"));
  assert.match(pass, /t: 'sfx', name: 'bid'/);
});
