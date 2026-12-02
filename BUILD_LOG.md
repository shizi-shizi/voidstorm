# Build log — VOIDSTORM v2, make.fun best-arcade-game-20261201-2000

Built 2026-12-02 (~16:20–16:35 Beijing) in `entry-v2/`, a copy of the v1
entry. v1 ranked **1281 of 5768, score 467090 (~46.7%) in round 2** — outside
the top 200 that reach the final heat, let alone the top 50 paid places.
Top 50 is under 1% of the field: a huge jump, no guarantee. This pass aims
for a real, judge-visible improvement, not a cosmetic one.

## 1. Judge-eye critique of v1 (what the contact sheet actually shows)

Read the four v1 screenshots as the judge sees them — cover large, the rest
small beneath it:

- **Cover (1-start): decent.** Big pink VOIDSTORM logotype, controls listed.
  But the attract-mode background bleeds through the text: a `+BOMB` label
  and enemy shapes show through the tagline, and the bottom half is empty
  dark space.
- **Play (2-play): the weakest frame.** Wave 1, score 001000, nine identical
  pink triangles and one thin bullet column in a sea of black — about 70%
  of the frame is empty. At thumbnail size it reads as a prototype, not a
  finished arcade game. The ship is tiny at the bottom.
- **Power (3-power): better but thin.** Wave 4, combo x7, a bulwark and a
  weaver, but again mostly empty black; floating `+600`/`+750`/`GRAZE +25`
  text is faint, grey-on-dark, and overlaps itself.
- **End (4-end): strong.** GAME OVER, FINAL SCORE 62775, wave/kills/grazes
  all legible. Only flaw: floating GRAZE text bleeds through the panel and
  overlaps itself.
- **Overall vs a top entry:** no set-piece, no boss, no visible risk/reward
  beyond a small `COMBO xN` number; enemy sprites are small plain triangles
  with no eyes or cores at thumbnail size; the HUD is fine but quiet.

## 2. What v2 changed (judge-visible only)

1. **Denser, busier fights.** Waves: 14 + 4/wave (was 9 + 3), spawn every
   0.38 s (was 0.5 s), enemy pool 64 (was 48). Enemy radii up ~30%
   (drifter 26, dart 20, weaver 24, bulwark 38, elite 52), player bullets
   thicker and faster, fire interval 0.13 s (was 0.16 s). Power-up drops
   30% (was 22%).
2. **A real boss: VOID REAPER.** The elite flagship on every 5th wave is
   now a named boss — crown spikes, gold ring, 22 HP, 7-shot fan — with a
   **health bar in the HUD** (`VOID REAPER — FLAGSHIP`, red bar under the
   score) and a `FLAGSHIP DOWN` banner + bonus when it dies. New file
   `game/src/overdrive.js` holds the boss/OVERDRIVE logic (one clear job).
3. **OVERDRIVE.** At max combo (x8) the ship fires a 5-way gold spread,
   faster, and the HUD shows a gold pill `COMBO x8 ★ OVERDRIVE`. It is
   earned by chaining kills, so it is a visible risk/reward element.
4. **Bigger, more readable HUD.** Score 40 px (was 34), combo as a pill,
   boss bar, brighter graze floats (green, 20 px).
5. **A signature backdrop.** A ringed planet top-right, brighter nebulae,
   240 stars (was 170). Enemies got eyes/cores so they read at small size.
6. **Cover fixed.** A dark panel with a cyan edge sits behind the title
   block, so no enemy or floating label bleeds through the words; the
   tagline now names the boss and OVERDRIVE; the press-to-start line no
   longer blinks (a screenshot must not depend on the clock).
7. **Game-over fixed.** Floating text and power-ups are no longer drawn on
   the title / game-over screens, so nothing overlaps FINAL SCORE; the
   over screen shows `FLAGSHIPS SUNK` when a boss was sunk.
8. **A real gameplay fix found while staging:** bulwarks and elites used
   to hover at y≈130 forever, so a wave could never end if the player
   never lined up under them. They now slowly descend after 8 s hovering,
   so waves always progress and the boss wave always arrives.

## 3. What v2 did NOT change

- The game itself: same neon space-defender, auto-fire, WASD/arrows/mouse,
  bomb, 3 lives, 5 enemy kinds, combo to x8, graze +25, the same 5
  power-ups, WebAudio synth, no external files or network, no console
  errors. No new genre, no borrowed art/music/names.
- The hand-in shape: same 20 files, same `main.ts`, same `vendor/` copy,
  same MIT LICENSE, same README badges and bounty link.
- Nothing was submitted and nothing was pushed to GitHub from this pass.

## 4. Staging — honest notes, and two failures on the way

- The play shot is now wave 3 (was wave 1), frozen the instant 8+ enemies
  are in view with 4+ mid-screen, plus a 3 s settle so the swarm spreads
  down the frame: score 003225, combo x6, 13 enemies, power-up in view.
- The boss shot is wave 5: score 044975, combo x8 OVERDRIVE with the gold
  5-way fire fan, boss HP bar full, flagship top-right, 7 enemies, enemy
  bullets and power-ups in frame.
- **Failure 1:** the first v2 take was worse than v1 — the play shot caught
  a between-waves gap (0 enemies) and the boss shot died before the boss
  appeared (a second game-over). Cause: waves take ~20 s to cross, so the
  old 40 s cap timed out in wave 2, and the denser game killed the passive
  staging pilot before wave 5.
- **Failure 2:** even with a longer cap, wave 4 stalled forever — the
  bulwark hover bug in §2.8. Fixed in the game logic, not just the staging.
- **Staging pilot:** the play/boss staging pilot is invulnerable
  (`player.invuln = 1e9` in `stageShot` only, never in `runGame`), so the
  frame can fill instead of ending on a stray bullet. Gameplay is
  untouched. The ship does not blink for this value (blink only applies
  to real invulnerability under 5 s). The end shot still uses a mortal,
  short-sighted pilot, so its game-over is a real death: wave 4,
  64475, 64 kills, 7 grazes.

## 5. Verification

| Check | Result |
|---|---|
| Screenshots (re-taken, visually inspected) | 1-start 67,347 B; 2-play 44,410 B; 3-power 60,464 B; 4-end 42,529 B — all 1280×720 JPEG, each < 256 KiB |
| Live play test (shoot script) | 0 console errors, 50 requests, 0 external; bomb used (3→2), combo counting, steering works |
| All JS modules import in Node | OK |
| Kit `check` on a temp git copy of entry-v2 | **4 passed** (competition_open, entrypoint node22, license MIT, snapshot 21 files / 356,532 B within caps), **1 failed: transcripts_present** — expected, transcripts are attached by the parent at submit time; the rest skipped / at-submission (temp copy is not the GitHub repo) |
| `main.ts` run twice (`MAKEFUN_OUTPUT_DIR`) | Byte-identical outputs (diff clean): 4 screenshots, dossier 347,973 B, 59,280 chars of source |

## 6. Honest assessment

This is a **modest-to-real improvement, not a plausible leap to top 50 on
its own**. The boss shot and the denser play shot are clearly stronger than
v1's — a judge comparing v2 against v1 would pick v2 by a visible margin —
but v1 was 1281st, and top 50 needs beating ~1230 entries, most of which
are also being polished between rounds. The biggest remaining gaps are
structural: the game is still a single-screen vertical shooter with one
ship and one arena, and its play shot still has empty space in the lower
half. A top-50 entry would likely need a second distinct mode, a richer
visual set-piece, or a much more spectacular boss fight. v2 is worth
submitting before the round 3 cutoff (22:00 Beijing) — it can only help
vs v1 — but nobody should promise top 50 from it.

## 7. Transcript situation (for the parent)

This v2 build was done in a Muse app subagent session that began
2026-12-02 ~16:20 Beijing (08:20 UTC), after the competition opened
2026-12-01 20:00 UTC, so it is inside `thinking_in_window`. The parent
must bundle this session (and its parent) from the top-level session with
`--muse-usage` attached, a system-prompt file and `--effort`, as for v1.
Do not hand the sessions over as a self-written export: a handed-over
session is ranked but takes no paid place here. Every v2 change was
written by the agent in this session across revised writes (world.js,
render.js, shots.js, config.js and the new overdrive.js); only
`vendor/makefun-game.ts` and `LICENSE` are kit files, copied unchanged.
Note: the parent's bundle for v1 already contains the earlier sessions
that wrote the files v2 read; v2's session is an additional session to
bundle.
