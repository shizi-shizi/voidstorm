// Seven collectible effects. Stasis slows escorts and hostile projectiles;
// Flux injects charge into the same earned Rift Break system as kills/grazes.
import { POWERUPS } from './config.js';
import { bombCapacity } from './refit.js';
export const DROP_KINDS = ['spread', 'rapid', 'shield', 'bomb', 'gem', 'stasis', 'flux'];
export function applyPickup(state, kind) {
  const p = state.player;
  if (kind === 'spread') p.spreadUntil = state.time + POWERUPS.spread.seconds;
  else if (kind === 'rapid') p.rapidUntil = state.time + POWERUPS.rapid.seconds;
  else if (kind === 'shield') p.shield = true;
  else if (kind === 'bomb') p.bombs = Math.min(bombCapacity(state), p.bombs + 1);
  else if (kind === 'gem') state.score += 500 * state.combo;
  else if (kind === 'stasis') {
    p.stasisUntil = state.time + POWERUPS.stasis.seconds;
    state.stasisTaken++;
    state.rings.push({x:p.x,y:p.y,r:24,life:1,colour:POWERUPS.stasis.colour});
  } else if (kind === 'flux') {
    // Never waste a Flux cell collected during an active beam: bank the
    // next charge directly; it triggers when the current beam expires.
    state.storm = Math.min(100, state.storm + 60);
    state.fluxTaken++;
    p.fluxUntil = state.time + 2.4;
    state.rings.push({x:p.x,y:p.y,r:24,life:.7,colour:POWERUPS.flux.colour});
  }
}
export function stasisActive(state) { return state.time < state.player.stasisUntil; }
