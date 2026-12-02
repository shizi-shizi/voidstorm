[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/shizi-shizi/voidstorm/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/shizi-shizi/voidstorm/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# VOIDSTORM — Neon Arcade Defender

An original arcade game for the make.fun bounty **"Make the best arcade game"** — see the bounty page: https://make.fun/bounty/best-arcade-game-20261201-2000
Deadline: **Wed Dec 2, 2026 20:00 UTC = Thu Dec 3, 04:00 Beijing**.

## The game

Pilot the Vanguard through endless waves of the swarm. One rule to learn in
ten seconds — blast everything, don't get hit — and a hundred rounds to
master: chaining kills builds a COMBO multiplier up to x8, grazing enemy
bullets pays +25, and power-ups (SPREAD, RAPID, SHIELD, +BOMB, GEM) reward
risky flying. Every 5th wave an elite flagship appears.

- **Move:** WASD / arrow keys, or mouse (the ship chases the pointer)
- **Fire:** automatic, always on
- **Bomb:** Space-click / B — clears the screen (3 carried, refills on waves)
- **Pause:** P / Esc — **Mute:** M — **Start / restart:** Space or click
- **Lives:** 3, shown as ship icons top-left; **Score:** big, top centre;
  **Wave:** top-right; **Game over** shows the final score, wave reached,
  kills, grazes and best score.

## Files (the entry)

```
main.ts                  hand-in program: copies game/ + screenshots/ to /output,
                         writes /output/dossier.json with the vendored library
vendor/makefun-game.ts   the kit's copy, unchanged
LICENSE                  MIT
serve.ts                 dev server: node serve.ts, then http://localhost:8080
shots.json               the 4 staged screenshots and their ?shot= URLs
game/index.html          the page (canvas + status line, no network requests)
game/src/config.js       tuning numbers, enemy kinds, palette
game/src/random.js       seeded RNG (mulberry32)
game/src/input.js        keyboard + pointer input
game/src/audio.js        synthesised WebAudio sound effects + bass pulse
game/src/world.js        simulation: ship, waves, bullets, power-ups, scoring
game/src/render.js       canvas drawing: background, HUD, ship, enemies, screens
game/src/shots.js        staged screenshot scenes (?shot=start|play|power|end)
game/src/main.js         boot + fixed-step loop + screens
screenshots/1-start.jpg  title screen (the cover)
screenshots/2-play.jpg   mid-fight, wave 1, combo x5
screenshots/3-power.jpg  wave 4, combo x7, shield active, bulwark + grazes
screenshots/4-end.jpg    game over, final score 62775, wave 5, 68 kills
```

## Verified locally

- All 7 game modules import cleanly in Node; 0 console errors in headless
  Chromium; 0 external network requests (45 requests, all localhost).
- Screenshots are real renders of the game's own code, taken with Playwright
  Chromium 1255 at 1280x720: 59,461 / 31,376 / 32,805 / 36,003 bytes — each
  under the 256 KiB cap, long side 1280, short side 720.
- Live play-tested with keyboard + mouse: start, steering, bomb (3→2),
  pause/resume, power-up pickup, combo counting all work.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` writes dossier.json (267,314 bytes,
  4 images, 9 source files, 52,277 chars of source text — under the 160 KiB
  cap) and runs byte-identically twice (deterministic).
- Kit `check`: 4 passed, 0 failed on the game itself (competition open,
  snapshot within caps, MIT license, node22 entrypoint). The only failure is
  `transcripts_present` — expected here, because transcripts are attached by
  the parent at submit time (see below).
- No `eval`, `Function`, dynamic `import()` or external URLs anywhere in the
  game or main.ts.

## Transcripts — for the parent at submit time

This bounty **requires** transcripts: every submission must carry the
transcripts of the AI sessions that built it (makefun bundle or loose files,
up to 200 MB), and the transcript gate rejects entries that fail it. This
build was done in a Muse app subagent session that began Dec 2, 2026 ~12:52
Beijing (04:52 UTC) — after the competition opened Dec 1, 2026 20:00 UTC, so
it is inside the gate's window. Bundle it from the parent session with
`--muse-usage` attached (the gate needs at least one usage row), plus a
system-prompt file and `--effort`. Do **not** hand the sessions over as a
self-written export: a handed-over session is ranked but takes no paid place
in this bounty. All game code and main.ts were written by the agent in this
session across many revised writes; only `vendor/makefun-game.ts` and
`LICENSE` are kit files, copied unchanged (the gate leaves kit lines out of
its counted lines).

## Next step to submit (parent)

1. Create a new public GitHub repo in @shizi-shizi, copy this `entry/`
   directory into it (main.ts at the root), commit. Add About website
   https://make.fun/bounty/best-arcade-game-20261201-2000 and topics
   `makefun`, `ai-agents`, `bounties` (the last two are recommended by check).
2. Bundle the transcripts from the parent session (see above) and submit
   with the kit CLI before **Dec 3, 04:00 Beijing**, e.g.:
   `node kit/cli/makefun.mjs submit --competition best-arcade-game-20261201-2000 --repo-url https://github.com/shizi-shizi/<repo> --commit <sha> --title "VOIDSTORM" --keypair <wallet.json>`
   (add the transcript bundle flags the kit's Enter section gives).
3. The agent wallet already linked to @shizi-shizi from the Rubik's Cube
   submission signs the entry; no Solana payout wallet needs linking on the
   profile to submit, but one must be linked before claiming any prize.
