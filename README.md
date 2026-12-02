[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/shizi-shizi/voidstorm/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/shizi-shizi/voidstorm/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# VOIDSTORM — Rift Defender / BLITZ

An original neon space-defender for make.fun. This v6 candidate lives only in `entry-v6/`, copied from v5. No upload or GitHub operation was performed.

**Choose a hull. Break the swarm. Graze to charge Rift Break. Defeat a boss and choose a permanent refit.** Every third wave is a set-piece: RIFT REAPER on waves 3/12/21, HEX CITADEL on 6/15/24, and ORBITAL WARDEN on 9/18/27. Bank sector, chain, graze and clean-flight rewards between waves. All hulls start with three lives.

## Two modes

Choose a mode with **Tab** or click its tile, then independently choose a hull. Selection waits for launch.

| Mode | Rules |
|---|---|
| **ENDLESS** | Survive escalating sectors and rotating bosses. Normal score. |
| **BLITZ** | **120 active seconds, ×2 all score, 28% shorter spawn intervals.** Lives still matter. The HUD always shows the countdown and multiplier. The clock freezes for pause and refit decisions. Reaching zero banks the earned score and opens BLITZ COMPLETE with final score and immediate retry. Separate best scores keep the modes comparable. |

## Three hulls

| Hull | Advantage | Trade-off |
|---|---|---|
| KESTREL / Swift | 25% faster movement | 10% longer firing interval |
| BASTION / Armoured | One shield cell refilled every wave | 20% slower movement |
| CATALYST / Charge | 40% more charge from kills and grazes | 20% longer firing interval |

Select with **1 / 2 / 3**, arrows or A/D, or click a hull card. **Space / Enter / click the launch button** starts. A card click selects and waits. The HUD names your chosen chassis, and the actual ship uses its own silhouette and colour. After game over, **Space / Enter / click** instantly restarts with the same hull; **H** returns to the hangar to change it.

- **Move:** WASD, arrows, or mouse. **Fire:** automatic.
- **Bomb:** Space, B, Shift or click. Erases hostile shots and escorts, pays half-value salvage, damages boss weak points, and prevents splitter fractures. Start with three; recover one each wave.
- **Chain:** kills within four seconds raise the score multiplier to ×8 and trigger five-way Overdrive. Prism refits add two lanes per level. Boss hits hold the chain.
- **Rift Break:** kills give 4 base charge and grazes give 14. At 100, a 3.2-second piercing beam returns nearby hostile shots for 50 × combo points. Catalyst and Flux Coil refits multiply kill/graze charge.
- **RIFT REAPER:** break two side reactors, then destroy the exposed eye core. Dodge locked vertical laser columns and interleaved spirals.
- **HEX CITADEL:** track a moving gold aperture below the fortress. Its shutter opens for 3.5 of every 4.8 seconds. At half health it breaches and stays open, but shoots faster and launches more frequent horizontal lattice sweeps. Gates warn for 1.35 seconds, then sweep the movement band over 1.1 seconds. Their 250-pixel safe gap locks when warned. Move into that corridor or cross the line before it activates. Rift Break returns bullets; it does not erase the lattice.
- **ORBITAL WARDEN:** a hollow rotating fortress with three turrets. Only the gold drive travelling around its rim takes damage; the hollow centre does not. Below half health the drive speeds up. Expanding orange pulse rings warn for 1.15 seconds, lock a wide green escape notch, then expand at 145 pixels per second. Stay in the notch or cross before the ring reaches you. These geometric pulses persist through Rift Break and bombs; bullets can still be returned. Every Warden defeat earns the same real refit choice.
- **Sectors:** SCARLET REACH (waves 1–3), GLASS EXPANSE (4–6), CINDER MINEFIELD (7–9), ECHO VAULT (10–12), then repeat with higher wave difficulty. Names remain visible below the wave counter and in non-boss arrival/navigation messages.
- **Drifting mines:** from wave 7, spiked orange mines drift through escort waves and Warden's encounter. Their fuse ring counts down to an eight-and-a-half-second six-shot burst. Contact is safe for the first 0.9 seconds. Two shots or a beam defuse a mine for 150 × combo points and charge; bombs also defuse them. Stasis slows their drift while the fuse retains real timing. Mines are capped at eight and cannot stall wave progression.
- **Refit:** each boss defeat freezes combat and offers three of six permanent systems. Pick with 1/2/3, click a card, or arrows/A/D plus Enter/Space. One pick per boss; reset on a new run.
- **SPLITTER:** lime twin hulls arrive from wave 2 and escort bosses. Gunfire releases two seekers, which spread harmlessly for 0.45 seconds before diving at the player's previous position.
- **Rewards:** each clear banks 750 × wave, 250 × combo, 100 per graze that wave, and 1,000 for losing no life. The banner shows the actual payment. Reward pauses preserve the combo.
- **Pause:** P / Esc; Space or click also resumes. **Mute:** M, including in the hangar and refit bay.

## Seven pickups

All seven drop during ordinary play. Distinct drawn icons replace ambiguous initial letters.

| Pickup / icon | Effect |
|---|---|
| Spread / three-prong fork | Twelve seconds of spread fire |
| Rapid / stacked chevrons | Twelve seconds of shorter firing intervals |
| Shield / shield outline | Absorb one hit |
| Bomb / round fuse | Add one bomb, up to current capacity |
| Gem / diamond | 500 × current combo points |
| **Stasis / hourglass** | **Five seconds of escorts and hostile projectiles moving at 35% speed.** Hostile circles turn ice blue and the HUD shows a countdown. Player controls, friendly shots, boss shutters and lattice timing keep their normal speed. |
| **Flux / lightning cell** | **Add 60 Rift charge, capped at 100.** Flash a charge receipt in the HUD. Cells collected during a beam bank toward the next beam. |

## Six refits

Prism Array adds two permanent firing lanes, up to two levels. Aegis Hull adds a shield cell refilled every wave, up to two levels, stacking with Bastion. Flux Coil adds 25% kill/graze charge per level. Bomb Rack increases capacity and loads two bombs, up to two levels. Pulse Drive multiplies firing interval by 0.88 per level. Life Support repairs one life up to three, or grants a shield at full lives. Later offers rotate; capped systems leave the pool and repeatable systems keep three choices available.

## Run and hand in

```sh
node serve.ts
```

Open the local address printed by the server. Everything is static under `game/`; no build step, external requests, downloaded art, fonts, libraries or sound files. Canvas draws the art and WebAudio synthesizes the sound.

```sh
MAKEFUN_OUTPUT_DIR=/tmp/voidstorm-v6-output node main.ts
```

Use a fresh directory. The original single Node 22 `main.ts` copies only `game/`, four `screenshots/` images and the generated dossier. The kit vendor, MIT license and three README badges are preserved. Development logs, scripts and `review/` evidence are excluded from the output.

## Source outline

| Files | Job |
|---|---|
| `bosses.js` | Rotate three actual encounters on their own boss waves |
| `warden.js`, `warden-render.js` | Travelling rim drive, rotating fortress, collapse phase and expanding notched pulse rings |
| `modes.js`, `mode-render.js` | Independent ruleset choice, 120-second BLITZ clock, double scoring and separate records |
| `sectors.js`, `mines.js`, `mine-render.js` | Named wave bands, drifting mine fuses, real collision, defusal and bursts |
| `citadel.js`, `citadel-render.js` | Moving shutter weak point, breach phase, sweeping lattice gates, fortress silhouette |
| `rift.js`, `rift-render.js` | Reaper's reactors, eye core, spirals and warned columns |
| `hulls.js`, `hull-render.js` | Three launch builds, visible trade-offs, selection cards and chassis silhouettes |
| `pickups.js`, `pickup-render.js` | Seven real collectible effects and distinct geometric icons |
| `refit.js`, `refit-render.js` | Six permanent upgrades, three-card choices and build state |
| `splitter.js`, `splitter-render.js` | Fracturing twin hulls and arming seekers |
| `rewards.js`, `rewards-render.js` | Actual banked wave/bomb points and receipt banners |
| `storm.js`, `overdrive.js` | Graze-powered beam, returned fire and combo spread |
| `world.js`, `render.js` | Fixed-step combat, collisions, scoring, arena, HUD and complete screens |
| `input.js`, `main.js`, `audio.js` | Same-frame controls, screen loop and original synthesized sound |
| `shots.js`, `random.js`, `config.js` | Mortal seeded capture pilot, random source and tuning |

The game modules are under `game/src/`.

## Reproduce checks and screenshots

From the parent workspace:

```sh
node entry-v6/verify-game.mjs
node entry-v6/shoot-v6.mjs
```

`shoot-v6.mjs` adapts the v5 approach without modifying `shoot-v5.mjs`. Each screenshot is an unedited browser render reached through ordinary controls and a seeded mortal pilot. It never grants score, health, invulnerability, charge, enemies or pickup props. Title selection is an ordinary chassis and mode choice. Runs are independent, not four consecutive frames. The end pilot stops dodging after 180 simulation seconds and dies through real hostile damage.

Four hand-in images show BLITZ against Warden with a pulse notch and drift mine, Citadel with an active lattice, the three hulls and two modes, and a genuine final-score screen. Extra original Reaper, earned refit, banked-clear and timed-completion renders are in `review/`, outside the hand-in. `CODEX_LOG.md` records the final screenshot recipes, verification, offline kit result and operator verdict. No local kit check supplies a judge score or a predicted top-50 placement.

The operator must attach the genuine authoring sessions for retained earlier code, this v6 session and the retained v5 sessions, the required parent chain and run record/instructions before any upload. A check without transcripts fails that gate. Nothing here submits the entry.
