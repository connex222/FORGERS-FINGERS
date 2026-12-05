## 5 December 2026 — Security and abuse fixes

- **Crash fixes:** three ways for a stranger to crash the server, and end every live game, are closed: a web address containing a hidden NUL character, a connection that is reset right after being refused, and a stream of empty message pieces that used up all the server's memory.
- **Gallery limits:** one internet address can have at most 3 galleries open, and the server holds at most 500.
- **Connection limit:** at most 20 connections from one internet address. Home-network and local addresses are never limited, so a whole family on one Wi-Fi is fine.
- **Code guessing:** after 30 wrong gallery codes or saved-session tokens in a minute, that address must wait a minute.
- **Flooding:** a connection that keeps sending too many messages, or more than 120 network frames a second, is closed. A phone that stops reading is dropped instead of using more and more memory.
- **Speed:** incoming messages are joined only once complete, so messages sent in tiny pieces no longer stall the server. QR images are cached and limited to 60 a minute per address. Room saves (when saving is switched on) happen at most once a second per gallery.
- **Hang-ups:** the server now notices straight away when a phone disconnects, instead of up to a minute later.
- **Fair play:** passing now makes the same TV sound as bidding, so the room cannot hear who passed.
- **Names:** invisible characters (such as right-to-left overrides) are removed from player names; emoji are kept.
- CI pinned to Ubuntu 24.04. 14 new tests in `tests/abuse-limits-20261205.test.js`. Rules, scoring, decks and artwork are unchanged; still zero npm dependencies.

## 1.1.5-stage6e — Gallery entrance correction, 5 November 2026
- Homepage on desktop now enters the TV gallery (`/tv`); phone and `?code=` joins remain phone controllers.
- Built-in dependency-free PNG QR route with SVG fallback; tested scan decode and live server HTTP response.
- Rebuilt TV front-page join panel, gold-framed player wall with the eight original avatar portraits, empty-seat status and legible gallery code.
- Start game disabled in the TV lobby until minimum connected players/18+ consent conditions are met (server rules unchanged).
- 720p, 1080p and 4K browser-bridge QA and all existing security/scoring tests.
- No alteration to artwork image files, game scoring, decks, tokens or multiplayer transport.

## 1.1.3-stage6c — 5 November 2026 (local, not deployed)

- New original-art illustrated nine-chapter tutorial on TV and phone with Play/Pause, Next/Previous, return, captions and keyboard support.
- Original 14 MP3 assets (two procedural music tracks and 12 SFX) included and decode-verified.
- Persistent TV and new phone audio options (music/effects/voice/enable), explicit opt-in and stop-on-mute.
- Optional browser-based British-English speech for tutorial and Gavelby quips; professionally recorded Northern narrator not included.
- Added seven automated tests, isolated-browser render checks and updated reports.
- Retained all 26 approved original image files and server-authoritative game rules unchanged.
- GitHub and Render remain unchanged.

## 1.1.2-stage6b — 4 November 2026
- Responsive, art-preserving reveal panel; genuine and forgery payment explanations.
- Audited round ledger showing settled gains/losses, previous and current balances, bonus sources.
- People’s Favourite ties use responsive artwork grids.
- Grand Reckoning: original portrait podium, all four original enlarged award medals, masterpiece gallery with previous/next/pause.
- Six new automated tests; 35/35 full suite passes. Static Chromium layout checks validated 720p, 768p, 1080p and 4K mock states.
- No gameplay/server/deck changes; original assets byte-identical; no GitHub or Render deployment.

# Changelog

## 1.1.1-stage6a — 4 November 2026
- Approved Stage 6 Batch A: responsive TV gallery lobby and live QR/code, dynamic framed painting grid, Victorian phone drawing shell.
- Added independently testable gallery grid helper, six layout/integrity/HTTP tests, mobile orientation layouts and compatibility guards for legacy phases.
- Preserved all 26 original assets and the complete security/scoring/reconnect engine. No deployment.
- Browser pixel-level QA remains blocked by environment administrator navigation policy; device acceptance still required.

# FORGER'S FINGER — Repair changelog

## v1.1.0-prealpha — 4 November 2026 (local, not deployed)

- Stage 0: source ZIP baseline audited, original 26 artwork files preserved, 54+54 deck entries inventoried, missing audio/seal/fonts recorded.
- Stage 1: replaced vulnerable public-ID reconnect with 256-bit private resume tokens and constant-time hashed verification; separated TV ownership; blocked hijack, stale socket and cross-room control; added schema validation, drawing caps, origin check, HTTP headers and rate controls.
- Stage 2: strict guinea affordability, bid confirmation, Pass, exact wrong-bid transfers, no double settlements, heart voting after bid/Pass, stable ledger and award statistics.
- Stage 3: phase timer epoch guards; explicit drawing IDs/ACK/retry; reconnection during each phase; encrypted local room snapshots; restored countdowns and scoring; delayed low-player ending and deterministic Curator handover. No claim of production restart durability.
- Stage 4: zero-external-dependency locked install on Node 22+, unit/HTTP/WebSocket/flow/restart tests, `npm test`, `npm run qa`, reusable tests and scripts.
- Stage 5: working on-origin QR join SVG, manual code entry retained, functional How to Play on both devices, affordable bid choices, pass and balance indicators, persistent TV audio preference toggles; existing original art untouched. Creative assets deferred.
- Stage 6: separate AAA UI upgrade brief prepared, **not implemented**.

**No GitHub pushes, Render deployments, external databases or paid services.**
