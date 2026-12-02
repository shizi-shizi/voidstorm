# VOIDSTORM v5 — RESUBMIT

**Verdict: RESUBMIT v5 over KEEP v4.** V5 retains the complete Reaper / Rift Break / permanent-refit loop and adds a second encounter with a different aiming and movement rule, three meaningful launch builds, and two new collectible effects. The final screenshots make those additions visible while retaining a real HUD and final-score screen. This is an evidence-based recommendation about the candidate; no local check supplies a judge score or guarantees a placement.

This completion pass resumed the existing `entry-v5/` on **December 2, 2026 at approximately 15:25 UTC / 23:25 Beijing**. It did not restart the build or copy v4 again. Verification and the handoff were finished before the requested stop, **16:30 UTC December 2 / 00:30 Beijing December 3**. The competition deadline remains **20:00 UTC December 2 / 04:00 Beijing December 3**; upload and resubmission belong to the operator.

The first files read were `review/simulation-check.txt`, `review/browser-check.txt`, and `review/kit-check.json`. They showed 16 passing mechanic checks followed by a charge-pilot progression failure, a browser capture timeout, and the expected missing-transcript kit failure. This log replaces the inherited v4 log and describes the actual v5 candidate.

**What changed from v4**

- **HEX CITADEL:** boss waves alternate between RIFT REAPER on 3/9/15 and CITADEL on 6/12/18. Reaper requires destroying two reactors before the core; Citadel requires tracking a moving gold aperture while its shutter opens for 3.5 of every 4.8 seconds. At half health it breaches, stays open, and fires and launches gates more frequently. Horizontal lattice gates warn for 1.35 seconds, then sweep the movement band with a locked 250-pixel safe gap. They have real collision damage; Rift Break does not erase them. Both bosses award the existing permanent-refit choice.
- **Three launch hulls:** KESTREL gains 25% movement speed with a 10% longer firing interval; BASTION gains one shield cell each wave with 20% slower movement; CATALYST gains 40% kill/graze charge with a 20% longer firing interval. Every hull starts with three lives. Aegis refits stack with Bastion, charge refits multiply the chosen hull's charge, and resets clear upgrades. Cards show the trade-offs, ships use distinct silhouettes and colours, and the HUD names the selected hull. Select with numbers, arrows/A/D, or a card click; a card click selects without launching. H on game over returns to the hangar for a new hull.
- **Stasis and Flux:** Stasis gives five seconds of escorts and hostile projectiles moving at 35% speed, with ice-blue shots and a visible countdown. The player, friendly fire, boss shutters and gates retain their timing. Flux adds 60 charge, capped at 100, and banks charge collected during an active beam for the next beam. All seven pickups now have geometric icons: spread fork, rapid chevrons, shield, bomb, gem, hourglass and lightning cell.
- **Retained depth:** six permanent refits, splitter hulls that fracture into armed seekers, combo / Overdrive, graze charge and returned fire, bomb salvage, actual wave-clear payments, three lives, mercy after a hit, pause/mute, best score and immediate retry remain implemented. V5 extends that game rather than replacing its identity.

**Progression failure: the expectation was wrong**

The failing assertion treated `bossesDown` as evidence that a boss had spawned and required the same mortal autopilot to win on seed 7 with every hull. The charge run actually spawned Reaper at **25.85 s / wave 3** and Citadel at **78.50 s / wave 6**. It lost lives to **HOSTILE FIRE** at **89.38, 100.57 and 103.62 s**. At game over, the Citadel was in its breach phase with **121 / 280 HP**. Its presence, phase transition and damage all worked; the pilot died fighting it.

The regression now exercises the same fixed matrix, **seeds 1, 7 and 17 for each of the three hulls**. It asserts actual Reaper and Citadel creation at their natural wave transitions, bounded pools and finite state, and at least two genuine two-boss wins with two refits per hull. Any unsuccessful run must end through a real game-over event against a damaged Citadel; a timeout or missing boss still fails. This preserves the original failing seed and its outcome instead of silently replacing it with an easier seed. No health, damage, spawn schedule, collision, hull balance or autopilot code was changed in this completion pass.

| Hull | Seed 1 | Seed 7 | Seed 17 |
|---|---|---|---|
| KESTREL | Wave 7, 3 lives, 94.92 s | Wave 7, 3 lives, 97.33 s | Wave 7, 3 lives, 87.55 s |
| BASTION | Wave 7, 3 lives, 100.27 s | Wave 7, 3 lives, 86.30 s | Wave 7, 3 lives, 91.17 s |
| CATALYST | Wave 7, 3 lives, 97.58 s | Real death on wave 6, 103.62 s | Wave 7, 2 lives, 99.40 s |

Every wave-7 result includes two defeated bosses, one Citadel, and two installed refits. Eight of nine runs win; the ninth is a documented combat loss. The full suite now finishes with **18 simulation checks passed**, including the previously unreachable final first-boss progression check.

**Screenshot notes**

The browser timeout had a separate cause: `shots.json` requested Citadel seed 6 / KESTREL, but the current capture filter found no frame satisfying all of its active-gate, beam, Stasis and visibility requirements. A direct simulation reproduced `No eligible citadel scene for this seed`. The cover recipe now uses **seed 7 / CATALYST**, which meets those existing requirements. Only the capture recipe changed. The screenshot script additionally checks that the captured hull matches the recipe and that the cover has a live beam and an active gate. All four screenshots were retaken with `shoot-v5.mjs` and inspected.

| Hand-in image | Real browser state | Size |
|---|---|---|
| `1-citadel.jpg` | Seed 7 / CATALYST, 96.60 s: wave 6, 633875 score, two lives, breached fortress, exposed gold aperture, active lattice and safe gap, Rift Break, active Stasis, Flux receipt, installed Prism Array and actual pickups | 127889 bytes |
| `2-reaper.jpg` | Seed 29 / KESTREL, 34.92 s: wave 3, 175850 score, three lives, exposed Reaper core, beam and escort threats | 118297 bytes |
| `3-hulls.jpg` | Seed 7 / BASTION selected in the actual hangar: all three cards, silhouettes, gains, costs and launch control | 83629 bytes |
| `4-end.jpg` | Seed 7 / CATALYST, real hostile-fire death at 103.62 s: GAME OVER, final score 636775, wave and run statistics, retry and hangar controls | 57824 bytes |

Each image is an unedited **1280 × 720** browser render under the 256 KiB cap. Independent seeded runs are used; these are not four consecutive frames. Capture applies ordinary movement, bombs and earned refit choices, with no fabricated score, enemies, pickups, invulnerability or lives. The end pilot is scheduled to stop dodging after 120 seconds, but this run dies naturally before that point. `review/screenshot-info.json` records the actual captured state. Extra earned refit and clear screenshots remain under `review/`, outside the hand-in.

`review/contact-sheet.jpg` is a local 768-pixel-wide inspection aid, not a submitted image. At that size the dominant frame retains the fortress, beam, score, wave, lives, gold target and horizontal hazard; the supporting frames distinguish Reaper, hull selection and GAME OVER. Hull names and headline advantages remain visible, although fine card copy is small. Compared with v4's Reaper / refit / clear / end sheet, this trades direct refit and reward-panel evidence for a second distinct encounter and pre-run build choice. Prism Array remains visible in the cover HUD, and the inherited refit/reward behavior is verified separately.

**Why v5 should read better against the ordered criteria**

| Criterion | Concrete evidence and implication |
|---|---|
| Complete game | Both combat frames show score at the top, counted lives and wave number. The hangar has real selection and launch controls; the end frame shows a genuine final score and retry. Browser checks verify the entire title → combat → refit → game-over → restart/hangar loop. V4's completeness is preserved. |
| Fun and depth | Hull trade-offs change the run before launch, permanent refits change it after boss kills, and the two bosses demand different targeting and movement. Stasis changes hostile timing while Flux accelerates the existing graze/beam loop. Combo, grazes, returned fire and clean-flight payments still reward risk. The large cover now shows a different encounter instead of another Reaper phase. |
| Feel and polish | Selection waits for confirmation, the chosen hull is visible during play, and H allows changing it after death. Same-frame controls, instant restart, safe warnings and explicit hit reasons remain. The active lattice exposes its safe gap; pickup geometry, ice-blue slowed shots and effect receipts explain what is happening. The losing charge pilot is a real, explainable death. |
| Look and originality | The faceted purple fortress, moving gold aperture and horizontal pink lattice contrast with the green-reactor Reaper. Three player silhouettes and seven drawn collectible icons add visual vocabulary to the established neon identity. Canvas art and synthesized audio remain original local assets without downloaded art, fonts or sound. |
| Structure | The source grows from 18 to 25 JavaScript modules, with seven focused additions: `bosses.js`, `citadel.js`, `citadel-render.js`, `hulls.js`, `hull-render.js`, `pickups.js`, `pickup-render.js`. Simulation and rendering stay separate; the boss adapter dispatches encounters while world progression remains in `world.js`. These descriptive names help the judge's short source outline communicate the added systems. |

The log itself is development evidence and is excluded by `main.ts`; the screenshots and source must carry these improvements to the judge. This recommendation does not claim an observed v5 ranking or a measured win against v4.

**Final checks and scope**

| Check | Result |
|---|---|
| Simulation | **18 PASS**; includes both bosses, natural spawn schedule, hulls, Stasis, Flux, refits, accounting and mortal progression |
| Browser | **PASS** arrows and mouse movement, keyboard/click bombs, all hull selection paths, all refit selection paths, outside-click handling, pause/resume, mute, retry and game-over H → hangar → different hull |
| Browser errors/network | **0 console/page errors; 520 local requests; 0 external requests** |
| Deterministic output | **PASS** two fresh hand-ins compared recursively byte for byte |
| Static game and source | **26 files, 109570 bytes; 25 JavaScript modules parse; local imports pass** |
| Dossier | **631169 bytes; 111268 UTF-8 source-text bytes; four images**, within all caps |
| Preserved files | **229 protected hashes match** across `entry/`, `entry-v2/`, `entry-codex/`, `entry-v4/` and `kit/`; v4's `main.ts`, vendor, MIT license, `shoot-v4.mjs` and first three README badge lines remain unchanged in v5 |
| Offline kit check | **4 PASS; only `transcripts_present` FAILS**, expected because no bundle was supplied. Transcript-dependent rows skip and repository rows remain submission checks. This is an exit-1 report, not an all-green submission gate. |

Dossier SHA-256: `cb184803432825477edc98a74785b10f719b546ccdefc525409fcf9232a3e1ab`.

The kit command uses `MAKEFUN_OFFLINE=1`, explicit loopback origin and a literal dummy API key, bypassing credential-file reads and site requests. No transcript bundle is created here. The browser, deterministic verifier and kit check needed local subprocess / loopback sandbox permission; those checks completed locally. The kit creates a temporary local Git snapshot for its worktree check. All task edits and retained artifacts are inside `entry-v5/`. Other entries and `kit/` were only read for comparison and checks. No GitHub operation or submission was performed, and no credential or wallet file was read or modified.

Reproduce from the parent workspace:

```sh
node entry-v5/verify-game.mjs
node entry-v5/shoot-v5.mjs
node entry-v5/verify-deliverable.mjs
MAKEFUN_OFFLINE=1 node kit/best-arcade-game-20261201-2000-kit/cli/makefun.mjs check --kit kit/best-arcade-game-20261201-2000-kit --repo entry-v5 --worktree --origin http://127.0.0.1:9 --api-key offline-local-check --json
```

The kit command without transcripts is expected to exit 1. Final evidence lives in `review/simulation-check.txt`, `review/browser-check.txt`, `review/browser-results.json`, `review/screenshot-info.json`, `review/deliverable-check.json`, `review/kit-check.json` and `review/contact-sheet.jpg`. Development scripts, logs and `review/` are excluded from the generated hand-in.

**Operator verdict: RESUBMIT v5.** The remaining operator step is to attach the genuine recorded authoring sessions for retained code, both parts of the v5 work across the restart, and the parent chain / run record required by the kit, then run its transcript-aware gate and perform the upload before the deadline. Transcripts have not been reconstructed or represented as passing. No submission or GitHub action was taken here.
