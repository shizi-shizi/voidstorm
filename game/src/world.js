// VOIDSTORM's simulation: the player ship, waves of enemies, bullets,
// power-ups, particles and scoring. Pure logic — no drawing, no sound here;
// it reports events and the renderer and main.js play them.
// Every random choice comes from the injected random function, so a seeded
// world replays the same way.
import { BOSS, BULLET, COMBO, ENEMIES, FIELD, LIVES, PLAYER, POOL, POWERUPS, STEP, WAVE } from './config.js';
import { fireAngles, fireIntervalScale, isBoss, overdriveActive } from './overdrive.js';
import { randomInt, randomPick } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_WAVE = 4;
export const EVENT_POWERUP = 8;
export const EVENT_BOMB = 16;
export const EVENT_KILL = 32;

const KIND = { drifter: 0, dart: 1, weaver: 2, bulwark: 3, elite: 4 };
const KIND_NAMES = ['drifter', 'dart', 'weaver', 'bulwark', 'elite'];

/** Build one wave's spawn list from its number: more ships, harder mix. */
export function buildWaveList(wave, random) {
  const count = WAVE.baseCount + WAVE.perWave * wave;
  const list = [];
  for (let i = 0; i < count; i += 1) {
    const roll = random();
    let kind = 'drifter';
    if (wave >= 2 && roll < 0.28) kind = 'dart';
    else if (wave >= 3 && roll < 0.52) kind = 'weaver';
    else if (wave >= 4 && roll < 0.66) kind = 'bulwark';
    list.push(kind);
  }
  if (wave % 5 === 0) list.push('elite');
  // Shuffle so the mix never arrives in one predictable block.
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

export function createWorld(random, audio) {
  const state = {
    player: { x: FIELD.width / 2, y: FIELD.height - 90, invuln: 0, spreadUntil: 0, rapidUntil: 0, shield: false, bombs: PLAYER.maxBombs, fireTimer: 0 },
    enemies: [],
    bullets: [],
    particles: [],
    powerups: [],
    floats: [],
    stars: [],
    score: 0,
    combo: 1,
    comboTimer: 0,
    comboKills: 0,
    lives: LIVES,
    wave: 0,
    waveState: 'intro',
    waveTimer: 2.0,
    spawnQueue: [],
    spawnTimer: 0,
    kills: 0,
    grazes: 0,
    boss: null,
    bossesDown: 0,
    time: 0,
    shake: 0,
    flash: 0,
    banner: '',
    bannerTimer: 0,
  };

  for (let i = 0; i < POOL.stars; i += 1) {
    state.stars.push({ x: random() * FIELD.width, y: random() * FIELD.height, size: 0.5 + random() * 1.8, speed: 12 + random() * 48, twinkle: random() * 6.28 });
  }

  function spawnParticles(x, y, colour, count, speed) {
    for (let i = 0; i < count; i += 1) {
      if (state.particles.length >= POOL.particles) return;
      const angle = random() * Math.PI * 2;
      const v = speed * (0.3 + random() * 0.7);
      state.particles.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, life: 0.4 + random() * 0.5, max: 0.9, size: 1.5 + random() * 2.5, colour });
    }
  }

  function addFloat(x, y, text, colour) {
    state.floats.push({ x, y, text, colour, life: 1.0 });
  }

  function spawnEnemy(kindName) {
    if (state.enemies.length >= POOL.enemies) return;
    const def = ENEMIES[kindName];
    const x = 50 + random() * (FIELD.width - 100);
    const enemy = {
      kind: KIND[kindName], name: kindName, x, y: -50, hp: def.hp, maxHp: def.hp,
      radius: def.radius, speed: def.speed * (0.9 + random() * 0.2), fireTimer: 1 + random() * 1.5,
      age: 0, phase: random() * Math.PI * 2, baseX: x, flash: 0, score: def.score,
    };
    state.enemies.push(enemy);
    if (isBoss(enemy)) {
      state.boss = enemy;
      state.banner = `${BOSS.name} — ${BOSS.label}`;
      state.bannerTimer = 2.0;
    }
  }

  function dropPowerup(x, y) {
    if (random() > 0.30 || state.powerups.length >= POOL.powerups) return;
    const kind = randomPick(random, ['spread', 'rapid', 'shield', 'bomb', 'gem', 'gem']);
    state.powerups.push({ x, y, kind, vy: 90, age: 0 });
  }

  function awardKill(enemy) {
    const mult = state.combo;
    const points = enemy.score * mult;
    state.score += points;
    state.kills += 1;
    state.comboKills += 1;
    state.combo = Math.min(COMBO.max, state.combo + 1);
    state.comboTimer = COMBO.window;
    addFloat(enemy.x, enemy.y, `+${points}`, '#ffd54f');
    spawnParticles(enemy.x, enemy.y, ENEMIES[enemy.name].colour, enemy.name === 'bulwark' || enemy.name === 'elite' ? 40 : 20, 300);
    if (isBoss(enemy)) {
      state.bossesDown += 1;
      state.boss = null;
      state.banner = `${BOSS.name} DOWN  +${points}`;
      state.bannerTimer = 2.2;
      addFloat(enemy.x, enemy.y - 40, 'FLAGSHIP DOWN', '#ffd54f');
    }
    dropPowerup(enemy.x, enemy.y);
    audio.explosion(enemy.name === 'bulwark' || enemy.name === 'elite');
  }

  function damagePlayer() {
    const player = state.player;
    if (player.invuln > 0) return 0;
    if (player.shield) {
      player.shield = false;
      player.invuln = 1.0;
      addFloat(player.x, player.y - 30, 'SHIELD DOWN', '#40c4ff');
      audio.hit();
      return EVENT_HIT;
    }
    state.lives -= 1;
    state.combo = 1;
    state.comboTimer = 0;
    player.invuln = PLAYER.invulnerable;
    player.spreadUntil = 0;
    player.rapidUntil = 0;
    state.shake = 14;
    state.flash = 0.5;
    spawnParticles(player.x, player.y, '#00e5ff', 30, 320);
    // Mercy: clear enemy bullets so the next hit is the player's own fault.
    state.bullets = state.bullets.filter((b) => b.friendly);
    audio.hit();
    if (state.lives <= 0) return EVENT_HIT | EVENT_OVER;
    return EVENT_HIT;
  }

  function firePlayer() {
    const player = state.player;
    const spread = state.time < player.spreadUntil;
    const angles = fireAngles(state.combo, spread);
    const overdrive = overdriveActive(state.combo);
    for (const angle of angles) {
      if (state.bullets.length >= POOL.bullets) return;
      state.bullets.push({
        x: player.x, y: player.y - 22, vx: Math.sin(angle) * BULLET.playerSpeed,
        vy: -Math.cos(angle) * BULLET.playerSpeed, friendly: true, radius: BULLET.radius, grazed: true, overdrive,
      });
    }
    audio.shoot();
  }

  function useBomb() {
    const player = state.player;
    if (player.bombs <= 0) return 0;
    player.bombs -= 1;
    state.flash = 0.8;
    state.shake = 18;
    state.bullets = state.bullets.filter((b) => b.friendly);
    for (const enemy of state.enemies) {
      spawnParticles(enemy.x, enemy.y, ENEMIES[enemy.name].colour, 10, 240);
      state.score += Math.floor((enemy.score * state.combo) / 2);
    }
    state.enemies = [];
    audio.bomb();
    return EVENT_BOMB;
  }

  function startWave() {
    state.wave += 1;
    state.spawnQueue = buildWaveList(state.wave, random);
    state.waveState = 'intro';
    state.waveTimer = 1.6;
    state.banner = `WAVE ${state.wave}`;
    state.bannerTimer = 1.6;
  }

  function updatePlayer(dt, control) {
    const player = state.player;
    const speed = PLAYER.speed;
    let dx = control.dx;
    let dy = control.dy;
    if (dx === 0 && dy === 0 && control.pointer) {
      const px = control.pointer.x;
      const py = control.pointer.y;
      const ox = px - player.x;
      const oy = py - player.y;
      const dist = Math.hypot(ox, oy);
      if (dist > 6) {
        dx = ox / dist;
        dy = oy / dist;
      }
    }
    const len = Math.hypot(dx, dy) || 1;
    player.x = Math.min(FIELD.width - 24, Math.max(24, player.x + (dx / len) * speed * dt * (dx !== 0 || dy !== 0 ? 1 : 0)));
    player.y = Math.min(FIELD.height - 24, Math.max(FIELD.height * 0.45, player.y + (dy / len) * speed * dt * (dx !== 0 || dy !== 0 ? 1 : 0)));
    if (player.invuln > 0) player.invuln -= dt;
    // Engine trail.
    if (random() < 0.6) {
      state.particles.push({ x: player.x + (random() - 0.5) * 8, y: player.y + 20, vx: (random() - 0.5) * 30, vy: 120 + random() * 60, life: 0.3, max: 0.3, size: 2, colour: '#00e5ff' });
    }
    // Auto-fire.
    player.fireTimer -= dt;
    const interval = (state.time < player.rapidUntil ? PLAYER.fireInterval * 0.55 : PLAYER.fireInterval) * fireIntervalScale(state.combo);
    if (player.fireTimer <= 0) {
      firePlayer();
      player.fireTimer = interval;
    }
  }

  function updateEnemies(dt) {
    const player = state.player;
    for (const enemy of state.enemies) {
      enemy.age += dt;
      enemy.flash = Math.max(0, enemy.flash - dt * 6);
      const def = ENEMIES[enemy.name];
      if (enemy.name === 'drifter') {
        enemy.y += enemy.speed * dt;
        enemy.x = enemy.baseX + Math.sin(enemy.age * 1.8 + enemy.phase) * 70;
      } else if (enemy.name === 'dart') {
        if (enemy.age < 0.8) enemy.y += enemy.speed * 0.6 * dt;
        else {
          enemy.y += enemy.speed * 1.5 * dt;
          enemy.x += Math.sign(player.x - enemy.x) * 60 * dt;
        }
      } else if (enemy.name === 'weaver') {
        enemy.y += enemy.speed * dt;
        enemy.x = enemy.baseX + Math.sin(enemy.age * 3.2 + enemy.phase) * 130;
        enemy.fireTimer -= dt;
        if (enemy.fireTimer <= 0 && enemy.y > 0 && enemy.y < FIELD.height * 0.6) {
          enemy.fireTimer = def.fire;
          const dx = player.x - enemy.x;
          const dy = player.y - enemy.y;
          const len = Math.hypot(dx, dy) || 1;
          state.bullets.push({ x: enemy.x, y: enemy.y + 14, vx: (dx / len) * BULLET.enemySpeed, vy: (dy / len) * BULLET.enemySpeed, friendly: false, radius: BULLET.radius + 1, grazed: false });
          audio.enemyShoot();
        }
      } else if (enemy.name === 'bulwark' || enemy.name === 'elite') {
        if (enemy.y < 130) enemy.y += enemy.speed * dt;
        else {
          enemy.x = enemy.baseX + Math.sin(enemy.age * 0.9 + enemy.phase) * 180;
          // No stalemate: after 8 s hovering, the armoured ship slowly
          // descends, so a wave always ends — even if the player never
          // lines up under it — and the next wave (and the boss) arrives.
          if (enemy.age > 8) enemy.y += 25 * dt;
        }
        enemy.fireTimer -= dt;
        if (enemy.fireTimer <= 0 && enemy.y > 0) {
          enemy.fireTimer = def.fire;
          const shots = enemy.name === 'elite' ? 7 : 3;
          for (let i = 0; i < shots; i += 1) {
            const spread = (i - (shots - 1) / 2) * 0.35;
            state.bullets.push({ x: enemy.x, y: enemy.y + enemy.radius, vx: Math.sin(spread) * BULLET.enemySpeed, vy: Math.cos(spread) * BULLET.enemySpeed, friendly: false, radius: BULLET.radius + 1, grazed: false });
          }
          audio.enemyShoot();
        }
      }
      if (enemy.y > FIELD.height + 70) enemy.dead = true;
    }
    state.enemies = state.enemies.filter((e) => !e.dead);
  }

  function updateBullets(dt) {
    const player = state.player;
    for (const bullet of state.bullets) {
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      if (bullet.y < -20 || bullet.y > FIELD.height + 20 || bullet.x < -20 || bullet.x > FIELD.width + 20) bullet.dead = true;
    }
    // Player bullets vs enemies.
    for (const bullet of state.bullets) {
      if (!bullet.friendly || bullet.dead) continue;
      for (const enemy of state.enemies) {
        if (enemy.dead) continue;
        const dx = bullet.x - enemy.x;
        const dy = bullet.y - enemy.y;
        const r = bullet.radius + enemy.radius;
        if (dx * dx + dy * dy < r * r) {
          bullet.dead = true;
          enemy.hp -= 1;
          enemy.flash = 1;
          spawnParticles(bullet.x, bullet.y, '#ffffff', 3, 140);
          if (enemy.hp <= 0) {
            enemy.dead = true;
            awardKill(enemy);
          }
          break;
        }
      }
    }
    // Enemy bullets vs player, with a graze bonus for close calls.
    for (const bullet of state.bullets) {
      if (bullet.friendly || bullet.dead) continue;
      const dx = bullet.x - player.x;
      const dy = bullet.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < bullet.radius + PLAYER.radius) {
        bullet.dead = true;
        state.pendingHit = true;
      } else if (!bullet.grazed && dist < PLAYER.radius + 34) {
        bullet.grazed = true;
        state.grazes += 1;
        state.score += 25;
        addFloat(bullet.x, bullet.y, 'GRAZE +25', '#69f0ae');
      }
    }
    state.enemies = state.enemies.filter((e) => !e.dead);
    state.bullets = state.bullets.filter((b) => !b.dead);
  }

  function updatePowerups(dt) {
    const player = state.player;
    for (const powerup of state.powerups) {
      powerup.age += dt;
      powerup.y += powerup.vy * dt;
      powerup.x += Math.sin(powerup.age * 3) * 20 * dt;
      if (powerup.y > FIELD.height + 30) powerup.dead = true;
      const dx = powerup.x - player.x;
      const dy = powerup.y - player.y;
      if (dx * dx + dy * dy < (PLAYER.radius + 16) * (PLAYER.radius + 16)) {
        powerup.dead = true;
        if (powerup.kind === 'spread') player.spreadUntil = state.time + POWERUPS.spread.seconds;
        else if (powerup.kind === 'rapid') player.rapidUntil = state.time + POWERUPS.rapid.seconds;
        else if (powerup.kind === 'shield') player.shield = true;
        else if (powerup.kind === 'bomb') player.bombs = Math.min(PLAYER.maxBombs, player.bombs + 1);
        else if (powerup.kind === 'gem') state.score += 500 * state.combo;
        addFloat(player.x, player.y - 34, POWERUPS[powerup.kind].label, POWERUPS[powerup.kind].colour);
        audio.powerup();
        state.pendingPowerup = true;
      }
    }
    state.powerups = state.powerups.filter((p) => !p.dead);
  }

  function updateParticles(dt) {
    for (const particle of state.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= 0.98;
      particle.vy *= 0.98;
      particle.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const float of state.floats) {
      float.y -= 40 * dt;
      float.life -= dt;
    }
    state.floats = state.floats.filter((f) => f.life > 0);
    for (const star of state.stars) {
      star.y += star.speed * dt;
      star.twinkle += dt * 3;
      if (star.y > FIELD.height) {
        star.y = -2;
        star.x = random() * FIELD.width;
      }
    }
    state.shake = Math.max(0, state.shake - dt * 40);
    state.flash = Math.max(0, state.flash - dt * 1.6);
    if (state.bannerTimer > 0) state.bannerTimer -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 1;
        state.comboKills = 0;
      }
    }
  }

  return {
    state,
    /** Reset for a new game; `attract` runs the title-screen demo. */
    reset(attract) {
      state.player.x = FIELD.width / 2;
      state.player.y = FIELD.height - 90;
      state.player.invuln = 0;
      state.player.spreadUntil = 0;
      state.player.rapidUntil = 0;
      state.player.shield = false;
      state.player.bombs = PLAYER.maxBombs;
      state.player.fireTimer = 0;
      state.enemies = [];
      state.bullets = [];
      state.particles = [];
      state.powerups = [];
      state.floats = [];
      state.score = 0;
      state.combo = 1;
      state.comboTimer = 0;
      state.comboKills = 0;
      state.lives = LIVES;
      state.wave = 0;
      state.kills = 0;
      state.grazes = 0;
      state.boss = null;
      state.bossesDown = 0;
      state.time = 0;
      state.shake = 0;
      state.flash = 0;
      state.banner = '';
      state.bannerTimer = 0;
      if (attract) {
        state.wave = 3;
        state.spawnQueue = buildWaveList(3, random);
        state.waveState = 'spawn';
      } else {
        startWave();
      }
    },
    /**
     * Advance the world one fixed step. `control` is {dx, dy, pointer, bomb}.
     * Returns an EVENT_* bitmask for sounds and announcements.
     */
    step(dt, control) {
      state.time += dt;
      let events = 0;
      state.pendingHit = false;
      state.pendingPowerup = false;
      if (control.bomb) events |= useBomb();
      updatePlayer(dt, control);
      if (state.waveState === 'intro') {
        state.waveTimer -= dt;
        if (state.waveTimer <= 0) state.waveState = 'spawn';
      } else if (state.waveState === 'spawn') {
        state.spawnTimer -= dt;
        if (state.spawnQueue.length > 0 && state.spawnTimer <= 0) {
          spawnEnemy(state.spawnQueue.shift());
          state.spawnTimer = WAVE.spawnInterval * (0.7 + random() * 0.6);
        } else if (state.spawnQueue.length === 0 && state.enemies.length === 0) {
          state.waveState = 'clear';
          state.waveTimer = 1.6;
          const bonus = WAVE.clearBonus * state.wave;
          state.score += bonus;
          addFloat(FIELD.width / 2, FIELD.height / 2 - 40, `WAVE ${state.wave} CLEAR +${bonus}`, '#69f0ae');
          audio.waveClear();
          events |= EVENT_WAVE;
        }
      } else if (state.waveState === 'clear') {
        state.waveTimer -= dt;
        if (state.waveTimer <= 0) startWave();
      }
      updateEnemies(dt);
      updateBullets(dt);
      updatePowerups(dt);
      updateParticles(dt);
      if (state.pendingHit) events |= damagePlayer();
      if (state.pendingPowerup) events |= EVENT_POWERUP;
      if (events & EVENT_OVER) return events;
      return events;
    },
  };
}
