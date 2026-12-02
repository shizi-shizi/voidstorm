// VOIDSTORM's simulation: the player ship, waves of enemies, bullets,
// power-ups, particles and scoring. No DOM or drawing; sound is an injected
// interface so the same simulation runs in the browser and headless tests.
// Every random choice comes from the injected random function, so a seeded
// world replays the same way.
import { BULLET, COMBO, ENEMIES, FIELD, LIVES, PLAYER, POOL, POWERUPS, WAVE } from './config.js';
import { fireAngles, fireIntervalScale, overdriveActive } from './overdrive.js';
import { randomPick } from './random.js';
import { createBoss as createRift, stepBoss as stepRift, hitBoss as hitRift, bossTargets as riftTargets } from './bosses.js';
import { STORM, chargeStorm, stepStorm } from './storm.js';
import { bombCapacity, chooseRefit, emptyBuild, refitAngles } from './refit.js';
import { fractureSplitter, stepSplitter } from './splitter.js';
import { bankBombClear, bankWaveClear } from './rewards.js';
import { hullFor, HULLS } from './hulls.js';
import { applyPickup, DROP_KINDS, stasisActive } from './pickups.js';
import { MODES, modeFor } from './modes.js';
import { sectorFor } from './sectors.js';
import { stepMines, hitMine } from './mines.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_WAVE = 4;
export const EVENT_POWERUP = 8;
export const EVENT_BOMB = 16;
export const EVENT_KILL = 32;

const KIND = { drifter: 0, dart: 1, weaver: 2, bulwark: 3, splitter: 4, seeker: 5 };

/** Build one wave's spawn list from its number: more ships, harder mix. */
export function buildWaveList(wave, random) {
  const count = WAVE.baseCount + WAVE.perWave * wave;
  const list = [];
  for (let i = 0; i < count; i += 1) {
    const roll = random();
    let kind = 'drifter';
    if (wave >= 2 && i % 7 === 3) kind = 'splitter';
    else if (wave >= 2 && roll < 0.28) kind = 'dart';
    else if (wave >= 3 && roll < 0.52) kind = 'weaver';
    else if (wave >= 4 && roll < 0.66) kind = 'bulwark';
    list.push(kind);
  }
  // The giant engine is a separate encounter, every third wave.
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
    mode:'endless', selectedMode:'endless', timeLeft:0, timeExpired:false,
    hull: HULLS[0].id, selectedHull: 0, stasisTaken: 0, fluxTaken: 0,
    player: { x: FIELD.width / 2, y: FIELD.height - 90, invuln: 0, spreadUntil: 0, rapidUntil: 0, stasisUntil: 0, fluxUntil: 0, shield: false, shieldCells: 0, bombs: PLAYER.maxBombs, fireTimer: 0 },
    mines:[], mineClock:1.5, minesLaid:0, minesDefused:0,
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
    rift: null, storm: 0, stormTime: 0, storms: 0, returned: 0, reactorsDown: 0,
    hitReason: '', damageTimer: 0, rings: [], beamTick: 0, waveAge: 0, formation: 0,
    bossesDown: 0, citadelsDown: 0, wardensDown: 0, upgrades: emptyBuild(), refit: null, refitsTaken: 0, lastRefit: null,
    pendingFragments: [], splits: 0, seekersDown: 0,
    reward: null, wavesCleared: 0, clearBonusTotal: 0, bombClears: 0, waveLifeLost: 0, waveStart: { lives: 3, grazes: 0 },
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
    if(modeFor(state).multiplier>1){
      text=text.replace(/\+(\d+)/g,(_,n)=>`+${Number(n)*modeFor(state).multiplier}`);
    }
    if (state.floats.length < 12) state.floats.push({ x, y, text, colour, life: 0.8 });
  }

  function spawnEnemy(kindName) {
    if (state.enemies.length >= POOL.enemies) return;
    const def = ENEMIES[kindName];
    // Alternating five-ship wings make readable lanes rather than random rain.
    const lane = state.formation++ % 10;
    const x = 110 + lane * 116 + (random() - 0.5) * 44;
    const enemy = {
      kind: KIND[kindName], name: kindName, x, y: -50, hp: def.hp, maxHp: def.hp,
      radius: def.radius, speed: def.speed * (0.9 + random() * 0.2), fireTimer: 1 + random() * 1.5,
      age: 0, phase: random() * Math.PI * 2, baseX: x, flash: 0, score: def.score,
    };
    state.enemies.push(enemy);

  }

  function dropPowerup(x, y) {
    if (random() > 0.30 || state.powerups.length >= POOL.powerups) return;
    const kind = randomPick(random, DROP_KINDS);
    state.powerups.push({ x, y, kind, vy: 90, age: 0 });
  }

  function awardKill(enemy) {
    const mult = state.combo;
    const points = enemy.score * mult;
    state.score += points;
    state.kills += 1;
    if (enemy.name === 'splitter') {
      state.pendingFragments.push(...fractureSplitter(enemy, state.player));
      state.splits++;
      addFloat(enemy.x, enemy.y - 30, 'SPLIT → 2 SEEKERS', '#bcf573');
    }
    if (enemy.name === 'seeker') state.seekersDown++;
    state.comboKills += 1;
    chargeStorm(state, STORM.kill);
    state.rings.push({ x: enemy.x, y: enemy.y, r: 8, life: 0.45, colour: ENEMIES[enemy.name].colour });
    state.combo = Math.min(COMBO.max, state.combo + 1);
    state.comboTimer = COMBO.window;
    addFloat(enemy.x, enemy.y, `+${points}`, '#ffd54f');
    spawnParticles(enemy.x, enemy.y, ENEMIES[enemy.name].colour, enemy.name === 'bulwark' ? 40 : 20, 300);

    dropPowerup(enemy.x, enemy.y);
    audio.explosion(enemy.name === 'bulwark');
  }

  function damagePlayer() {
    const player = state.player;
    if (player.invuln > 0) return 0;
    if (player.shield || player.shieldCells > 0) {
      if (player.shield) player.shield = false;
      else player.shieldCells--;
      player.invuln = 1.0;
      addFloat(player.x, player.y - 30, 'SHIELD DOWN', '#40c4ff');
      audio.hit();
      return EVENT_HIT;
    }
    state.lives -= 1;
    state.waveLifeLost++;
    state.damageTimer = 2;
    state.hitReason = state.pendingReason || 'HOSTILE FIRE';
    state.storm = Math.max(0, state.storm - 20);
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
    const angles = refitAngles(fireAngles(state.combo, spread), state.upgrades.fan);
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
    const mines=state.mines.length;
    const hulls = state.enemies.length, shots = state.bullets.filter(b => !b.friendly && !b.dead).length;
    let salvage = 0;
    state.flash = 0.8;
    state.shake = 18;
    state.bullets = state.bullets.filter((b) => b.friendly);
    for (const enemy of state.enemies) {
      spawnParticles(enemy.x, enemy.y, ENEMIES[enemy.name].colour, 10, 240);
      const points = Math.floor((enemy.score * state.combo) / 2);
      state.score += points; salvage += points;
    }
    for(const m of state.mines){spawnParticles(m.x,m.y,'#ffd58c',12,200);state.minesDefused++;state.score+=150*state.combo;salvage+=150*state.combo;}
    state.mines=[];
    state.enemies = [];
    if (hulls || shots || mines) bankBombClear(state, hulls, shots, salvage, mines);
    if (state.rift) {
      // Bombs buy space and crack armour; a full boss still needs flying.
      for (const t of riftTargets(state.rift)) hitRift(state, t.x, t.y, 1, 16, spawnParticles, () => audio.explosion(true));
    }
    state.rings.push({ x: player.x, y: player.y, r: 30, life: 1, colour: '#77ffe5' });
    state.player.invuln = Math.max(state.player.invuln, 0.8);
    audio.bomb();
    return EVENT_BOMB;
  }

  function startWave() {
    state.wave += 1;
    state.mineClock=1.5;
    state.waveAge = 0;
    state.waveStart = { lives: state.lives, grazes: state.grazes };
    state.waveLifeLost = 0;
    state.player.bombs = Math.min(bombCapacity(state), state.player.bombs + 1);
    state.player.shieldCells = state.upgrades.aegis + hullFor(state).shields;
    if (state.wave % 3 === 0) {
      state.rift = createRift(state.wave);
    }
    state.spawnQueue = buildWaveList(state.wave, random);
    state.waveState = 'intro';
    state.waveTimer = 1.6;
    state.banner = state.rift ? (state.rift.kind === 'warden' ? 'ORBITAL WARDEN · FOLLOW THE GOLD DRIVE' : state.rift.kind === 'citadel' ? 'HEX CITADEL · TRACK THE APERTURE' : 'RIFT REAPER · BREAK BOTH REACTORS') : `${sectorFor(state.wave).name} · WAVE ${state.wave}${state.wave>=7?' · DRIFT MINES':''}`;
    state.bannerTimer = 1.6;
  }

  function updatePlayer(dt, control) {
    const player = state.player;
    const speed = hullFor(state).speed;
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
    player.y = Math.min(FIELD.height - 86, Math.max(FIELD.height * 0.48, player.y + (dy / len) * speed * dt * (dx !== 0 || dy !== 0 ? 1 : 0)));
    if (player.invuln > 0) player.invuln -= dt;
    // Engine trail.
    if (random() < 0.6) {
      state.particles.push({ x: player.x + (random() - 0.5) * 8, y: player.y + 20, vx: (random() - 0.5) * 30, vy: 120 + random() * 60, life: 0.3, max: 0.3, size: 2, colour: '#00e5ff' });
    }
    // Auto-fire.
    player.fireTimer -= dt;
    const interval = (state.time < player.rapidUntil ? PLAYER.fireInterval * 0.55 : PLAYER.fireInterval) * fireIntervalScale(state.combo) * Math.pow(.88, state.upgrades.rapid) * hullFor(state).fireScale;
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
        enemy.fireTimer -= dt;
        if (state.wave >= 2 && enemy.y > 180 && enemy.y < 440 && enemy.fireTimer <= 0) {
          enemy.fireTimer = 2.8;
          state.bullets.push({x:enemy.x,y:enemy.y+20,vx:Math.sin(enemy.phase)*35,vy:195,friendly:false,radius:5,grazed:false});
        }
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
      } else if (enemy.name === 'splitter' || enemy.name === 'seeker') {
        stepSplitter(enemy, dt);
      } else if (enemy.name === 'bulwark') {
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
          const shots = 3;
          for (let i = 0; i < shots; i += 1) {
            const spread = (i - (shots - 1) / 2) * 0.35;
            state.bullets.push({ x: enemy.x, y: enemy.y + enemy.radius, vx: Math.sin(spread) * BULLET.enemySpeed, vy: Math.cos(spread) * BULLET.enemySpeed, friendly: false, radius: BULLET.radius + 1, grazed: false });
          }
          audio.enemyShoot();
        }
      }
      if (enemy.armed !== false && enemy.y > 110 && Math.hypot(enemy.x - player.x, enemy.y - player.y) < enemy.radius + PLAYER.radius - 6) {
        state.pendingHit = true; state.pendingReason = enemy.name === 'seeker' ? 'SEEKER COLLISION' : 'HULL COLLISION';
      }
      if (enemy.y > FIELD.height + 70 || enemy.x < -100 || enemy.x > FIELD.width + 100) enemy.dead = true;
    }
    state.enemies = state.enemies.filter((e) => !e.dead);
  }

  function updateBullets(dt) {
    const player = state.player;
    for (const bullet of state.bullets) {
      const shotDt = !bullet.friendly && stasisActive(state) ? dt * .35 : dt;
      bullet.x += bullet.vx * shotDt;
      bullet.y += bullet.vy * shotDt;
      if (bullet.y < -20 || bullet.y > FIELD.height + 20 || bullet.x < -20 || bullet.x > FIELD.width + 20) bullet.dead = true;
    }
    // A piercing beam ticks independently of auto-fire.
    state.beamTick -= dt;
    if (state.stormTime > 0 && state.beamTick <= 0) {
      state.beamTick = 0.08;
      for (const enemy of state.enemies) {
        if (enemy.y < player.y && Math.abs(enemy.x - player.x) < enemy.radius + STORM.beamWidth / 2) {
          enemy.hp -= 3; enemy.flash = 1;
          if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; awardKill(enemy); }
        }
      }
      for(const m of state.mines){if(!m.dead&&m.y<player.y&&Math.abs(m.x-player.x)<24+STORM.beamWidth/2)hitMine(state,m.x,m.y,0,3,spawnParticles);}
      for (const t of riftTargets(state.rift)) {
        if (Math.abs(t.x - player.x) < t.radius + STORM.beamWidth / 2) hitRift(state, t.x, t.y, 0, 3, spawnParticles, () => audio.explosion(true));
      }
    }
    // Player bullets vs enemies.
    for (const bullet of state.bullets) {
      if (!bullet.friendly || bullet.dead) continue;
      if(hitMine(state,bullet.x,bullet.y,bullet.radius,1,spawnParticles)){bullet.dead=true;continue;}
      if (hitRift(state, bullet.x, bullet.y, bullet.radius, 1, spawnParticles, () => audio.explosion(true))) {
        bullet.dead = true; continue;
      }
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
        state.pendingReason = 'HOSTILE FIRE';
      } else if (!bullet.grazed && dist < PLAYER.radius + 34) {
        bullet.grazed = true;
        state.grazes += 1;
        chargeStorm(state, STORM.graze);
        state.score += 25;
        addFloat(bullet.x, bullet.y, 'GRAZE +25', '#69f0ae');
      }
    }
    state.enemies = state.enemies.filter((e) => !e.dead);
    state.bullets = state.bullets.filter((b) => !b.dead);
    state.enemies.push(...state.pendingFragments.splice(0, Math.max(0, POOL.enemies - state.enemies.length)));
    state.pendingFragments = [];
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
        applyPickup(state, powerup.kind);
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
    state.damageTimer = Math.max(0, state.damageTimer - dt);
    for (const ring of state.rings) { ring.life -= dt; ring.r += 220 * dt; }
    state.rings = state.rings.filter((r) => r.life > 0);
    if (state.bannerTimer > 0) state.bannerTimer -= dt;
    if (state.reward) state.reward.timer = Math.max(0, state.reward.timer - dt);
    // Banking a wave is a safe reward interval, not a forced combo break.
    if (state.comboTimer > 0 && state.waveState !== 'clear') {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 1;
        state.comboKills = 0;
      }
    }
  }

  return {
    state,
    chooseUpgrade(index) {
      const chosen = chooseRefit(state, index);
      if (chosen) audio.powerup();
      return chosen;
    },
    /** Reset for a new game; `attract` runs the title-screen demo. */
    reset(attract, hull = state.hull, mode = state.selectedMode) {
      state.mode = !attract && MODES.some(m=>m.id===mode) ? mode : 'endless';
      state.timeLeft = modeFor(state).duration; state.timeExpired = false;
      state.hull = HULLS.some(h => h.id === hull) ? hull : HULLS[0].id;
      state.player.x = FIELD.width / 2;
      state.player.y = FIELD.height - 90;
      state.player.invuln = 0;
      state.player.spreadUntil = 0;
      state.player.rapidUntil = 0;
      state.player.stasisUntil = 0; state.player.fluxUntil = 0; state.stasisTaken = 0; state.fluxTaken = 0;
      state.player.shield = false;
      state.player.shieldCells = 0;
      state.player.bombs = PLAYER.maxBombs;
      state.player.fireTimer = 0;
      state.enemies = [];
      state.mines = []; state.mineClock = 1.5; state.minesLaid = 0; state.minesDefused = 0;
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
      state.rift = null; state.storm = 0; state.stormTime = 0; state.storms = 0; state.returned = 0; state.reactorsDown = 0;
      state.damageTimer = 0; state.hitReason = ''; state.rings = []; state.waveAge = 0; state.beamTick = 0; state.formation = 0; state.spawnTimer = 0;
      state.bossesDown = 0; state.citadelsDown = 0; state.wardensDown = 0;
      state.upgrades = emptyBuild(); state.refit = null; state.refitsTaken = 0; state.lastRefit = null;
      state.pendingFragments = []; state.splits = 0; state.seekersDown = 0;
      state.reward = null; state.wavesCleared = 0; state.clearBonusTotal = 0; state.bombClears = 0;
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
      if (state.refit || state.lives <= 0 || state.timeExpired) return 0;
      const scoreBefore=state.score, rewardBefore=state.reward;
      if(state.mode==='blitz'){
        state.timeLeft=Math.max(0,state.timeLeft-dt);
        if(state.timeLeft<=0){state.timeExpired=true;state.hitReason='BLITZ TIME COMPLETE';return EVENT_OVER;}
      }
      state.time += dt;
      state.waveAge += dt;
      let events = 0;
      state.pendingHit = false;
      state.pendingReason = '';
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
          state.spawnTimer = WAVE.spawnInterval * modeFor(state).spawnScale * (0.7 + random() * 0.6);
        } else if (state.spawnQueue.length === 0 && state.enemies.length === 0 && !state.rift) {
          state.waveState = 'clear';
          state.mines=[];
          state.waveTimer = state.mode==='blitz'?1.8:2.8;
          bankWaveClear(state);
          audio.waveClear();
          events |= EVENT_WAVE;
        }
      } else if (state.waveState === 'clear') {
        state.waveTimer -= dt;
        if (state.waveTimer <= 0) startWave();
      }
      stepRift(state, dt, (x,y,vx,vy,colour) => {
        if (state.bullets.length < POOL.bullets) state.bullets.push({x,y,vx,vy,colour,friendly:false,radius:5,grazed:false});
      }, spawnParticles, audio.powerup);
      stepMines(state,dt,random,(x,y,vx,vy,colour)=>{if(state.bullets.length<POOL.bullets)state.bullets.push({x,y,vx,vy,colour,friendly:false,radius:5,grazed:false});},spawnParticles);
      stepStorm(state, dt, spawnParticles, audio.riftBreak);
      // The engine keeps escort wings arriving; phase two stays a fight.
      if (state.rift && state.rift.y >= 220 && state.waveAge % 7 < dt && state.enemies.length < 8) {
        for (const kind of ['splitter','weaver','drifter','weaver']) spawnEnemy(kind);
      }
      updateEnemies(stasisActive(state) ? dt * .35 : dt);
      updateBullets(dt);
      updatePowerups(dt);
      updateParticles(dt);
      if (state.pendingHit) events |= damagePlayer();
      if (state.pendingPowerup) events |= EVENT_POWERUP;
      const multiplier=modeFor(state).multiplier;
      if(multiplier>1){
        state.score=scoreBefore+(state.score-scoreBefore)*multiplier;
        // Receipts report the amount actually banked in this ruleset.
        if(state.reward&&state.reward!==rewardBefore){
          const base=state.reward.points;
          state.reward.points*=multiplier;state.reward.title+=' · BLITZ ×2';
          state.reward.lines=state.reward.lines.map(line=>line.replace(/\+([\d,]+)/g,(_,n)=>`+${(Number(n.replaceAll(',',''))*multiplier).toLocaleString('en-US')}`));
          if(state.reward.kind==='wave')state.clearBonusTotal+=base*(multiplier-1);
        }
      }
      if (events & EVENT_OVER) { state.refit = null; return events; }
      return events;
    },
  };
}
