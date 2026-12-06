# FORGER'S FINGER — Asset Manifest

**Asset audit:** updated 5 November 2026 for Stage 6 Batch C (baseline ZIP v1.0.0). 26 original premium image files are PRESENT and decoded successfully with Pillow; PNG/WEBP signatures and basic dimensions also checked by the Node QA script. The precise SHA-256 digest of each is in `ARTWORK-CHECKSUMS.sha256`. **No original image was modified.** Licence ownership/provenance is not proven by file presence; confirm redistribution rights before commercial release.

## Existing approved imagery (unchanged)

| File | Format | Dimensions | Alpha | Status |
|---|---|---:|---|---|
| `auctioneer-shock.png` | PNG | 480×480 | Yes | PRESENT / VERIFIED |
| `auctioneer.png` | PNG | 480×480 | Yes | PRESENT / VERIFIED |
| `avatar-1.png` | PNG | 384×384 | No | PRESENT / VERIFIED |
| `avatar-2.png` | PNG | 384×384 | No | PRESENT / VERIFIED |
| `avatar-3.png` | PNG | 384×384 | No | PRESENT / VERIFIED |
| `avatar-4.png` | PNG | 384×384 | No | PRESENT / VERIFIED |
| `avatar-5.png` | PNG | 384×384 | No | PRESENT / VERIFIED |
| `avatar-6.png` | PNG | 384×384 | No | PRESENT / VERIFIED |
| `avatar-7.png` | PNG | 384×384 | No | PRESENT / VERIFIED |
| `avatar-8.png` | PNG | 384×384 | No | PRESENT / VERIFIED |
| `award-eagle.png` | PNG | 256×256 | Yes | PRESENT / VERIFIED |
| `award-favourite.png` | PNG | 256×256 | Yes | PRESENT / VERIFIED |
| `award-forger.png` | PNG | 256×256 | Yes | PRESENT / VERIFIED |
| `award-gullible.png` | PNG | 256×256 | Yes | PRESENT / VERIFIED |
| `badge-18.png` | PNG | 256×256 | Yes | PRESENT / VERIFIED |
| `bg-afterhours.webp` | WEBP | 1920×1080 | No | PRESENT / VERIFIED |
| `bg-auction.webp` | WEBP | 1920×1080 | No | PRESENT / VERIFIED |
| `bg-final.webp` | WEBP | 1920×1080 | No | PRESENT / VERIFIED |
| `bg-gallery.webp` | WEBP | 1920×1080 | No | PRESENT / VERIFIED |
| `bg-studio.webp` | WEBP | 1920×1080 | No | PRESENT / VERIFIED |
| `frame-gilt.png` | PNG | 900×1200 | Yes | PRESENT / VERIFIED |
| `icon-192.png` | PNG | 192×192 | No | PRESENT / VERIFIED |
| `icon-512.png` | PNG | 512×512 | No | PRESENT / VERIFIED |
| `logo.png` | PNG | 1000×500 | Yes | PRESENT / VERIFIED |
| `rosette.png` | PNG | 360×360 | Yes | PRESENT / VERIFIED |
| `stamp-forgery.png` | PNG | 900×450 | Yes | PRESENT / VERIFIED |

## New Stage 6 Batch C original audio (real, decoded MP3 assets)

These 14 files were locally **synthesised from newly written musical notes and mathematically generated sound waves**; no third-party recording or sample library was used. The sounds are functional original cues, not claims of professional Foley/mixing approval. All files decoded successfully with FFmpeg. User testing of actual playback remains outstanding.

| File under `public/assets/sfx/` | Duration | Status |
|---|---:|---|
| `music-lobby.mp3` | 36.65 s | **PRESENT / DECODED** — Salon waltz music |
| `music-draw.mp3` | 32.04 s | **PRESENT / DECODED** — Drawing-time music |
| `join.mp3` | 1.55 s | **PRESENT / DECODED** — Gallery welcome bell |
| `gavel.mp3` | 0.86 s | **PRESENT / DECODED** — Auction gavel |
| `submit.mp3` | 0.94 s | **PRESENT / DECODED** — Quill/approval cue |
| `bid.mp3` | 1.01 s | **PRESENT / DECODED** — Bidding paddle chime |
| `tick.mp3` | 0.29 s | **PRESENT / DECODED** — Clock pulse |
| `drumroll.mp3` | 2.34 s | **PRESENT / DECODED** — Suspense roll |
| `stamp-forgery.mp3` | 1.04 s | **PRESENT / DECODED** — Forgery mark |
| `stamp-genuine.mp3` | 1.55 s | **PRESENT / DECODED** — Genuine mark |
| `applause.mp3` | 2.66 s | **PRESENT / DECODED** — Synthetic handclaps |
| `coins.mp3` | 1.66 s | **PRESENT / DECODED** — Guinea coins |
| `fanfare.mp3` | 2.84 s | **PRESENT / DECODED** — Awards brass |
| `sad-trombone.mp3` | 2.56 s | **PRESENT / DECODED** — Comedic defeat |

## Outstanding presentation assets / rights

| Item | Status | Next action |
|---|---|---|
| `public/assets/stamp-genuine.png` | **MISSING** | Original text fallback remains; generate matching approved sample before adoption |
| `public/assets/fonts/display.woff2` | **PRESENT** — Playfair Display Regular (SIL Open Font Licence, free to bundle and sell) | Licence in `public/assets/fonts/` |
| `public/assets/fonts/body.woff2` | **PRESENT** — Alegreya Regular (SIL Open Font Licence, free to bundle and sell) | Licence in `public/assets/fonts/` |
| Fixed Lord Gavelby Northern voice recording | **NOT PRODUCED** | Browser TTS option is not a recorded/approved actor; see narration brief |

**Licence review:** all new MP3 waveforms and compositions were created procedurally in this batch, and do not embed an external recording, sample library, or synthetic voice output file. Game original artwork licensing remains unverified by possession alone; check rights before commercial release. Fonts: Playfair Display and Alegreya are bundled under the SIL Open Font Licence (licence files beside them).

## Content and protected properties

Both original decks are retained intact: **Family 54 entries / After Hours 54 entries**. No exact duplicate `(catalogue, true title)` pairs; suitability/editorial certification for 18+ entries is a separate human approval. The source art remains the approved premium set, not regenerated flat placeholders. All new SVG QR codes are generated on demand from the current host/room, are not replacements for approved art and do not carry secret tokens.


## Creative Claw originals hosted locally (18 November 2026)

The approved Creative Claw lobby music and three premium effect recordings use `public/assets/premium-sfx/`. Nine Lord Gavelby recorded tutorial chapters use `public/assets/narration/gavelby-01.mp3` to `gavelby-09.mp3`. Source URLs and clip keys remain in `CREATIVE-CLAW-AUDIO-SOURCES.json` and `PREMIUM-AUDIO-SOURCES.json` for provenance only; the game never requests Creative Claw at runtime. All 14 previously locally generated baseline tracks and effects in `public/assets/sfx/` remain unchanged for fallback playback.

**Licensing:** These were generated in the owner's Creative Claw workspace. Check provider-specific commercial redistribution permissions before external sale; ownership and licence are not independently certified.
