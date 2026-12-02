# VOIDSTORM v6 — RESUBMIT

**Verdict: RESUBMIT v6 over KEEP v5.** The large cover now shows a third distinct encounter, the BLITZ countdown and scoring rule, a named minefield, a real drifting mine, a readable escape notch, Rift Break and installed refits in one genuine combat render. The supporting screens preserve evidence of a complete arcade game: another boss, launch choices and a real final score after defeating all three bosses. This is a recommendation about the local candidate, not an observed judge score or a guaranteed top-50 finish.

The first files read were `entry-v5/CODEX_LOG.md` and `kit/best-arcade-game-20261201-2000-kit/RULES.txt`. Work began at **16:05 UTC December 2, 2026 / 00:05 Beijing December 3**. The requested stop is **17:30 UTC December 2 / 01:30 Beijing December 3**, and the final entry deadline is **20:00 UTC December 2 / 04:00 Beijing December 3**. This candidate and its checks were finished before the requested stop. Submission remains the operator's task.

Historical evidence supplied by the operator: v2 scored 467090, rank 1281/5768 in round 2; v3 scored 646611, rank 175/6372 in round 3. V4 and v5 were submitted for the final and had no result available for this work. No new rank, comparison verdict or competitor files were fetched. The nearby entry's advertised feature list informed the requested scope; it supplies no evidence of how v6 will rank.

## Changes, in the requested order

1. **ORBITAL WARDEN, the third boss.** Boss waves rotate Reaper → Citadel → Warden: 3/6/9, 12/15/18, 21/24/27, and so on. Reaper and Citadel retain their original mechanics. Warden is a hollow twelve-vane wheel with three outer turrets. Its only vulnerable part is a gold drive travelling around the rim, with no reactors to unlock and no shutter cycle. Below half health the drive speeds up from 0.48 to 0.75 radians per second. Six shots from the rotating turrets form separated lanes. Expanding pulse rings lock a roughly 60-degree escape notch, warn for 1.15 seconds, then expand at 145 pixels per second. The geometric pulse survives bombs and Rift Break. Its collision has the explicit death reason WARDEN PULSE. A kill pays 15000 × combo base points and offers the same genuine permanent-refit choice as the other bosses. Later Warden encounters gain health. The rotor was positioned below the health panel, and the drive is drawn after effects so that its target stays visible during a beam.

2. **ENDLESS and BLITZ.** Two independent mode tiles appear above the three hull cards. Tab toggles them; clicking selects without launching. Hull selection and its trade-offs remain independent. ENDLESS keeps the normal wave rules. BLITZ has **120 active seconds, ×2 all scoring, and spawn intervals multiplied by 0.72**. Its clock and multiplier remain visible in the HUD. Refit choices, pause and game-over screens do not consume clock time. Expiry opens BLITZ COMPLETE with the actual final score, retained lives and immediate retry; losing all three lives still ends a rush early. Kill, graze, boss, bomb, mine and clear payments are all doubled, including floating receipts and banked-reward details. Each mode has a separate best-score key. Restart retains the chosen mode and hull; H returns to the hangar.

3. **Named sectors and drifting mines.** Three-wave bands are SCARLET REACH, GLASS EXPANSE, CINDER MINEFIELD and ECHO VAULT, then repeat at higher wave difficulty. The name stays beside the wave counter, including during bosses. Normal-wave navigation and arrival messages also name the sector. From wave 7, orange spiked drift mines enter escort waves and Warden's fight. A visible fuse arc counts down to an 8.5-second six-shot burst; the final 1.4 seconds flash and say BURST INBOUND. Contact arms after 0.9 seconds. Two ordinary shots or a beam defuse a mine for 150 × combo base points and charge. Bombs defuse mines and report them in the salvage receipt. Stasis slows their motion while their fuses retain real timing. The pool is capped at eight. Mines cannot hold wave progression open, and the banked-clear interval removes remaining mines.

The candidate retains RIFT REAPER, HEX CITADEL, all six refits, SPLITTER and armed seekers, graze/Overdrive/RIFT BREAK/returned fire, banked wave and bomb rewards, three hulls, seven pickups, dense waves, the complete HUD, three starting lives, auto-fire, WASD/arrows/mouse, bombs, pause, mute and immediate retry. Art remains Canvas geometry and sound remains local WebAudio synthesis.

## Why this should read better to the judge

The rules give the judge a large cover, three small supporting frames and a short source outline. README and this development log are outside `main.ts`'s output, so they cannot carry the argument by themselves.

| Ordered criterion | Evidence visible to the judge |
|---|---|
| Complete game | Cover and Citadel have score at the top, counted lives, wave and controls. The hangar has two real rulesets and three selectable hulls with launch controls. GAME OVER has the actual 1605700 final score, wave 11, three defeated bosses, three installed refits and retry. |
| Fun and depth | The cover presents an orbiting target, an orange pulse with a marked escape notch, a labelled drift mine, seven-way fire and the graze-powered beam. BLITZ's clock and ×2 score introduce pressure. Citadel visibly demands a different gold-target/lattice-gap rule. Installed Prism Array and Pulse Drive establish the earned build. |
| Feel and polish | Gold target drawn above effects; mine icon and fuse distinct from pickups; green safe opening on the expanding pulse; named hit reasons; mode-specific HUD and result; independent mode/hull selection; immediate retry and hangar return. Browser verification confirms the controls and screen transitions behind these images. |
| Look and originality | Warden's hollow gold turbine differs strongly from Citadel's purple hexagonal mass and Reaper's reactor wings. Gold/orange hazards, coral escorts, cyan player effects and mint escape markers retain the neon identity. |
| Structure | Seven focused modules extend v5: `warden.js`, `warden-render.js`, `modes.js`, `mode-render.js`, `sectors.js`, `mines.js`, `mine-render.js`. The encounter adapter dispatches three fights; simulation and rendering remain separate. These names can communicate the systems in a short outline. |

The four-image budget means the submitted combat frames show Warden and Citadel. Reaper's combat render is retained under `review/reaper.jpg` for local verification; that extra image is **not** judge-visible. The hangar names the three-boss rotation and the actual end record counts all three defeats. Direct refit-choice and banked-clear images are also local extras, as they were in v5; the cover still shows earned installed refits. Fine hangar copy is small in a contact sheet, while the large cover's mode, wave, boss silhouette, mine and escape notch remain legible. No claim here relies on local-only review images being judged.

## Screenshot notes

All four hand-in files are unedited **1280 × 720 JPEG browser renders**, captured by `shoot-v6.mjs`, adapted from the preserved `shoot-v5.mjs`. Independent seeded runs apply ordinary mortal movement, bombs and earned refit choices. No scene grants score, enemies, pickups, charge, lives or invulnerability. Capturing freezes a legitimately reached state; the script asserts the requested hull, mode, encounter and required hazards.

| Image | Actual state | Bytes |
|---|---|---|
| `1-warden.jpg` | BLITZ, seed 1 / BASTION, 118.62 s: wave 9, score 2227750, three lives, 1.38 s remaining (HUD rounds up to 0:02), orbiting gold drive, active notched pulse, live labelled drift mine, Rift Break, Prism Array and Pulse Drive, escorts and pickups | 144378 |
| `2-citadel.jpg` | ENDLESS, seed 7 / CATALYST, 96.60 s: wave 6, score 633875, two lives, breached Citadel, open aperture, active horizontal lattice and safe gap, Rift Break, active Stasis and earned Prism Array | 129384 |
| `3-hangar.jpg` | Real hangar, BASTION and BLITZ selected: both mode tiles, all three hulls, their gains/costs, boss rotation, launch and controls | 88754 |
| `4-end.jpg` | ENDLESS, seed 1 / KESTREL: real HOSTILE FIRE death at 213.48 s, wave 11, final score 1605700, 660 kills, 11 grazes, three bosses, three refits, ten cleared waves, retry and H → hangar | 60907 |

The end pilot flies normally through 180 seconds, then stops dodging; its death comes from ordinary hostile damage. The review-only BLITZ completion reaches the genuine 120-second event with lives remaining. Earlier capture searches rejected seeds without a simultaneous readable pulse, mine and unobstructed frame. Those are capture-recipe failures, not fabricated replacement gameplay. The first full capture attempt also exposed a test assertion that incorrectly excluded the hangar's exact 120-second clock; the assertion now allows the genuine unstarted clock. Warden's final placement was checked again with new mortal runs and retaken screenshots.

`review/screenshot-info.json` stores all four captured states. `review/extra-screenshot-info.json` records the extra Reaper, refit, clear and timed-completion renders. `review/contact-sheet.jpg` is a 768-pixel-wide local inspection aid assembled from the four raw screenshots; it is excluded from the hand-in.

## Verification

**28 simulation checks pass:** all 18 inherited v5 checks plus ten v6 checks. The additions test boss rotation, actual weak-point damage, phase change and refit freezing; warned pulse geometry and real collision; mine arming, two-shot defusal, score/charge, Stasis, burst and bombs; sector bands; exact BLITZ expiry and reset; double payments and reward receipts; independent choices; bounded pools; and natural mortal progression.

The fixed ENDLESS matrix remains seeds **1, 7 and 17** for every hull. All six KESTREL/BASTION runs reach wave 10 with three defeated bosses, three refits and three lives. CATALYST seed 1 also does so. CATALYST seed 7 retains the v5 hostile-fire death against a damaged Citadel; seed 17 dies to a Warden pulse after damaging its drive. Neither failure is replaced with a different seed or called a win. Every hull has a real three-boss clear. Natural BLITZ seed-1 pilots all reach the 120-second completion: KESTREL at wave 9 with two lives and 2048400 score; BASTION at wave 9 with three lives and 2281750; CATALYST at wave 10 with three lives and 2665300. The tests separately verify early death and completion behavior.

| Check | Result |
|---|---|
| Simulation | **28 PASS**, final source: `review/simulation-check.txt`; additional BLITZ early-death assertion in `review/v6-checks-final.txt` |
| Browser controls | **PASS** movement, keyboard/click bombs, all hull paths, Tab/click mode paths, independent mode/hull, countdown, pause freezes clock, timed completion/retry, all refit paths, outside-click, mute, restart and H → hangar |
| Browser errors/network | **0 console/page errors; 825 local requests; 0 external requests** |
| Hand-in determinism | **PASS** two fresh outputs recursively compared byte for byte |
| Game/source | **33 static files, 125863 bytes; 32 JavaScript modules parse; local imports pass** |
| Dossier | **695900 bytes; 127980 UTF-8 source-text bytes; four images**, within the caps |
| Protected files | **403 hashes match** across `entry/`, `entry-v2/`, `entry-codex/`, `entry-v4/`, `entry-v5/` and `kit/` |
| Hand-in shape | v5 `main.ts`, `vendor/makefun-game.ts`, MIT `LICENSE`, `shoot-v5.mjs` and first three README badge lines preserved |
| Offline kit check | **4 PASS, 15 SKIP, 5 submission checks; only `transcripts_present` FAILS** because no transcript bundle was supplied. Expected exit 1; this is not an all-green submission gate. |

Dossier SHA-256: `d9c1f27051b72a33a25a0da7897951e434e253f5ce3a936509eae086e6818616`.

The kit command supplies `MAKEFUN_OFFLINE=1`, an explicit loopback origin and a literal dummy API key, so it skips site access and credential-file loading. The browser and deterministic verifier needed local subprocess / loopback sandbox permission. The kit also needed permission for its temporary local Git snapshot. The successful checks used those local permissions. No auto-review rejection remains. No protected entry, kit file, GitHub repository, credential or wallet file was modified; no credential or wallet file was read. Retained task edits and evidence are inside `entry-v6/`. Nothing was uploaded or submitted.

Reproduce from the parent workspace:

```sh
node entry-v6/verify-game.mjs
node entry-v6/shoot-v6.mjs
node entry-v6/verify-deliverable.mjs
MAKEFUN_OFFLINE=1 node kit/best-arcade-game-20261201-2000-kit/cli/makefun.mjs check --kit kit/best-arcade-game-20261201-2000-kit --repo entry-v6 --worktree --origin http://127.0.0.1:9 --api-key offline-local-check --json
```

The definitive evidence files are `review/simulation-check.txt`, `review/browser-check.txt`, `review/browser-results.json`, `review/screenshot-info.json`, `review/extra-screenshot-info.json`, `review/deliverable-check.json`, `review/kit-check.json` and `review/contact-sheet.jpg`. `review/output-a/` and `review/output-b/` are the two deterministic hand-ins. Development scripts, review files and this log are excluded from `main.ts`'s output.

**Operator verdict: RESUBMIT v6.** The added systems are playable and the cover makes them judge-visible while the final-score image proves a longer three-boss run. Before upload, attach the genuine recorded authoring sessions for all retained code, both parts of v5 and this v6 work, with the required parent chain, instructions and run record, and run the transcript-aware gate. No transcript has been reconstructed or represented as passing. Leave time for upload before 04:00 Beijing December 3; this task does not submit or touch GitHub.

Completion recorded at **16:23 UTC December 2, 2026 / 00:23 Beijing December 3**, 67 minutes before the requested stop. Final browser, mechanics, protected-file and offline-kit results are recorded above.
