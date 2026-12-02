import { hullFor } from './hulls.js';
// A Reaper's wreck buys one permanent refit. Combat freezes while choosing.
// Six real upgrades, three offers per defeat; capped systems leave the pool.
export const REFITS = {
  fan: { name: 'PRISM ARRAY', role: 'WIDER FIRE', colour: '#ffd477', max: 2,
    lines: ['+2 permanent firing lanes', 'Stacks with ×8 Overdrive'], stat: '+2 BOLTS' },
  aegis: { name: 'AEGIS HULL', role: 'STAY ALIVE', colour: '#79ddff', max: 2,
    lines: ['+1 shield cell each wave', 'Refills at every wave start'], stat: '+1 SHIELD / WAVE' },
  coil: { name: 'FLUX COIL', role: 'MORE RIFT BREAKS', colour: '#a5ffcf', max: Infinity,
    lines: ['+25% charge from kills', 'and dangerous close grazes'], stat: '+25% CHARGE' },
  magazine: { name: 'BOMB RACK', role: 'CLEAR THE SCREEN', colour: '#ffac84', max: 2,
    lines: ['+1 maximum bomb capacity', 'Load 2 bombs immediately'], stat: '+1 CAPACITY' },
  rapid: { name: 'PULSE DRIVE', role: 'FASTER FIRE', colour: '#cfb1ff', max: Infinity,
    lines: ['12% faster permanent fire', 'Stacks with Rapid pickups'], stat: '−12% INTERVAL' },
  repair: { name: 'LIFE SUPPORT', role: 'ONE MORE CHANCE', colour: '#ff92b8', max: Infinity,
    lines: ['Recover 1 life, up to three', 'At full lives: gain a shield'], stat: '+1 LIFE' },
};
export const REFIT_CARDS = { x: 114, y: 278, width: 336, height: 286, gap: 22 };
export function emptyBuild() { return { fan: 0, aegis: 0, coil: 0, magazine: 0, rapid: 0, repair: 0 }; }
export function bombCapacity(state) { return 3 + state.upgrades.magazine; }

export function offerRefit(state) {
  const keys = Object.keys(REFITS);
  const offset = ((state.bossesDown - 1) * 3) % keys.length;
  const pool = [...keys.slice(offset), ...keys.slice(0, offset)].filter(k => state.upgrades[k] < REFITS[k].max);
  state.refit = { options: pool.slice(0, 3), selected: 0, reaper: state.bossesDown };
}

export function chooseRefit(state, index) {
  if (!state.refit || !Number.isInteger(index) || index < 0 || index >= state.refit.options.length) return false;
  const key = state.refit.options[index];
  state.upgrades[key]++;
  state.refitsTaken++;
  if (key === 'aegis') state.player.shieldCells = state.upgrades.aegis + hullFor(state).shields;
  if (key === 'magazine') state.player.bombs = Math.min(bombCapacity(state), state.player.bombs + 2);
  if (key === 'repair') {
    if (state.lives < 3) state.lives++;
    else state.player.shield = true;
  }
  state.lastRefit = key;
  state.refit = null;
  // The destroyed carrier takes its remaining escorts and hostile fire with it.
  // The next step awards the ordinary wave-clear reward, exactly once.
  state.enemies = [];
  state.bullets = state.bullets.filter(b => b.friendly);
  state.spawnQueue = [];
  state.player.invuln = Math.max(state.player.invuln, 1.2);
  state.comboTimer = 4;
  state.banner = `${REFITS[key].name} INSTALLED`;
  state.bannerTimer = 2;
  return true;
}

export function refitAtPoint(x, y) {
  const c = REFIT_CARDS;
  if (y < c.y || y > c.y + c.height) return -1;
  for (let i = 0; i < 3; i++) {
    const left = c.x + i * (c.width + c.gap);
    if (x >= left && x <= left + c.width) return i;
  }
  return -1;
}

export function refitAngles(comboAngles, level) {
  if (!level) return comboAngles;
  const edge = Math.max(...comboAngles.map(Math.abs));
  const extras = [];
  for (let i = 1; i <= level; i++) extras.push(-edge - .13 * i, edge + .13 * i);
  return [...comboAngles, ...extras].sort((a, b) => a - b);
}
