// A readable banked-score moment; the battlefield and complete HUD remain.
import { FONT } from './config.js';
function label(ctx, str, x, y, size, colour, weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = colour; ctx.fillText(str, x, y);
}
export function drawReward(ctx, state) {
  const r = state.reward;
  if (!r || r.timer <= 0) return;
  const colour = r.kind === 'wave' ? '#aaffd0' : '#ffd28d';
  ctx.save(); ctx.globalAlpha = Math.min(1, r.timer * 3);
  if (r.kind === 'bomb') {
    // Keep the entire player movement band clear during continuing combat.
    ctx.fillStyle = '#091528f2'; ctx.strokeStyle = colour; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(268, 153, 744, 145, 10); ctx.fill(); ctx.stroke();
    label(ctx, r.title, 640, 183, 30, '#f0fbff', 950);
    label(ctx, `+${r.points.toLocaleString('en-US')}`, 640, 223, 39, colour, 950);
    label(ctx, r.lines[0], 640, 259, 15, '#cfdfed');
    label(ctx, r.lines[1], 640, 282, 11, '#8dabc2');
    ctx.restore(); return;
  }
  ctx.fillStyle = '#091528f5'; ctx.strokeStyle = colour; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(268, 328, 744, 239, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = colour; ctx.fillRect(288, 348, 4, 58); ctx.fillRect(988, 348, 4, 58);
  label(ctx, r.kind === 'wave' ? 'S E C T O R   S E C U R E D' : 'S C R E E N   B R E A K E R', 640, 351, 12, colour);
  label(ctx, r.title, 640, 390, 43, '#f0fbff', 950);
  label(ctx, `+${r.points.toLocaleString('en-US')}`, 640, 444, 56, colour, 950);
  r.lines.forEach((line, i) => label(ctx, line, 640, 490 + i * 26, i ? 13 : 17, i ? '#8dabc2' : '#cfdfed'));
  label(ctx, `${state.wavesCleared} WAVES CLEARED   ·   ${state.refitsTaken} REFITS INSTALLED`, 640, 545, 13, '#c4e3dd');
  ctx.restore();
}
