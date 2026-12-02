import { bossTargets } from './bosses.js';
import { hullFor } from './hulls.js';
// Close calls fuel RIFT BREAK. Kills give a little charge; grazing gives
// much more. At 100, an automatic piercing beam returns nearby red fire.
export const STORM = { duration: 3.2, graze: 14, kill: 4, beamWidth: 36, captureRadius: 86 };

export function chargeStorm(state, amount) {
  if (state.stormTime > 0) return;
  state.storm = Math.min(100, state.storm + amount * hullFor(state).charge * (1 + .25 * state.upgrades.coil));
}

export function stepStorm(state, dt, burst, sound) {
  state.stormTime = Math.max(0, state.stormTime - dt);
  if (state.storm >= 100 && state.stormTime <= 0) {
    state.storm = 0;
    state.stormTime = STORM.duration;
    state.storms++;
    state.banner = 'RIFT BREAK';
    state.bannerTimer = 1.2;
    state.shake = 5;
    burst(state.player.x, state.player.y, '#77ffe5', 40, 290);
    sound();
  }
  if (state.stormTime <= 0) return;
  const returns = [];
  for (const b of state.bullets) {
    if (b.friendly || b.dead) continue;
    if (Math.hypot(b.x - state.player.x, b.y - state.player.y) < STORM.captureRadius) {
      b.dead = true;
      state.score += 50 * state.combo;
      state.returned++;
      const target = bossTargets(state.rift)[0];
      const dx = (target?.x ?? state.player.x) - b.x, dy = (target?.y ?? 80) - b.y;
      const len = Math.hypot(dx,dy)||1;
      returns.push({x:b.x,y:b.y,vx:dx/len*720,vy:dy/len*720,friendly:true,reflected:true,radius:6,grazed:true});
      burst(b.x, b.y, '#77ffe5', 3, 100);
    }
  }
  state.bullets.push(...returns);
}
