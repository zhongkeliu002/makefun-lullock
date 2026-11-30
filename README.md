# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zhongkeliu002/makefun-lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zhongkeliu002/makefun-lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable web app for desktop Chrome. One slow
session: turn a crescent moon into the stars, watch the moonlit garden
gradually dim and quiet, and end on a short breathing cue. There is no
score, no timer, no fail state and no fast action — the whole point is a
calm wind-down for an adult who plays to switch off.

## How to open it

Open `game/index.html` in desktop Chrome. No install, no network, no
account. (Or run `node serve.ts` in this repository and open
http://localhost:8080.)

## How to play

- **Drag the crescent moon** with the mouse, or nudge it with the
  **← → arrow keys**. It turns slowly on purpose.
- Settle its bright tip star onto the middle star of the faint
  constellation ring. As the moon comes home, the garden dims and the
  sound quiets.
- When the moon settles, a soft chime sounds and the session closes on
  **four slow breaths** — breathe in as the circle grows, breathe out
  as it shrinks — then "Good night."
- Sound is made live by WebAudio (a soft pad and wind, no audio files)
  and starts only after your first click or drag. Press **m** to mute.
  Click again after "Good night." to play once more.

## Files

- `game/index.html` — the page (open this).
- `game/src/config.js` — tuning: timings, palette, dial geometry.
- `game/src/world.js` — the puzzle state: angle, progress, dimming, phases.
- `game/src/render.js` — the canvas painting: sky, stars, moon, garden.
- `game/src/input.js` — dragging and arrow keys, deliberately slow.
- `game/src/audio.js` — the generative lullaby: pad and wind, quiets as you settle.
- `game/src/shots.js` — the `?shot=start|play|end` scenes for screenshots.
- `game/src/main.js` — boot and the one loop.
- `game/src/random.js` — seeded random, so a seed gives the same garden.
- `screenshots/` — the session as it goes: start, dimmed mid-play, breathing cue.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` (see the make.fun kit).
- `serve.ts` — a tiny local static server for development.

## License

MIT — see `LICENSE`.
