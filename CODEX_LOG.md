# VOIDSTORM Codex candidate — RESUBMIT

**Verdict: RESUBMIT this candidate instead of v2, with the required recorded build sessions attached.** The game now shows a substantially different fight: a giant multi-part boss, two readable encounter phases, warned laser lanes, and a graze-powered piercing beam that returns hostile bullets. The large cover shows those mechanics in actual combat, with the complete HUD. This is a meaningful gameplay and judge-visible leap over v2's title-led contact sheet and small flagship. It is not a measured new rank or a promise of top 50; the kit offers no local judge grade.

Built on **2026-12-02**, starting about **19:48 Beijing / 11:48 UTC**, and finished before the requested **21:30 Beijing / 13:30 UTC** stop. The operator retains upload time before the stated 22:00 Beijing round-3 cutoff.

## Scope

Read `entry-v2/BUILD_LOG.md` first, then the kit's `RULES.txt`. Copied `entry-v2/` into this new `entry-codex/` directory and made all project edits here. The initial archival copy reported unsupported ownership preservation; a recursive byte comparison immediately afterwards confirmed the copy's contents matched v2 before edits.

`entry/`, `entry-v2/`, `kit/`, and the original `shoot-v2.mjs` were not edited. No GitHub operations, submissions, credential reads or wallet-file reads were performed. The kit check uses a temporary local Git snapshot in scratch; it does not alter the workspace repository. Chromium and the kit's Git subprocess needed sandbox escalation to run locally; their successful results are below.

The original `main.ts`, MIT `LICENSE`, three README badges, and `vendor/makefun-game.ts` are byte-identical to v2. The vendor file also matches the kit starter. The hand-in still consists of the static `game/`, four images in `screenshots/`, and the unchanged single `main.ts` that produces the dossier.

## What changed, and why it reads better

1. **A real set-piece: RIFT REAPER.** Every third wave, a roughly 630-pixel-wide mechanical carrier enters. Two side reactors shield its core. Shattering them visibly leaves broken armour; the core then exposes its eye and fires interleaved rotating spirals. It continues launching escort wings. Later encounters gain health. This replaces v2's small, single-body elite rather than merely enlarging it. `rift.js` owns the encounter; `rift-render.js` owns its silhouette and telegraphs.
2. **A visible risk/reward mechanic: RIFT BREAK.** Grazes add 14 charge, kills add 4. At 100 the ship automatically releases a 3.2-second piercing beam and a visible 86-pixel orbit field. Nearby hostile shots turn into aimed return shots, scoring 50 × combo. The footer shows charge, active duration, grazes and returns. `storm.js` owns this system. The cyan beam, orbiting capacitors and coral threats remain distinct at thumbnail scale.
3. **Readable boss danger.** Laser columns lock their positions, warn for 1.3 seconds, then become damaging for 1.25 seconds. Warning lanes are dashed amber; active lanes have coral borders and bright cores. The HUD names the current phase; reactor health and shattered states are drawn on the boss. A player can see where to move and which target to attack.
4. **Denser ordinary combat.** Waves now contain 28 + 7 × wave ships, spawning about every 0.18 seconds in repeated lanes. Drifters begin firing in wave 2; weavers aim, darts dive and armoured ships fan their shots. Boss damage preserves the ×8 chain. The final swarm screenshot has 24 enemies and 62 projectiles, including threats down near the player.
5. **A larger, cleaner play presentation.** The ship has a broad fighter silhouette, twin exhausts, a visible centre and orbiting capacitors. Enemy hulls have contrasting outlines, panels and cores. A shattered celestial ring and restrained perspective grid frame the combat. The HUD reserves separate spaces for lives, bombs, score, combo and wave; the mechanic meter owns the footer. The cover now shows gameplay rather than a menu.
6. **Game feel and correctness.** Fixed click-to-start and Space-to-bomb, which did not match v2's instructions. Movement keys disable a stale mouse target. Added actual ship/enemy collision damage, persistent hit causes, bomb damage to boss parts, and one bomb refill per wave. Added impact rings, reactor explosions and an original Rift Break synth cue. Audio effects wait for the first user gesture, avoiding attract-mode AudioContext warnings. Three lives, auto-fire, WASD/arrows/mouse, pause, mute, shields, pickups, combo and instant reset remain.

## Screenshots

Taken directly from the game's browser canvas by `shoot-codex.mjs`, adapted from the existing `shoot-v2.mjs` approach. Every submitted image is an **unedited 1280×720 JPEG**. A local contact-sheet preview is in `review/contact-sheet.jpg`; it is excluded from hand-in output.

The seeded pilot advances the same fixed-step world as live play. It chooses a readable snapshot and freezes it. Unlike v2's staging, it never adds invulnerability, health, score, charge, enemies or lives. These are separate seeded runs, not a claim that all four frames are consecutive.

| Image | Actual scene | Bytes |
|---|---|---:|
| `1-rift.jpg` — cover | Wave 3, exposed core; score 148600; three lives; ×8; Rift Break active; four escorts and 119 projectiles | 108111 |
| `2-swarm.jpg` | Wave 4; score 226450; two lives; ×8; 24 enemies and 62 projectiles | 93014 |
| `3-reactors.jpg` | Wave 3; score 106700; one reactor shattered, one live, a damaging laser lane, 12 enemies and 62 projectiles | 112889 |
| `4-end.jpg` | Real death on wave 8; final score 793475; 318 kills, 15 grazes, two Reapers, 10 Rift Breaks, 33 returns | 56869 |

Seeds/recipes are in `shots.json`. The end pilot flies normally for 120 simulation seconds, then stops dodging and dies from ordinary damage at 129.48 seconds. No result fields are fabricated.

**Judge-size inspection:** the cover's carrier, eye, central beam, bullet field, score, three lives and wave are visible together. The small supporting frames show a different swarm pattern, the reactor/laser phase, and an immediately readable GAME OVER / final score. There is still dark negative space for dodging, especially at the arena sides, but it now surrounds a substantial encounter rather than an empty early wave.

## Verification

| Check | Result |
|---|---|
| Seven simulation regression checks | **PASS**: movement/auto-fire; projectile and collision deaths/mercy/reset; bombs vs boss; one-time graze charge and actual bullet returns; shielded core/reactor transition/boss destruction; safe warnings and damaging locked laser lanes; mortal progression on three seeds |
| Mortal progression | Seeds 1, 7 and 17 all destroyed the first Reaper and reached wave 5, retaining 1, 2 and 3 lives respectively; no stalled encounter |
| Actual browser controls | **PASS**: left/right movement observed on canvas (x≈639→199→639), mouse steering (x≈900), Space bomb, click start and bomb, pause/resume with frozen score, mute/unmute |
| Browser console / network | **0 console errors, 0 page errors, 78 requests, 0 external** (`review/browser-check.txt`) |
| JavaScript | All 12 game modules pass `node --check`; simulation modules import and run in Node |
| Screenshot caps | Exactly four JPEGs; each 1280×720 and <262144 bytes |
| Static game | 13 files, 71126 bytes; no downloaded images, fonts, sound files or libraries; browser loaded only local modules |
| Hand-in determinism | `main.ts` run into two fresh output directories; recursive byte comparison clean, including every game file, screenshot and dossier |
| Dossier | 4 images; **568853 bytes** (<1.5 MiB); source text **72023 UTF-8 bytes** (<163840) |
| Kit library / baseline hand-in | Vendor matches kit and v2; original main.ts, LICENSE and all three badges preserved |
| Kit `check --worktree` | **4 PASS, 1 FAIL**. Passed competition_open, snapshot, license_osi and node22 entrypoint. Failed only **transcripts_present: no transcripts were uploaded**. Other transcript checks skip; repository-specific checks are at submission. Full JSON: `review/kit-check.json` |

Dossier SHA-256: `06d57f20da07a0fa1fbc6d0b35629a91883cd0a012983e4c77ac6bcbe24a76db`.

The kit check was run with `MAKEFUN_OFFLINE=1`, an explicit local origin and dummy API text to prevent credential autodiscovery. It did not authenticate, contact make.fun, or read a wallet. Exit 1 is the real missing-transcript failure, not a fully passing gate. Server grading and transcript verification have not been run.

Developer checks can be repeated from the workspace root:

```sh
node entry-codex/verify-game.mjs
node entry-codex/shoot-codex.mjs
MAKEFUN_OUTPUT_DIR=/tmp/voidstorm-fresh-output node entry-codex/main.ts
```

Use a fresh output directory. The browser capture requires the existing parent-workspace Playwright installation. `review/` is ignored for the kit snapshot and is not copied by main.ts.

## Handoff

**RESUBMIT.** This candidate should beat v2 on visible depth, action and completeness: the dominant image is an actual boss fight, the two encounter phases have different hazards and targets, the beam is an earned payoff, ordinary combat fills more of the arena, and the result screen records a credible multi-boss run. The changes and screenshots are large enough to justify replacing v2; a top-50 outcome remains unknown.

Before the operator resubmits, bundle the genuine recorded v1/v2 authoring sessions and required parent chain together with this Codex session and the proper run record/instructions. Keeping copied v2 code means those earlier sessions still matter. No transcript was reconstructed or exported by hand here. Nothing has been submitted or pushed.
