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
    playForward(world, 5, 220);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    world.reset(false);
    // Play with a passive pilot (holds the centre, dodges only) until the
    // frame is busy (8+ enemies on screen) or 30 s pass, then let them fly
    // 1.5 s further into view. A chasing pilot kills the swarm at the top
    // edge before it is ever seen, so the shot would show an empty sky.
    let seconds = 0;
    while (seconds < 30) {
      if (world.step(STEP, autopilot(world.state, 220, false)) & EVENT_OVER) break;
      seconds += STEP;
      if (seconds > 8 && world.state.enemies.length >= 8) break;
    }
    playForward(world, 1.5, 220, false);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'power') {
    world.reset(false);
    // Play through to wave 4, where weavers, bulwarks and power-ups are out,
    // then keep playing until the frame is busy (enemies and a power-up on
    // screen) or 20 s pass, so the shot shows the game at its fullest.
    let seconds = 0;
    while (world.state.wave < 4 && seconds < 150) {
      if (world.step(STEP, autopilot(world.state, 220)) & EVENT_OVER) break;
      seconds += STEP;
    }
    let busySeconds = 0;
    while (busySeconds < 20) {
      if (world.step(STEP, autopilot(world.state, 220)) & EVENT_OVER) break;
      busySeconds += STEP;
      if (world.state.enemies.length >= 6 && world.state.powerups.length > 0) break;
    }
    const over = world.state.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  // end: a short-sighted pilot, caught out as the waves speed up.
  world.reset(false);
  playForward(world, 600, 60);
  return { screen: SCREEN_OVER, best: world.state.score };
}
