[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/shizi-shizi/voidstorm/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/shizi-shizi/voidstorm/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# VOIDSTORM — Rift Defender / Salvage Run

An original neon space-defender for make.fun's **Make the best arcade game** bounty. This v4 candidate is isolated in `entry-v4/`, copied from v3's `entry-codex/`. Nothing has been submitted or pushed.

Destroy the swarm, chain kills to ×8 OVERDRIVE, and graze hostile fire to charge RIFT BREAK. Every third wave brings the giant twin-reactor RIFT REAPER. Break the reactors, dodge the warned laser columns, and destroy the exposed core. Then salvage its wreck: **choose one of three permanent upgrades from six systems** and build a stronger ship for the next encounter.

- **Move:** WASD, arrows, or mouse. **Fire:** automatic.
- **Bomb:** Space, B, Shift, or click. Erases hostile shots and escorts, pays half-value hull salvage, and damages boss parts. Carry three initially; regain one each wave.
- **Overdrive:** chain kills to ×8 for faster five-way fire. Boss hits hold the chain. Prism refits add two lanes each, including during Overdrive.
- **Rift Break:** kills give 4 charge; grazes give 14. At 100, a 3.2-second piercing beam returns nearby hostile shots for 50 × combo points. Flux refits multiply charge gains.
- **Refit:** after every Reaper defeat, combat freezes. Pick with **1 / 2 / 3**, click a card, or select with **A/D or arrows** and confirm with Enter/Space. Clicks outside cards do nothing. One pick, no time limit. Upgrades persist until game over and reset on restart.
- **Splitters:** lime twin-hull ships arrive from wave 2 and escort the Reaper. Shooting one releases two small seekers. They spread outward for 0.45 seconds, then dive along a fixed aim at your previous position. Bombs destroy splitters without releasing seekers.
- **Wave bonus:** bank 750 × wave, 250 × combo, 100 per graze during that wave, and 1,000 for losing no life that wave. A clear banner shows the exact points added and its breakdown. Bomb clears have a separate salvage banner.
- **Lives:** three. Picked-up shields and refitted shield cells absorb hits. Losing a life clears hostile shots and gives two seconds of protection. The HUD and flight record name the cause of death.
- **Pause/resume:** P / Esc; Space or click also resumes. **Mute:** M, including during refit.
- **Start/restart:** Space, Enter, or click. Game over shows final score, wave, kills, grazes, Reapers, refits, clears, splitters, Rift Breaks, and returns.

## Six refit systems

| System | Effect |
|---|---|
| PRISM ARRAY | +2 permanent firing lanes per level, two levels |
| AEGIS HULL | +1 shield cell, refilled every wave, two levels |
| FLUX COIL | +25% kill/graze charge per level |
| BOMB RACK | +1 bomb capacity and two bombs now, two levels |
| PULSE DRIVE | Multiply firing interval by 0.88 per level |
| LIFE SUPPORT | Recover one life up to three; at full lives, gain a shield |

The first offer contains Prism, Aegis and Flux. Later offers rotate through the pool. Capped systems leave the pool; Flux, Pulse and Life Support remain repeatable, so even long runs always receive three distinct choices.

## Run and hand-in

```sh
node serve.ts
```

Open `http://localhost:8080/`. Static HTML and ES modules; no build step, external requests, downloaded art, fonts, libraries or sound files. The game's art uses canvas and its audio uses WebAudio synthesis. `main.ts` is still the single Node 22 hand-in entrypoint, with the unchanged kit `vendor/makefun-game.ts`, original MIT license and all three README badges.

```sh
MAKEFUN_OUTPUT_DIR=/tmp/voidstorm-v4-output node main.ts
```

Use a fresh output directory. Only `game/`, `screenshots/` and the generated dossier enter the output. `review/` and developer scripts are excluded.

## Source

| File | Job |
|---|---|
| `game/src/world.js` | Fixed-step movement, auto-fire, collisions, waves, pickups, scoring |
| `game/src/rift.js`, `rift-render.js` | Giant carrier, two reactors, exposed core, warned locked lasers |
| `game/src/refit.js`, `refit-render.js` | Six upgrade systems, three-card offers, persistent build and salvage bay |
| `game/src/splitter.js`, `splitter-render.js` | Fracture behaviour, diverging seekers and twin-hull silhouettes |
| `game/src/rewards.js`, `rewards-render.js` | Actual wave/bomb payments and readable banked-score banners |
| `game/src/storm.js`, `overdrive.js` | Graze-powered piercing beam, returned shots and combo spread |
| `game/src/render.js` | Arena, HUD, build chips, title, pause and final flight record |
| `game/src/input.js`, `audio.js` | Same-frame keyboard/pointer controls and original synthesized sounds |
| `game/src/config.js`, `random.js` | Tuning and seeded randomness |
| `game/src/main.js` | Browser boot, fixed-step loop and screen transitions |
| `game/src/shots.js` | Reproducible screenshots reached by a mortal pilot under real game rules |

## Screenshots and checks

Exactly four unedited 1280×720 JPEG browser screenshots, each under 256 KiB. `shots.json` records the seeds. The cover is the second Reaper fight with Rift Break, seven-way upgraded Overdrive, and a fully visible splitter. Supporting images show the earned upgrade choice, a banked wave-clear reward, and a genuine game over after two Reapers and two refits. These are independent seeded runs. The pilot never edits score, lives, health, charge, enemies or invulnerability; the end pilot stops dodging after 120 simulation seconds and dies through ordinary damage.

From the workspace root:

```sh
node entry-v4/verify-game.mjs
node entry-v4/shoot-v4.mjs
```

`shoot-v4.mjs` adapts the `shoot-codex.mjs` approach without editing the original script. The browser checks cover movement, bombs, pause, mute, restart, all refit input paths, console errors and external requests. `?shot=refit&seed=7&resume=1` resumes a genuinely reached refit scene for those input checks; screenshot capture itself remains frozen.

`CODEX_LOG.md` records the exact results, screenshot assessment, local kit check and recommendation. **RESUBMIT** is a recommendation for the operator, not a submission or measured new rank. The required genuine v1/v2/v3/v4 authoring logs, parent chain and run record still need to accompany any operator upload; the local check without them is expected to fail `transcripts_present`.
