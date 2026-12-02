# VOIDSTORM v4 — RESUBMIT

**Verdict: RESUBMIT v4.** It preserves v3's giant RIFT REAPER, two-phase reactor fight, RIFT BREAK, dense formations and complete HUD, and adds a real run-building loop the judge can see: defeat the boss, choose a permanent refit, fight a tougher encounter with the changed weapon, bank a clear reward, and finish with a scored flight record. The supporting screenshots now show the upgrade choice and reward payment. This is a concrete improvement over v3's single-build survival loop, with no claim of a measured top-50 result.

Built on **December 2, 2026**, starting **14:37 UTC / 22:37 Beijing**, and completed around **15:02 UTC / 23:02 Beijing**, well before the requested stop at **17:00 UTC on December 2 / 01:00 Beijing on December 3**. The operator retains upload time before the final deadline, **20:00 UTC December 2 / 04:00 Beijing December 3**.

## Evidence and scope

Read `entry-codex/CODEX_LOG.md`, `entry-v2/BUILD_LOG.md`, and the kit's `RULES.txt` before writing game changes. Followed the user's supplied round evidence: **v2: 467090, rank 1281 / 5768 in round 2; v3: 646611, rank 175 / 6372 in round 3**. The inherited v2 log labels its earlier round result differently; the figures here use this task's explicit correction. No leaderboard or account access was attempted.

Copied `entry-codex/` into the new `entry-v4/`. All task edits and retained artifacts are inside `entry-v4/`. No edits to `entry/`, `entry-v2/`, `entry-codex/`, `kit/`, or the workspace's original capture scripts. No GitHub operations, submission, credential-file reads, wallet-file reads, or messages to others. The kit's check creates its own temporary local Git snapshot; the workspace repository was not committed or pushed.

The single `main.ts`, original MIT `LICENSE`, copied `shoot-codex.mjs`, and original three README badge lines are preserved. `vendor/makefun-game.ts` remains byte-identical to the kit starter. The main program still copies only `game/`, exactly four files from `screenshots/`, and the generated dossier into the hand-in output. Development scripts, logs, contact preview and checks under `review/` are excluded.

## Changes, in the requested order

1. **Boss-defeat refits, implemented and captured first.** A real Reaper death opens a three-card salvage bay and freezes the simulation. Pick using 1/2/3, click a card, or arrows/A/D and Enter/Space. One choice installs one permanent upgrade; the offer cannot be claimed twice. Initial choices are Prism Array (+2 firing lanes), Aegis Hull (a shield cell refilled every wave), and Flux Coil (+25% charge per level). Later offers rotate in Bomb Rack (+1 capacity, two bombs now), Pulse Drive (12% faster fire per level), and Life Support (recover a life, or a shield at full lives). Capped systems leave the pool. Three repeatable systems ensure later offers always contain three distinct choices. Refits reset on a new run. The first staged refit screenshot was captured and inspected before adding the new enemy.
2. **SPLITTER, a distinct enemy with a meaningful kill consequence.** Lime twin hexagonal hulls, a broken centre seam and two cores contrast with coral drifters, orange darts, purple weavers and red bulwarks. Starting in wave 2 and in boss escort wings, gunfire kills fracture a splitter into two forked seekers. They diverge for 0.45 seconds before diving along a fixed aim at the player's position at fracture. They cannot collide during that visible arming interval. Bombs vaporise the hull without releasing children, creating a real bomb-versus-score/timing choice. Fragments are queued after the collision pass and respect the enemy cap; a single projectile cannot damage freshly created children in its birth pass.
3. **Readable banked rewards.** Wave clear now pays 750 × wave, 250 × combo, 100 per graze that wave, and 1,000 for no life lost. The banner shows the exact banked total and breakdown. The clean-flight check tracks actual lost lives, so repairing a life does not retroactively earn it. Payment happens once at the wave transition. The 2.8-second reward interval preserves combo and clears residual hostile bullets. Bomb clear separately shows actual hulls removed, hostile shots erased and half-value salvage; its compact banner stays above the player's movement band during continuing combat.
4. **Preserved and made the prior strengths legible.** The giant carrier, reactor shielding, core spiral, locked warned laser lanes, piercing beam and hostile-shot returns remain. Base wave density and cadence remain 28 + 7 × wave at ~0.18-second intervals, with splitter substitutions and boss escorts. HUD still shows lives, bombs, score, combo, wave and Rift meter. Installed refits get visible build chips; Overdrive correctly says seven- or nine-way after Prism upgrades. The final flight record adds refits, cleared waves and fractured splitters. Pause, mute, instant restart, mouse/keyboard movement, three lives, auto-fire and locally synthesized sound remain.

New code has focused jobs: `refit.js` / `refit-render.js`, `splitter.js` / `splitter-render.js`, and `rewards.js` / `rewards-render.js`. Existing world, input, screen loop and HUD integrate those systems. No library, downloaded art, remote font, new asset or network dependency was added.

## Why this should compare better by the judge's criteria

1. **Complete arcade game:** the cover retains score at the top, corner lives/bombs, wave and active gameplay; the last frame plainly says GAME OVER / FINAL SCORE. The choice and clear screens are parts of the running game, with its HUD visible, not promotional composites.
2. **Fun and depth:** the refit choice visibly changes later play, giving six build systems rather than an unchanged ship. The new enemy's fracture creates a scoring/positioning problem and makes bombs useful for a different reason. The clear breakdown shows how chain, grazes and survival pay. The cover demonstrates the second Reaper encounter with an installed Prism and seven-way Overdrive; the final record demonstrates two installed refits.
3. **Feel and polish:** readable input prompts, paused combat during choices, immediate installation, no accidental bomb from the choice click, ignored clicks outside cards, clear upgrade ownership and correct HUD weapon count. Reward intervals preserve the chain. Death causes, instant restart and existing laser warnings remain.
4. **Look and originality:** the full lime splitter hull is visible beside the signature carrier and cyan beam. This is real geometry and gameplay, not extra particles or audio presented as screenshot value. The salvage bay's three icons, large headings and contrasting upgrade stats remain readable when reduced.
5. **Structure:** dedicated files name the new game systems directly in the source outline. The full source fits the dossier cap, although the judge still sees only the short outline and contact sheet.

This is still one endless neon shooter with recurring Reapers, not three different bosses or several modes. A top-50 finish is uncertain, especially against deeper nearby entries. The recommendation rests on visible, playable improvements over the supplied v3 evidence, not a local judge grade.

## Screenshot notes

Captured with **`shoot-v4.mjs`**, adapted from the `shoot-codex.mjs` approach without editing the original. Every submitted screenshot is an **unedited 1280×720 JPEG browser render**, below 256 KiB. Exactly four screenshots remain. The pilot advances real fixed-step gameplay; it never grants health, invulnerability, score, charge or spawned props. It applies ordinary controls and upgrade choices, then freezes a reached frame. These are independent seeded runs, not consecutive frames of one run.

| File | Actual scene | Bytes |
|---|---|---:|
| `1-rift.jpg` — cover, seed 29 | Wave 6 core phase; score 626225; three lives; Prism installed; ×8 seven-way fire; Rift Break active for 1.18s; 18 enemies and 123 projectiles; full splitters at the sides and warned laser lanes | 131082 |
| `2-refit.jpg`, seed 7 | First Reaper genuinely defeated on wave 3; score 218900; two lives; Prism / Aegis / Flux choice; combat frozen | 97897 |
| `3-clear.jpg`, seed 7 | Wave 4 clear; score 350975; two lives; Prism installed; actual +6100 banked: sector 3000, chain 2000, no-life-loss 1000, graze 100 | 89498 |
| `4-end.jpg`, seed 7 | Real death on wave 8; final score 924375; 382 kills; 17 grazes; two Reapers; two refits; seven wave clears; 41 splitters; 11 Rift Breaks and 20 returned shots | 61986 |

The end pilot flies normally for 120 simulation seconds, then stops dodging and dies from ordinary hostile fire at 151.68 seconds. The refit and clear scenes are reached around 47.80 and 65.97 seconds. Seed recipes and state summaries are in `shots.json` and `review/screenshot-info.json`.

**Judge-size inspection:** `review/contact-sheet.jpg` is a local 768-pixel-wide approximation, excluded from hand-in. The large cover shows the carrier, beam, full lime twin hulls, threats, three lives, score, wave 6 and upgraded weapon together. Supporting frames retain CHOOSE YOUR UPGRADE, WAVE 04 CLEAR / +6100 and GAME OVER / FINAL SCORE. The fine card descriptions are smaller in the contact sheet; the large heading and three distinct cards carry the immediate depth signal. Compared with v3, the two supporting combat frames are traded for visible build choice and scoring payoff, while the dense boss action remains in the dominant image.

## Verification

| Check | Result |
|---|---|
| Simulation regressions | **12 PASS**, including prior movement, real damage/mercy/reset, boss shielding/phases/lasers, bombs, graze/returns, and new refit freeze/single claim/all six effects/caps/stacking, splitter fracture/arming, wave accounting and bomb accounting |
| Mortal progression | Seeds 1, 7 and 17 all defeated the first Reaper and reached wave 5, retaining 3, 2 and 3 lives at approximately 59, 68 and 56 simulation seconds |
| Browser controls | **PASS** movement with arrows and mouse, Space bomb, click start/bomb, pause/resume and mute; all three numeric refits, arrow + Space, card clicks, outside-click ignored, mute while refitting, pause after refit, game-over restart |
| Browser errors/network | **0 console errors, 0 page errors, 228 requests, 0 external** |
| JavaScript | All **18 game modules** parse with `node --check`; Node simulation checks pass |
| Screenshot gate caps | Exactly four JPEGs, all **1280×720**, each **<262144 bytes** |
| Static game caps | **19 plain game files, 90777 bytes**, no symlinks or external dependencies |
| Hand-in determinism | Main program run into two fresh directories; recursive byte comparison clean for all game files, images and dossier |
| Dossier | **602015 bytes** (<1.5 MiB), **92048 UTF-8 source-text bytes** (<163840), four images |
| Preserved hand-in | `main.ts`, kit vendor, MIT license, original badge lines and copied original capture script verified unchanged |
| Kit `check --worktree` | **4 PASS, 1 FAIL**: competition_open, snapshot, license_osi, node22 entrypoint pass; only **transcripts_present** fails because no sessions were attached. Other transcript checks skip; repository checks are at submission. **Exit 1 is real; this is not an all-green submission gate.** |

Dossier SHA-256: `d520986b19f48cff604be7a208b6816a4c6935eae1f3df8d0c9df995288916e1`.

Artifacts: `review/simulation-check.txt`, `review/browser-check.txt`, `review/browser-results.json`, `review/screenshot-info.json`, `review/deliverable-check.json`, `review/kit-check.json` and `review/contact-sheet.jpg`. All are development evidence, excluded from output.

The offline kit command explicitly used `MAKEFUN_OFFLINE=1`, `--origin http://127.0.0.1:9`, and dummy `--api-key offline-local-check`, so credential autodiscovery is bypassed and no make.fun authentication or remote request is needed. Chromium's loopback server and the kit's local Git subprocess required sandbox escalation; both ran locally. No automatic approval rejection remained.

Development issues corrected before handoff: the old progression test initially stopped at the newly added choice because it had no selection input; it now selects an earned upgrade. Longer clear pauses initially drained combo; they now preserve it. An initial cover cropped the new enemy, so the final recipe requires a readable splitter during the beam and uses seed 29. Refit install and immediate wave-clear announcements could replace one another between browser frames; the accessible status now retains the installed upgrade, and the test accepts that valid transition.

Repeat from the workspace root (Chromium needs the existing parent Playwright installation and local browser permissions):

```sh
node entry-v4/verify-game.mjs
node entry-v4/shoot-v4.mjs
MAKEFUN_OUTPUT_DIR=/tmp/voidstorm-v4-fresh node entry-v4/main.ts
MAKEFUN_OFFLINE=1 node kit/best-arcade-game-20261201-2000-kit/cli/makefun.mjs check --kit kit/best-arcade-game-20261201-2000-kit --repo entry-v4 --worktree --origin http://127.0.0.1:9 --api-key offline-local-check --json
```

Use a fresh output directory. The check without transcripts will exit 1 as above. There is no local judge grade in this kit, and no server grade or transcript gate was run here.

## Operator handoff

**RESUBMIT v4 rather than KEEP v3.** It adds exactly the requested judge-visible depth while preserving v3's successful identity and large boss cover. The choice affects later weapons and survival, the splitter adds a new threat rule, and rewards visibly connect risk to score. All requested gameplay and screenshot work is complete.

Before any operator upload, attach the genuine recorded v1/v2/v3 authoring sessions and required parent chain, this v4 session, and the proper run record/system instructions/usage records required by the existing workflow. Earlier authoring sessions still matter because this candidate retains their code. No transcript was reconstructed or exported by hand here. Nothing has been submitted or pushed, and no upload authorization is requested by this handoff.
