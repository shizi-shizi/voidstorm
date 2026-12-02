// The salvage bay is drawn by the game itself, with the live run's HUD above.
import { FONT } from './config.js';
import { REFITS, REFIT_CARDS } from './refit.js';

function label(ctx, str, x, y, size, colour = '#edfaff', weight = 800, align = 'center') {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = colour; ctx.fillText(str, x, y);
}
function box(ctx, x, y, w, h, fill, stroke, width = 1) {
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = width;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
}
export function drawRefitIcon(ctx, key, x, y, colour, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.strokeStyle = colour; ctx.fillStyle = '#0d2238'; ctx.lineWidth = 3;
  ctx.beginPath();
  if (key === 'fan') {
    for (let i = -2; i <= 2; i++) { ctx.moveTo(i * 8, 20); ctx.lineTo(i * 18, -22); }
  } else if (key === 'aegis' || key === 'repair') {
    ctx.moveTo(0, -32); ctx.lineTo(29, -21); ctx.lineTo(23, 11); ctx.lineTo(0, 32); ctx.lineTo(-23, 11); ctx.lineTo(-29, -21); ctx.closePath(); ctx.fill();
  } else if (key === 'coil') {
    ctx.arc(0, 0, 29, .4, 5.8); ctx.moveTo(0, -22); ctx.lineTo(-14, 2); ctx.lineTo(4, 2); ctx.lineTo(-2, 24); ctx.lineTo(18, -6); ctx.lineTo(0, -6);
  } else if (key === 'magazine') {
    ctx.rect(-26, -23, 52, 48); ctx.moveTo(-12, -12); ctx.lineTo(-12, 14); ctx.moveTo(12, -12); ctx.lineTo(12, 14);
  } else {
    for (let i = -1; i <= 1; i++) { ctx.moveTo(-24, i * 17 - 7); ctx.lineTo(0, i * 17 + 5); ctx.lineTo(24, i * 17 - 7); }
  }
  ctx.stroke();
  if (key === 'aegis' || key === 'repair') label(ctx, '+', 0, -2, 35, colour);
  ctx.restore();
}
export function drawRefit(ctx, s) {
  if (!s.refit) return;
  ctx.fillStyle = '#050d1be8'; ctx.fillRect(0, 86, 1280, 580);
  box(ctx, 78, 142, 1124, 474, '#0a1528f7', '#527589');
  label(ctx, `REAPER ${String(s.bossesDown).padStart(2, '0')} DESTROYED  /  SALVAGE BAY`, 640, 171, 16, '#a5ffcf');
  label(ctx, 'CHOOSE YOUR UPGRADE', 640, 216, 49, '#f0fbff', 950);
  label(ctx, '6 REFIT SYSTEMS · PICK ONE · KEEP IT FOR THIS RUN', 640, 253, 16, '#9fb6cf');
  const c = REFIT_CARDS;
  s.refit.options.forEach((key, i) => {
    const u = REFITS[key], x = c.x + i * (c.width + c.gap), mid = x + c.width / 2, selected = s.refit.selected === i;
    box(ctx, x, c.y, c.width, c.height, selected ? '#173147' : '#101d31', selected ? u.colour : '#39506b', selected ? 3 : 1);
    label(ctx, `[${i + 1}]`, x + 29, 305, 19, u.colour);
    label(ctx, `LV ${s.upgrades[key]} → ${s.upgrades[key] + 1}`, x + c.width - 20, 305, 13, '#a1b5cb', 800, 'right');
    drawRefitIcon(ctx, key, mid, 356, u.colour);
    label(ctx, u.name, mid, 414, 26, '#f0f7ff', 950);
    label(ctx, u.stat, mid, 449, 20, u.colour, 900);
    u.lines.forEach((str, line) => label(ctx, str, mid, 486 + line * 24, 16, '#b5c9dd', 600));
    if (selected) label(ctx, 'ENTER TO INSTALL', mid, 545, 13, u.colour, 900);
  });
  label(ctx, '1 / 2 / 3 OR CLICK A CARD    ·    ← → + ENTER    ·    COMBAT PAUSED', 640, 591, 15, '#b5c9dd');
}
