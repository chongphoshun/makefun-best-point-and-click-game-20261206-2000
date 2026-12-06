# THE LAST LIGHTHOUSE

[![Bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/chongphoshun/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/chongphoshun/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point and click game for the [make.fun bounty](https://make.fun/c/best-point-and-click-game-20261206-2000): **Make the best point and click game**.

Storm at 23:47. The lamp is dark and the Meridian Star is coming in past the rocks. You are Ansel, the last lighthouse keeper. Maren, the keeper before you, still keeps the tower in her own way — and she remembers everything you do.

## How to play

- **Click hotspots** to explore four scenes: the Lens Room, the Spiral Stair, the Store Room and the Pier. Gold dots mark what answers back; hover to see what it does.
- **Collect six numbered items** — KEY-01, OIL-02, WICK-03, FLINT-04, CRANK-05, LENS-06 — and use them on the lamp in story order: oil, wick, spark, crank, lens. Each step lights one sector of the beam.
- **The lamp only takes what belongs to it.** A wrong item earns a word from Maren, not a random combination.
- **Maren remembers.** Her lines change with what you have done — she has kept this light for forty years.
- Keyboard: `1–6` select an inventory item, `M` toggles sound, `Esc` deselects.

## Play it

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step — plain files, vanilla canvas 2D, synthesized sound.

Screenshots are staged with `?shot=cover|explore|puzzle|light` — four deterministic states of the same game, each reachable by real play.

## Layout

- `game/src/config.js` — constants, palette, the six items, the four scenes
- `game/src/rng.js` — the seeded storm (rain, flicker, waves)
- `game/src/audio.js` — synthesized clicks, chimes and the foghorn
- `game/src/dialogue.js` — Maren's lines, including her memory of your deeds
- `game/src/world.js` — hotspots and the five-step lamp puzzle chain
- `game/src/state.js` — the single source of truth for the game
- `game/src/render.js` — painting: rooms, the keeper, the HUD, the log
- `game/src/input.js` — mouse, hover and keyboard
- `game/src/main.js` — boot, loop and screenshot staging
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

## License

MIT — see `LICENSE`.
