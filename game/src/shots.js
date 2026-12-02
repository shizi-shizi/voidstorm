// The screenshot scenes behind ?shot=start|play|power|end. Each one plays the
// real rules forward from a fresh world for a fixed time, steered by a simple
// autopilot (dodge the nearest bullet, chase the nearest power-up, line up
// under the nearest enemy), so the frame is what a real game looks like and
// the same seed always gives the same frame.
import { FIELD, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Steer toward `targetX` while dodging bullets that are close overhead. */
export function autopilot(state, lookAhead, chase = true) {
  const player = state.player;
  let dx = 0;
  let dy = 0;
  // Dodge: the closest enemy bullet above the ship pushes it sideways.
  let threat = null;
  let threatDist = Infinity;
  for (const bullet of state.bullets) {
    if (bullet.friendly) continue;
    const dyb = player.y - bullet.y;
    if (dyb > 0 && dyb < 190) {
      const d = Math.abs(bullet.x - player.x) + dyb;
      if (d < threatDist) {
        threatDist = d;
        threat = bullet;
      }
    }
  }
  if (threat && threatDist < lookAhead) {
    dx = threat.x > player.x ? -1 : 1;
    dy = threat.y > player.y - 60 ? -1 : 0;
    return { dx, dy, pointer: null, bomb: false };
  }
  // Chase the lowest power-up, else line up under the lowest enemy — unless
  // this is a passive staging run, where the pilot just holds the centre so
  // the swarm survives long enough to fill the frame.
  let targetX = FIELD.width / 2;
  let targetY = FIELD.height - 90;
  if (!chase) {
    targetX = FIELD.width / 2;
  } else {
    let best = null;
    for (const powerup of state.powerups) {
      if (!best || powerup.y > best.y) best = powerup;
    }
    if (best) {
      targetX = best.x;
      targetY = best.y;
    } else {
      // Lowest living enemy (nearest the ship) is the firing line.
      let lowest = null;
      for (const e of state.enemies) {
        if (e.y > 0 && (!lowest || e.y > lowest.y)) lowest = e;
      }
      if (lowest) targetX = lowest.x;
    }
  }
  if (targetX > player.x + 10) dx = 1;
  else if (targetX < player.x - 10) dx = -1;
  if (targetY > player.y + 14) dy = 1;
  else if (targetY < player.y - 14) dy = -1;
  return { dx, dy, pointer: null, bomb: false };
}

/** Play the world forward for `seconds` with the autopilot. */
function playForward(world, seconds, lookAhead, chase = true) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, autopilot(world.state, lookAhead, chase));
    if (events & EVENT_OVER) return true;
  }
  return false;
}

/**
 * Set `world` to the named scene and return the screen to draw and the best
 * score to show. Names: start, play, power, end; anything else is start.
 */
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'power' && name !== 'end') {
    world.reset(true);
    playForward(world, 6, 220);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    world.reset(false);
    // Staging only: this pilot cannot die, so the frame can fill with
    // enemies instead of ending on a stray bullet. Gameplay is untouched:
    // invulnerability is set here, in stageShot, never in runGame.
    world.state.player.invuln = 1e9;
    // Play with a passive pilot (holds the centre, dodges only) until wave
    // 3 and the frame is busy (10+ enemies on screen) or 40 s pass, then
    // let them fly 2 s further into view. A chasing pilot kills the swarm
    // at the top edge before it is ever seen, so the shot would show an
    // empty sky.
    let seconds = 0;
    while (seconds < 90) {
      if (world.step(STEP, autopilot(world.state, 220, false)) & EVENT_OVER) break;
      seconds += STEP;
      // Freeze the instant the frame is busy: enemies actually in view
      // (y > 120), not just spawned off the top edge. Any extra play
      // after this point clears the wave and leaves an empty sky.
      const inView = world.state.enemies.filter((e) => e.y > 120).length;
      const midScreen = world.state.enemies.filter((e) => e.y > 250).length;
      if (world.state.wave >= 3 && inView >= 8 && midScreen >= 4) break;
    }
    // 3 s settle: the swarm spreads down the frame (more enemies below
    // y=450) and the score/combo rise, without clearing the wave.
    playForward(world, 3, 220, false);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'power') {
    world.reset(false);
    // Staging only, as above: the pilot cannot die on the way to wave 5.
    world.state.player.invuln = 1e9;
    // Boss shot: play through to wave 5, where the VOID REAPER flagship
    // arrives, then keep playing until the boss is on screen with a busy
    // frame (6+ enemies, a power-up out) or 30 s pass, so the shot shows
    // the boss health bar, OVERDRIVE gold fire and the fullest fight.
    // Boss shot: a passive pilot (dodges only, lookAhead 300) survives to
    // wave 5, then freeze the instant the flagship is fully in view with
    // a busy frame. A chasing pilot dies in the boss fight, which is how
    // this shot came out as a second game-over in v2's first take.
    let seconds = 0;
    while (seconds < 300) {
      if (world.step(STEP, autopilot(world.state, 300, false)) & EVENT_OVER) break;
      seconds += STEP;
      const boss = world.state.boss;
      const inView = world.state.enemies.filter((e) => e.y > 100).length;
      if (boss && boss.y > 110 && inView >= 5) break;
    }
    const over = world.state.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  // end: a short-sighted pilot, caught out as the waves speed up.
  world.reset(false);
  playForward(world, 600, 40);
  return { screen: SCREEN_OVER, best: world.state.score };
}
