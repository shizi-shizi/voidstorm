// HEX CITADEL: track a travelling aperture while crossing timed lattice gates.
// Its horizontal hazards have a locked safe gap, unlike Reaper laser columns.
import { offerRefit } from './refit.js';

export function createCitadel(wave) {
  const hp = Math.round(280 * (1 + (wave / 6 - 1) * .25));
  return { kind: 'citadel', name: 'HEX CITADEL', x: 640, y: -240, age: 0,
    hp, maxHp: hp, nodes: [], phase: 'aperture', flash: 0,
    aperture: { x: 640, y: -150, radius: 42 }, open: true,
    fireTimer: 1, gateClock: 0, gates: [], lasers: [] };
}

export function citadelTargets(b) {
  return b && b.y >= 80 ? [b.aperture] : [];
}

export function stepCitadel(state, dt, emit, burst, cue) {
  const b = state.rift;
  b.age += dt;
  b.y = Math.min(242, b.y + 135 * dt);
  b.flash = Math.max(0, b.flash - dt * 5);
  b.aperture.x = b.x + Math.sin(b.age * .8) * 134;
  b.aperture.y = b.y + 92;
  b.open = b.phase === 'breach' || b.age % 4.8 < 3.5;
  if (b.y < 240) return;
  if (b.phase === 'aperture' && b.hp <= b.maxHp * .5) {
    b.phase = 'breach'; b.open = true;
    state.banner = 'CITADEL BREACHED · APERTURE UNSEALED'; state.bannerTimer = 2;
    state.shake = 9; burst(b.x, b.y, '#bba0ff', 60, 330); cue();
  }
  b.fireTimer -= dt;
  if (b.fireTimer <= 0) {
    b.fireTimer = b.phase === 'breach' ? .95 : 1.4;
    for (const side of [-1, 1]) {
      const x = b.x + side * 186, y = b.y + 12;
      const aim = Math.atan2(state.player.x - x, state.player.y - y);
      for (let i = -2; i <= 2; i++) {
        const a = aim + i * .23;
        emit(x, y, Math.sin(a) * 168, Math.cos(a) * 168, '#ff83b7');
      }
    }
  }
  b.gateClock += dt;
  if (b.gateClock > (b.phase === 'breach' ? 3.6 : 4.6)) {
    b.gateClock = 0;
    // Lock at birth. There is always a broad route on the screen.
    const gapX = Math.max(190, Math.min(1090, state.player.x + (Math.sin(b.age) > 0 ? 125 : -125)));
    b.gates.push({ y: 430, startY: 430,
      gapX, gapWidth: 250, age: 0, width: 26 });
  }
  for (const g of b.gates) {
    g.age += dt;
    g.y = (g.startY ?? 430) + Math.max(0, Math.min(1, (g.age - 1.35) / 1.1)) * 220;
    if (g.age >= 1.35 && g.age <= 2.45 && Math.abs(state.player.y - g.y) < g.width / 2 + 11 &&
      Math.abs(state.player.x - g.gapX) > g.gapWidth / 2 - 11) {
      state.pendingHit = true; state.pendingReason = 'LATTICE GATE';
    }
  }
  b.gates = b.gates.filter(g => g.age < 2.7);
}

export function hitCitadel(state, x, y, radius, damage, burst, reward) {
  const b = state.rift;
  if (!citadelTargets(b).some(t => Math.hypot(t.x - x, t.y - y) <= t.radius + radius)) return false;
  if (!b.open) return true;
  b.hp -= damage; b.flash = 1; state.comboTimer = 4;
  if (b.hp <= 0) {
    state.score += 12000 * state.combo; state.bossesDown++; state.citadelsDown++;
    state.rift = null; offerRefit(state);
    state.banner = 'HEX CITADEL DESTROYED'; state.bannerTimer = 2.5;
    state.shake = 18; state.flash = .3;
    burst(b.x, b.y, '#c7a0ff', 100, 520); reward();
  }
  return true;
}
