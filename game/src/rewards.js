// Banked rewards are separate from transient combat callouts: every point
// on the banner was actually added to the run, once, by the simulation.
export function bankWaveClear(state) {
  const sector = 750 * state.wave;
  const chain = 250 * state.combo;
  const graze = 100 * (state.grazes - state.waveStart.grazes);
  const clean = state.waveLifeLost === 0 ? 1000 : 0;
  const points = sector + chain + graze + clean;
  state.score += points;
  state.wavesCleared++;
  state.reward = { kind: 'wave', title: `WAVE ${String(state.wave).padStart(2, '0')} CLEAR`, points,
    lines: [`SECTOR +${sector.toLocaleString('en-US')}   /   CHAIN ×${state.combo} +${chain.toLocaleString('en-US')}`,
      `${clean ? 'NO LIFE LOST +1,000' : 'HULL DAMAGED'}   /   GRAZES +${graze.toLocaleString('en-US')}`], timer: 2.8 };
  state.bullets = state.bullets.filter(b => b.friendly);
  state.clearBonusTotal += points;
  return points;
}

export function bankBombClear(state, hulls, shots, points, mines = 0) {
  // Half-value hull points are already paid while the bomb removes enemies.
  state.reward = { kind: 'bomb', title: 'BOMB CLEAR', points,
    lines: [`${hulls} HULLS CLEARED   /   ${shots} SHOTS ERASED${mines?`   /   ${mines} MINES DEFUSED`:""}`, 'HALF-VALUE SALVAGE · SPLITTERS CANNOT FRACTURE'], timer: 2.0 };
  state.bombClears++;
}
