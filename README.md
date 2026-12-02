[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/shizi-shizi/voidstorm/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/shizi-shizi/voidstorm/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# VOIDSTORM — Rift Defender

An original neon space-defender for the make.fun **Make the best arcade game** bounty. This candidate builds on `entry-v2/`; all work for this pass is isolated in `entry-codex/`.

Destroy the swarm, chain kills to OVERDRIVE, and graze hostile fire to charge RIFT BREAK. Every third wave, the giant RIFT REAPER arrives: shatter its two side reactors, move out of the warned laser columns, then attack the exposed core through its rotating bullet spiral.

- **Move:** WASD, arrows, or mouse. **Fire:** automatic.
- **Bomb:** Space, B, Shift, or click. Clears hostile bullets and escorts, damages reactors/core, and grants brief protection. Carry three; regain one each wave.
- **Overdrive:** chain kills to ×8 for a faster five-way spread. Boss damage holds the chain.
- **Rift Break:** kills add 4 charge, grazing adds 14. At 100, automatically fire a 3.2-second piercing beam. The orbit field converts nearby red bullets into aimed return shots, paying 50 × combo each.
- **Lives:** three. A shield absorbs one hit; losing a life clears red bullets and grants two seconds of protection. The HUD names the hit cause.
- **Pause/resume:** P / Esc; Space or click also resumes. **Mute:** M.
- **Start/restart:** Space, Enter, or click. Game over shows final score, wave, kills, grazes, Reapers destroyed, Rift Breaks, and bullets returned.

## Run

From this directory:

```sh
node serve.ts
```

Open `http://localhost:8080/`. Static HTML and ES modules; no build, downloads, libraries, image assets, font files, or sound files. Art is drawn on canvas and sounds are synthesized with WebAudio. The game requests only its own files.

## Hand-in

`main.ts` remains the sole hand-in entrypoint. It copies `game/` and the four `screenshots/` images to the output directory and uses the unchanged kit library `vendor/makefun-game.ts` to write `dossier.json`. The MIT license and original three README badges are retained.

```sh
MAKEFUN_OUTPUT_DIR=/tmp/voidstorm-output node main.ts
```

Use a fresh output directory. `serve.ts`, `shots.json`, and the developer scripts are development conveniences. Nothing under `review/` is handed in by `main.ts`.

## Source

| File | Job |
|---|---|
| `game/src/world.js` | Fixed-step ship, formations, projectiles, collisions, pickups, waves and scoring |
| `game/src/rift.js` | Twin-reactor encounter, phase transition, locked laser warnings, core spiral and rewards |
| `game/src/rift-render.js` | Carrier silhouette, reactor health, broken armour, core eye and laser telegraphs |
| `game/src/storm.js` | Graze/kill charge, timed Rift Break and aimed bullet returns |
| `game/src/overdrive.js` | Combo-powered five-way weapon |
| `game/src/render.js` | Arena, sprites, HUD, title, pause, flight record and effects |
| `game/src/input.js` | Keyboard and pointer input, one-shot actions |
| `game/src/audio.js` | Original synthesized effects and music, unlocked by a user gesture |
| `game/src/config.js`, `random.js` | Tuning and seeded randomness |
| `game/src/main.js` | Browser boot, screen transitions and fixed-step animation loop |
| `game/src/shots.js` | Repeatable scenes reached with a mortal input pilot under the actual simulation |

## Screenshots

All four are unedited 1280×720 Chromium renders, each under 256 KiB. The cover is active gameplay because it receives most of the contact sheet's space.

| Image | Actual scene |
|---|---|
| `1-rift.jpg` | Wave 3 exposed core, 119 projectiles, Rift Break, ×8, score 148600 |
| `2-swarm.jpg` | Wave 4, 24 enemies, 62 projectiles, ×8, two lives, score 226450 |
| `3-reactors.jpg` | One shattered reactor, one live reactor, active laser column, escorts, score 106700 |
| `4-end.jpg` | Real game over on wave 8, final score 793475, 318 kills, 15 grazes, two Reapers destroyed |

The scenes use different seeded runs. The pilot selects an interesting frame; it never edits score, health, lives, enemies, charge, or invulnerability. The end run stops dodging after 120 simulation seconds and dies through ordinary damage. `review/contact-sheet.jpg` is a local preview only; it is not a submitted screenshot.

From the workspace root, with the existing Playwright installation:

```sh
node entry-codex/shoot-codex.mjs
node entry-codex/verify-game.mjs
```

The capture script adapts `shoot-v2.mjs` without changing it. It also asserts live steering, Space bomb, click start/bomb, pause/resume, mute/unmute, zero external requests, and zero console errors.

## Verification and verdict

See `CODEX_LOG.md` for the changes, screenshot assessment and exact verification results. Recommendation: **RESUBMIT**, after attaching the required recorded build sessions. The kit check has four passes and one expected failure, `transcripts_present`; the transcript gate has not been verified here. The kit offers no local judge grade, so this is a visual and gameplay assessment, not a promised rank.

This directory does not contain a new submission. The operator must include the recorded v1/v2 build sessions and their required parent chain, plus this Codex session and the proper run record, when bundling. Do not substitute a handwritten transcript. The game files remain in the original hand-in layout for the operator's existing submission workflow.
