// Three launch builds: mobility, replenishing armour, or graze-powered charge.
// Every hull starts with three lives; refits build on the selected chassis.
export const HULLS = [
  { id: 'swift', name: 'KESTREL', role: 'SWIFT HULL', colour: '#64edff', speed: 675, fireScale: 1.1, charge: 1, shields: 0,
    gain: '+25% MOVEMENT', cost: '10% longer shot delay', note: 'Outrun the lattice. Keep the chain.' },
  { id: 'armour', name: 'BASTION', role: 'ARMOURED HULL', colour: '#ffd28a', speed: 432, fireScale: 1, charge: 1, shields: 1,
    gain: '+1 SHIELD / WAVE', cost: '20% slower movement', note: 'One free hit. Choose your route early.' },
  { id: 'charge', name: 'CATALYST', role: 'CHARGE HULL', colour: '#c6a4ff', speed: 540, fireScale: 1.2, charge: 1.4, shields: 0,
    gain: '+40% RIFT CHARGE', cost: '20% longer shot delay', note: 'Graze close. Unleash more Rift Breaks.' },
];
export const HULL_CARDS = { x: 114, y: 292, width: 336, height: 230, gap: 22 };
export function hullFor(state) { return HULLS.find(h => h.id === state.hull) || HULLS[0]; }
export function hullAtPoint(x, y) {
  const c = HULL_CARDS;
  if (y < c.y || y > c.y + c.height) return -1;
  for (let i = 0; i < HULLS.length; i++) {
    const left = c.x + i * (c.width + c.gap);
    if (x >= left && x <= left + c.width) return i;
  }
  return -1;
}
