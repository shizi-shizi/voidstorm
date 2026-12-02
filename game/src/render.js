// VOIDSTORM's renderer: everything the player sees, drawn on one canvas.
// The HUD is drawn here, in the canvas, so every screenshot carries it:
// score big at the top centre, lives as ship icons in the top-left corner,
// wave number top-right, bombs and combo beside the score. The title screen
// and the game-over screen are full-screen scenes, not DOM overlays.
import { ENEMIES, FIELD, FONT, PALETTE } from './config.js';
import { bossHealthFraction, bossName, overdriveActive } from './overdrive.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawShip(ctx, x, y, colour, scale, invuln) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (invuln > 0 && invuln < 5 && Math.floor(invuln * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.shadowColor = colour;
  ctx.shadowBlur = 16;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(13, 12);
  ctx.lineTo(5, 7);
  ctx.lineTo(0, 12);
  ctx.lineTo(-5, 7);
  ctx.lineTo(-13, 12);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -4, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx, enemy) {
  const def = ENEMIES[enemy.name];
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  if (enemy.flash > 0) ctx.globalAlpha = 0.6 + enemy.flash * 0.4;
  ctx.shadowColor = def.colour;
  ctx.shadowBlur = 14;
  ctx.fillStyle = def.colour;
  ctx.strokeStyle = def.colour;
  ctx.lineWidth = 2;
  if (enemy.name === 'drifter') {
    ctx.beginPath();
    ctx.moveTo(0, enemy.radius);
    ctx.lineTo(enemy.radius, -enemy.radius * 0.6);
    ctx.lineTo(0, -enemy.radius * 0.2);
    ctx.lineTo(-enemy.radius, -enemy.radius * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.name === 'dart') {
    ctx.beginPath();
    ctx.moveTo(0, enemy.radius + 4);
    ctx.lineTo(enemy.radius, -enemy.radius);
    ctx.lineTo(0, -enemy.radius * 0.4);
    ctx.lineTo(-enemy.radius, -enemy.radius);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.name === 'weaver') {
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + enemy.age;
      const px = Math.cos(a) * enemy.radius;
      const py = Math.sin(a) * enemy.radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Bulwark and elite: armoured hexagon with a core that shows its health.
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * enemy.radius;
      const py = Math.sin(a) * enemy.radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(4, enemy.radius * 0.32 * (enemy.hp / enemy.maxHp)), 0, Math.PI * 2);
    ctx.fill();
    if (enemy.name === 'elite') {
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius + 6, enemy.age * 2, enemy.age * 2 + Math.PI * 1.5);
      ctx.stroke();
      // Crown spikes: the flagship reads as a boss at a glance.
      ctx.fillStyle = '#ffd54f';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 16 - 7, -enemy.radius + 4);
        ctx.lineTo(i * 16, -enemy.radius - 14);
        ctx.lineTo(i * 16 + 7, -enemy.radius + 4);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function drawBackground(state, time) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Nebula blobs: two soft radial gradients, fixed in place.
    const nebula = (x, y, r, colour) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colour);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    nebula(260, 150, 320, 'rgba(90, 20, 140, 0.5)');
    nebula(1050, 520, 360, 'rgba(10, 60, 120, 0.5)');
    nebula(900, 120, 220, 'rgba(255, 46, 136, 0.2)');
    nebula(640, 620, 260, 'rgba(255, 159, 28, 0.1)');
    // A ringed planet, top-right: the game's signature landmark.
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = '#3a2560';
    ctx.beginPath();
    ctx.arc(1080, 130, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(1080, 130, 82, 18, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Parallax starfield.
    for (const star of state.stars) {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#dfe9ff';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(state, best) {
    const player = state.player;
    // Top bar panel.
    ctx.fillStyle = 'rgba(8, 6, 24, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.accent;
    ctx.fillRect(0, 64, FIELD.width, 2);
    // Lives: ship icons in the top-left corner.
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('LIVES', 20, 20);
    for (let i = 0; i < state.lives; i += 1) drawShip(ctx, 92 + i * 26, 22, '#00e5ff', 0.62, 0);
    // Shield + bombs under the lives.
    ctx.font = `600 13px ${FONT}`;
    ctx.fillStyle = player.shield ? '#40c4ff' : PALETTE.muted;
    ctx.fillText(player.shield ? '◈ SHIELD' : '○ SHIELD', 20, 46);
    ctx.fillStyle = '#ff8a65';
    ctx.fillText(`◆ BOMBS ${player.bombs}`, 120, 46);
    // Score: big, top centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText(String(state.score).padStart(6, '0'), FIELD.width / 2, 28);
    ctx.font = `600 13px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`BEST ${Math.max(best, state.score)}`, FIELD.width / 2, 54);
    if (state.combo > 1) {
      // Combo pill: gold when hot, and OVERDRIVE when maxed.
      const overdrive = overdriveActive(state.combo);
      const label = overdrive ? `COMBO x${state.combo} ★ OVERDRIVE` : `COMBO x${state.combo}`;
      ctx.font = `800 19px ${FONT}`;
      const w = ctx.measureText(label).width + 24;
      const px = FIELD.width / 2 + 170;
      ctx.fillStyle = overdrive ? '#ffd54f' : 'rgba(255, 213, 79, 0.22)';
      roundRect(ctx, px, 12, w, 30, 15);
      ctx.fill();
      ctx.fillStyle = overdrive ? '#0a081c' : '#ffd54f';
      ctx.textAlign = 'center';
      ctx.fillText(label, px + w / 2, 28);
      ctx.textAlign = 'center';
    }
    // Boss health bar: the flagship fight is visible in the HUD, not just
    // in the swarm.
    if (state.boss) {
      const bw = 420;
      const bx = FIELD.width / 2 - bw / 2;
      const by = 84;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd54f';
      ctx.font = `800 14px ${FONT}`;
      ctx.fillText(bossName(), FIELD.width / 2, by - 4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      roundRect(ctx, bx, by, bw, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#ff5252';
      roundRect(ctx, bx, by, bw * bossHealthFraction(state.boss), 12, 6);
      ctx.fill();
    }
    // Wave: top-right corner.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText(`WAVE ${Math.max(1, state.wave)}`, FIELD.width - 20, 26);
    ctx.font = `600 13px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    const active = state.player.spreadUntil > state.time ? 'SPREAD' : state.player.rapidUntil > state.time ? 'RAPID' : '—';
    ctx.fillText(`POWER ${active}`, FIELD.width - 20, 50);
    ctx.textAlign = 'left';
  }

  function drawEntities(state, showFloats = true, showPowerups = true) {
    // Power-ups (not on game-over: one can land on the FINAL SCORE line).
    for (const powerup of showPowerups ? state.powerups : []) {
      const def = { spread: '#4fc3f7', rapid: '#69f0ae', shield: '#40c4ff', bomb: '#ff8a65', gem: '#ffd54f' }[powerup.kind];
      ctx.save();
      ctx.translate(powerup.x, powerup.y);
      ctx.shadowColor = def;
      ctx.shadowBlur = 12;
      ctx.fillStyle = def;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0a081c';
      ctx.font = `800 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(powerup.kind === 'gem' ? '★' : powerup.kind[0].toUpperCase(), 0, 1);
      ctx.restore();
    }
    for (const enemy of state.enemies) drawEnemy(ctx, enemy);
    // Bullets: bright streaks along their travel, so fire reads at a glance.
    for (const bullet of state.bullets) {
      const len = Math.hypot(bullet.vx, bullet.vy) || 1;
      const tx = bullet.x - (bullet.vx / len) * (bullet.overdrive ? 22 : 14);
      const ty = bullet.y - (bullet.vy / len) * (bullet.overdrive ? 22 : 14);
      ctx.save();
      ctx.strokeStyle = bullet.overdrive ? '#ffd54f' : bullet.friendly ? '#aef7ff' : '#ff8a80';
      ctx.shadowColor = bullet.overdrive ? '#ffd54f' : bullet.friendly ? '#00e5ff' : '#ff5252';
      ctx.shadowBlur = 12;
      ctx.lineWidth = bullet.overdrive ? 5 : 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(bullet.x, bullet.y);
      ctx.stroke();
      ctx.restore();
    }
    // Player ship.
    drawShip(ctx, state.player.x, state.player.y, '#00e5ff', 1, state.player.invuln);
    if (state.player.shield) {
      ctx.save();
      ctx.strokeStyle = 'rgba(64, 196, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(state.player.x, state.player.y, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Particles.
    for (const particle of state.particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.max);
      ctx.fillStyle = particle.colour;
      ctx.fillRect(particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size);
    }
    ctx.globalAlpha = 1;
    // Floating score text (not on title / game-over: it would bleed
    // through the panel and overlap the big words).
    if (showFloats) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const float of state.floats) {
        ctx.globalAlpha = Math.max(0, float.life);
        ctx.fillStyle = float.colour;
        ctx.font = `800 20px ${FONT}`;
        ctx.fillText(float.text, float.x, float.y);
      }
      ctx.globalAlpha = 1;
    }
    // Wave banner.
    if (state.bannerTimer > 0) {
      ctx.globalAlpha = Math.min(1, state.bannerTimer);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `800 54px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(state.banner, FIELD.width / 2, FIELD.height / 2 - 60);
      ctx.globalAlpha = 1;
    }
  }

  function drawTitle(state, best) {
    drawBackground(state, 0);
    drawEntities(state, false);
    ctx.fillStyle = 'rgba(7, 5, 18, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Panel behind the title block: no enemy or floating label bleeds
    // through the words on the cover.
    ctx.fillStyle = 'rgba(10, 8, 28, 0.72)';
    roundRect(ctx, FIELD.width / 2 - 480, 120, 960, 470, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.lineWidth = 2;
    roundRect(ctx, FIELD.width / 2 - 480, 120, 960, 470, 18);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ff2e88';
    ctx.shadowBlur = 34;
    ctx.fillStyle = '#ff2e88';
    ctx.font = `900 96px ${FONT}`;
    ctx.fillText('VOIDSTORM', FIELD.width / 2, 190);
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#00e5ff';
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText('— NEON ARCADE DEFENDER —', FIELD.width / 2, 252);
    ctx.shadowBlur = 0;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 20px ${FONT}`;
    ctx.fillText('Blast the swarm. Chain kills to OVERDRIVE x8. Sink the VOID REAPER flagship.', FIELD.width / 2, 320);
    ctx.fillStyle = '#ffd54f';
    ctx.font = `800 24px ${FONT}`;
    ctx.fillText('▶  PRESS SPACE OR CLICK TO START', FIELD.width / 2, 400);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 17px ${FONT}`;
    ctx.fillText('MOVE  WASD / ARROWS / MOUSE      BOMB  SPACE-CLICK / B      PAUSE  P      MUTE  M', FIELD.width / 2, 462);
    ctx.fillText('Auto-fire is always on — steer into the fight, dodge the red bullets, graze them for +25.', FIELD.width / 2, 494);
    if (best > 0) {
      ctx.fillStyle = '#ffd54f';
      ctx.font = `700 19px ${FONT}`;
      ctx.fillText(`BEST SCORE  ${best}`, FIELD.width / 2, 548);
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 14px ${FONT}`;
    ctx.fillText('An original game — no borrowed art, music or names.', FIELD.width / 2, 610);
  }

  function drawOver(state, best) {
    drawBackground(state, 0);
    drawEntities(state, false, false);
    ctx.fillStyle = 'rgba(7, 5, 18, 0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const isBest = state.score >= best && state.score > 0;
    ctx.shadowColor = '#ff2e88';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#ff5d8f';
    ctx.font = `900 72px ${FONT}`;
    ctx.fillText('GAME OVER', FIELD.width / 2, 170);
    ctx.shadowBlur = 0;
    if (isBest) {
      ctx.fillStyle = '#ffd54f';
      ctx.font = `800 26px ${FONT}`;
      ctx.fillText('★ NEW BEST SCORE ★', FIELD.width / 2, 232);
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 18px ${FONT}`;
    ctx.fillText('FINAL SCORE', FIELD.width / 2, 292);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 84px ${FONT}`;
    ctx.fillText(String(state.score), FIELD.width / 2, 360);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 20px ${FONT}`;
    ctx.fillText(`WAVE REACHED  ${Math.max(1, state.wave)}      KILLS  ${state.kills}      GRAZES  ${state.grazes}      BEST  ${best}`, FIELD.width / 2, 440);
    if (state.bossesDown > 0) {
      ctx.fillStyle = '#ffd54f';
      ctx.font = `800 20px ${FONT}`;
      ctx.fillText(`FLAGSHIPS SUNK  ${state.bossesDown}`, FIELD.width / 2, 478);
    }
    ctx.fillStyle = '#ffd54f';
    ctx.font = `800 22px ${FONT}`;
    ctx.fillText('▶  PRESS SPACE OR CLICK TO FLY AGAIN', FIELD.width / 2, 510);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(7, 5, 18, 0.66)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 64px ${FONT}`;
    ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 20px ${FONT}`;
    ctx.fillText('Press P or Space to resume', FIELD.width / 2, FIELD.height / 2 + 40);
  }

  return {
    /** Paint one frame for the given screen. `best` is the saved best score. */
    draw(state, screen, best) {
      ctx.save();
      // Screen shake: translate the whole scene by a decaying random offset.
      if (state.shake > 0.5) {
        const s = state.shake;
        ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
      }
      if (screen === SCREEN_TITLE) drawTitle(state, best);
      else if (screen === SCREEN_OVER) drawOver(state, best);
      else {
        drawBackground(state, 0);
        drawEntities(state);
        drawHud(state, best);
        if (screen === SCREEN_PAUSED) drawPaused();
      }
      // Damage flash.
      if (state.flash > 0) {
        ctx.fillStyle = `rgba(255, 60, 80, ${state.flash * 0.35})`;
        ctx.fillRect(-20, -20, FIELD.width + 40, FIELD.height + 40);
      }
      ctx.restore();
    },
  };
}
