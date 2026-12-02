// Chaining kills turns the Vanguard's guns into a five-way gold spread.
// OVERDRIVE is earned, not bought: reach the max combo (x8) and the ship
// fires a 5-way gold spread until the combo breaks. Boss hits hold the chain.
import { OVERDRIVE } from './config.js';

/** True while the combo is maxed: the ship is in OVERDRIVE. */
export function overdriveActive(combo) {
  return combo >= OVERDRIVE.combo;
}

/** The firing angles for the current combo: 5-way gold spread in OVERDRIVE. */
export function fireAngles(combo, spread) {
  if (overdriveActive(combo)) return OVERDRIVE.angles;
  return spread ? [-0.16, 0, 0.16] : [0];
}

/** The fire-interval scale for the current combo. */
export function fireIntervalScale(combo) {
  return overdriveActive(combo) ? OVERDRIVE.fireScale : 1;
}

