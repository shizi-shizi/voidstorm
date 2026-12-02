// The RIFT REAPER encounter: break two reactors, then the exposed core.
// Lasers lock their lanes during a full second of warning; moving is enough
// to dodge them. Every third wave brings another, tougher engine.
import { offerRefit } from './refit.js';

export function createRift(wave) {
  const scale = 1 + Math.floor(wave / 3 - 1) * 0.22;
  return {
    x: 640, y: -180, age: 0, phase: 'reactors', hp: Math.round(240 * scale), maxHp: Math.round(240 * scale),
    nodes: [-1, 1].map((side) => ({ side, x: 640 + side * 206, y: -152, hp: Math.round(38 * scale), maxHp: Math.round(38 * scale), flash: 0 })),
    fireTimer: 1, laserClock: 0, lasers: [], flash: 0, hitTimer: 0,
  };
}

export function riftHealth(boss) {
  if (!boss) return 0;
  return (boss.hp + boss.nodes.reduce((n, p) => n + Math.max(0, p.hp), 0)) /
    (boss.maxHp + boss.nodes.reduce((n, p) => n + p.maxHp, 0));
}

export function riftTargets(boss) {
  if (!boss || boss.y < 80) return [];
  return boss.phase === 'reactors' ? boss.nodes.filter((p) => p.hp > 0).map((p) => ({ ...p, radius: 39, node: p })) :
    [{ x: boss.x, y: boss.y, radius: 66, node: null }];
}

export function stepRift(state, dt, emit, burst, cue) {
  const boss = state.rift;
  if (!boss) return;
  boss.age += dt;
  boss.y = Math.min(224, boss.y + 122 * dt);
  boss.x = 640 + Math.sin(boss.age * 0.43) * 94;
  boss.flash = Math.max(0, boss.flash - dt * 5);
  boss.hitTimer = Math.max(0, boss.hitTimer - dt);
  for (const node of boss.nodes) {
    node.x = boss.x + node.side * 206;
    node.y = boss.y + 28;
    node.flash = Math.max(0, node.flash - dt * 5);
  }
  if (boss.y < 220) return;
  if (boss.phase === 'reactors' && boss.nodes.every((p) => p.hp <= 0)) {
    boss.phase = 'core';
    boss.exposedAt = boss.age;
    boss.lasers = [];
    boss.laserClock = 0;
    boss.fireTimer = 0.3;
    state.banner = 'REACTORS BROKEN · CORE EXPOSED';
    state.bannerTimer = 2.3;
    state.shake = 10;
    burst(boss.x, boss.y, '#ffcf63', 55, 360);
    cue();
  }
  boss.fireTimer -= dt;
  if (boss.fireTimer <= 0) {
    boss.fireTimer = boss.phase === 'core' ? 0.44 : 1.12;
    if (boss.phase === 'reactors') {
      for (const p of boss.nodes.filter((p) => p.hp > 0)) {
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.23 + Math.sin(boss.age * 0.7) * 0.15;
          emit(p.x, p.y + 22, Math.sin(a) * 172, Math.cos(a) * 172, '#ff836b');
        }
      }
    } else {
      // Two interleaved spirals leave broad, moving gaps.
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + boss.age * 0.48;
        emit(boss.x + Math.cos(a) * 66, boss.y + Math.sin(a) * 66,
          Math.cos(a) * 162, Math.sin(a) * 162, i % 2 ? '#ff836b' : '#ff70c6');
      }
    }
  }
  boss.laserClock += dt;
  if (boss.laserClock > (boss.phase === 'core' ? 6.5 : 5.8)) {
    boss.laserClock = 0;
    const lanes = boss.phase === 'core' ? [state.player.x - 88, state.player.x + 88] :
      boss.nodes.filter((p) => p.hp > 0).map((p) => p.x);
    boss.lasers = lanes.map((x) => ({ x: Math.max(60, Math.min(1220, x)), age: 0, width: 68 }));
  }
  for (const laser of boss.lasers) {
    laser.age += dt;
    if (laser.age >= 1.3 && laser.age <= 2.55 && Math.abs(state.player.x - laser.x) < laser.width / 2 + 9) {
      state.pendingHit = true;
      state.pendingReason = 'LASER STRIKE';
    }
  }
  boss.lasers = boss.lasers.filter((l) => l.age < 2.8);
}

// Returns true if a projectile struck a reactor or exposed core.
export function hitRift(state, x, y, radius, damage, burst, reward) {
  const boss = state.rift;
  for (const target of riftTargets(boss)) {
    if (Math.hypot(target.x - x, target.y - y) > target.radius + radius) continue;
    if (!target.node && boss.age - boss.exposedAt < 1.2) return true;
    const part = target.node || boss;
    state.comboTimer = 4;
    part.hp -= damage;
    part.flash = 1;
    if (target.node && part.hp <= 0) {
      part.hp = 0;
      state.score += 2500 * state.combo;
      state.reactorsDown++;
      reward();
      state.storm = Math.min(100, state.storm + 24);
      burst(part.x, part.y, '#ffcf63', 55, 340);
      state.shake = 7;
      state.banner = 'REACTOR SHATTERED';
      state.bannerTimer = 1.3;
    }
    if (!target.node && boss.hp <= 0) {
      state.score += 10000 * state.combo;
      state.bossesDown++;
      state.rift = null;
      offerRefit(state);
      state.shake = 18;
      state.flash = 0.3;
      state.banner = 'RIFT REAPER DESTROYED';
      state.bannerTimer = 2.5;
      burst(boss.x, boss.y, '#ffcf63', 100, 520);
      reward();
    }
    return true;
  }
  return false;
}
