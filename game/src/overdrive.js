// OVERDRIVE and the flagship boss: the two visible risk/reward systems.
// OVERDRIVE is earned, not bought: reach the max combo (x8) and the ship
// fires a 5-way gold spread until the combo breaks. The boss is the elite
// flagship on every 5th wave, named VOID REAPER, with a health bar in the HUD.
import { BOSS, COMBO, OVERDRIVE } from './config.js';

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

/** True when an enemy is the flagship boss. */
export function isBoss(enemy) {
  return enemy.name === 'elite';
}

/** The boss's display name, shown on its health bar. */
export function bossName() {
  return `${BOSS.name} — ${BOSS.label}`;
}

/** The boss's health fraction, 0 to 1, for the HUD bar. */
export function bossHealthFraction(boss) {
  if (!boss || boss.maxHp <= 0) return 0;
  return Math.max(0, boss.hp / boss.maxHp);
}

/** The combo multiplier cap, for the HUD. */
export function maxCombo() {
  return COMBO.max;
}
