# Build log — VOIDSTORM, make.fun best-arcade-game-20261201-2000

Built 2026-12-02 (12:52–~13:05 Beijing). Deadline 2026-12-02 20:00 UTC /
2026-12-03 04:00 Beijing. Prize $100, 50 places paid (1st $20 … 15th–50th $1).

## 1. The scoring standard, and how the game is built to it

The kit's judge (RULES.txt, "The judge") is an AI model shown two entries at
a time — one contact sheet of the screenshots (cover large on top, the rest
small beneath) plus a short outline of the source (file paths, sizes, first
declarations) — and asked to pick the better game. The first criterion on
which two entries differ decides, unless a later one differs by much more.
The five criteria, in order, and what VOIDSTORM does for each:

1. **A complete arcade game, shown in screenshots** — score at the top,
   lives/credits in a corner, a round/wave number, and a game over that shows
   the final score. *How:* the HUD is drawn in the canvas itself, so every
   screenshot carries it: score big at top centre, lives as ship icons
   top-left with shield/bombs beneath, wave top-right, combo beside the
   score. Four screenshots cover the whole arc: title (cover), mid-fight,
   late wave with power-ups, game over with FINAL SCORE 62775, wave reached,
   kills, grazes and best. Nothing is DOM overlay that a screenshot could
   miss.
2. **Fun and depth** — one rule learned in ten seconds, mastered over a
   hundred rounds, patterns that escalate readably, scoring that pays for
   risk. *How:* auto-fire + steer is the whole rule; depth comes from the
   combo multiplier (kills within 3 s raise it to x8), graze bonuses (+25
   for near misses), five enemy kinds with distinct movement/attack
   patterns (drifter, dart, weaver, bulwark, elite flagship every 5th
   wave), power-ups that reward flying into danger, and waves that grow
   (9 + 3 per wave, harder mix, faster spawns).
3. **Feel and polish** — instant restarts, controls that answer in the same
   frame, a clear reason for every death. *How:* Space/click restarts
   instantly from title and game over; fixed 1/60 s steps with input read
   every frame; keyboard + mouse steering; screen shake, damage flash and a
   mercy bullet-clear on every hit so the next death is the player's own
   fault; pause on tab-hide; synthesised WebAudio effects (shoot, explosion,
   power-up, bomb, wave clear, game over) plus a bass pulse.
4. **Look and originality** — bold readable sprites, high-contrast colour
   that keeps the eye on the nearest threat, a signature look that is not a
   copy of a known cabinet game. *How:* original name, art and sounds (no
   borrowed assets at all — everything is drawn code and WebAudio);
   neon-on-indigo palette; enemies are large coloured shapes with glow
   (pink drifters, orange darts, purple weavers, red armoured bulwarks with
   health cores, gold elites); player bullets are bright streaks; a
   parallax starfield and nebula backdrop. The title screen is the cover:
   big neon VOIDSTORM logotype over live attract-mode play.
5. **Structure** — the source split into files with one clear job each,
   named for what they do. *How:* nine source files, each one job:
   `config.js` (tuning), `random.js` (seeded RNG), `input.js` (keyboard +
   pointer), `audio.js` (synth sound), `world.js` (simulation),
   `render.js` (drawing + HUD), `shots.js` (screenshot staging),
   `main.js` (boot + loop), plus `main.ts` (hand-in). Function names say
   what they do (`buildWaveList`, `awardKill`, `damagePlayer`,
   `stageShot`, `autopilot`, `drawHud`).

Blind rounds: entries are judged in rounds, the next at 2026-12-02T08:00 UTC
(16:00 Beijing); the final heat takes the top 200 on the dev board. Submit
well before the deadline so the entry is graded and judged in a round.

## 2. Concept choice

Neon space-defender ("VOIDSTORM"), chosen over the kit starter's Block Dodger
(dodge-and-collect, no shooting) because a shooter gives the judge more to
see at a glance — bullets, explosions, enemy variety, combo numbers — and
more depth to rank on criterion 2. The starter was read for layout only; no
starter game code was copied (its dossier is byte-for-byte a house game, so
handing it in unchanged would play as that house game).

## 3. What was tried, with results

| Step | Result |
|---|---|
| Kit downloaded, RULES.txt read (464 lines) | Transcripts required (unlike the Rubik's bounty); screenshots 3–4, ≤256 KiB, long side ≤1280, short side ≥480; dossier text ≤160 KiB; main.ts copies game/+screenshots/ and writes dossier.json; vendor file must be unchanged |
| Game written (9 files, ~52 KB source) | config, random, input, audio, world, render, shots, main + index.html |
| All 7 JS modules imported in Node | OK, no parse errors |
| Playwright Chromium 1255 installed; `shoot.mjs` takes 4 staged shots + live play test | 0 console errors, 0 external requests (45 requests, all localhost) |
| Shot review 1 | Title strong. Play/power shots too empty: the chasing autopilot killed the swarm at the top edge before it was seen |
| Tuning pass 1 | Denser waves (9+3/wave, spawn 0.5 s), bigger enemies/bullets, bullet streaks, richer starfield (170 stars) |
| Shot review 2 | Power shot good (combo x7, shield, bulwark, grazes). Play shot caught the wave banner with ships still entering |
| Tuning pass 2 | Play staging waits for a busy frame (8+ enemies) + 1.5 s settle |
| Shot review 3 | Still empty: the chasing pilot killed everything at the top edge |
| Tuning pass 3 | Passive staging pilot (holds centre, dodges only) for the play shot |
| Shot review 4 (final) | Play shot busy: 9 drifters, +BOMB power-up, combo x5. End shot: final 62775, wave 5, 68 kills, 21 grazes |
| `main.ts` run twice | Dossier 267,314 bytes, 4 images, 9 sources, 52,277 chars; outputs byte-identical (deterministic) |
| Kit `check` on a temp git copy | 4 passed, 0 failed on the game (open, snapshot, MIT, node22 entrypoint); only `transcripts_present` fails — expected, transcripts are attached by the parent at submit time |

## 4. Known limits

- The autopilot that stages the screenshots is a decent player, not a great
  one: the end scene dies on wave 5, which is honest for a staged scene but
  says nothing about a skilled human's ceiling (waves scale to 12+ and the
  elite every 5th wave keeps escalating).
- Audio is synthesised and starts only after a user gesture (browser rule);
  headless screenshots are silent by nature, and the game never depends on
  sound to be playable.
- The game stores the best score in localStorage; in the hosted top-10
  version that is per-browser, which is fine — the score shown in the
  screenshots comes from the staged session, not storage.
- Screenshots are JPEG quality 82; the cover is 59,461 bytes, well under the
  256 KiB cap, so no quality was sacrificed to fit.

## 5. Transcript situation (for the parent)

This bounty **requires** transcripts; the gate rejects entries without them.
This build was done in a Muse app subagent session that began 2026-12-02
~12:52 Beijing (04:52 UTC), after the competition opened 2026-12-01
20:00 UTC, so it is inside `thinking_in_window`. The parent must bundle
this session (and its parent) from the top-level session with `--muse-usage`
attached, a system-prompt file and `--effort`. Do not hand sessions over as
self-written exports: a handed-over session is ranked but takes no paid
place here. Authored lines: every game file and main.ts were written by the
agent in this session across many revised writes (world.js, render.js,
shots.js, main.ts and config.js were each edited after their first write, so
`thinking_revised` is met for the entrypoint and the code it runs); only
`vendor/makefun-game.ts` and `LICENSE` are kit files, copied unchanged.
