// Split hulls have two bright hexagonal pods and a broken central seam.
// Seekers are smaller forked arrowheads, with a visible arming ring.
import { FONT } from './config.js';
function path(ctx, points, fill, stroke, width = 2) {
  ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}
export function drawSplitter(ctx, e) {
  const c = '#bcf573';
  ctx.save(); ctx.translate(e.x, e.y); ctx.shadowColor = c; ctx.shadowBlur = 10;
  if (e.name === 'splitter') {
    ctx.strokeStyle = '#799846'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke();
    for (const side of [-1, 1]) {
      const x = side * 23;
      path(ctx, [[x, -30], [x + 17, -16], [x + 17, 14], [x, 30], [x - 17, 14], [x - 17, -16]], e.flash > .3 ? '#f4ffe2' : '#192f25', c, 2.5);
      path(ctx, [[x, -12], [x + 7, 0], [x, 15], [x - 7, 0]], '#e1ffb4', c, 1);
    }
    ctx.shadowBlur = 0; ctx.strokeStyle = '#edfbc7'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 22); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#bcf573'; ctx.fillRect(-35, 42, 70 * Math.max(0, e.hp / e.maxHp), 3);
    ctx.font = `800 11px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('SPLITTER', 0, -40);
  } else {
    ctx.rotate(-Math.atan2(e.vx, e.vy));
    path(ctx, [[0, 20], [15, -16], [0, -7], [-15, -16]], e.flash > .3 ? '#fff' : '#203b25', c, 2.5);
    ctx.fillStyle = '#edffd5'; ctx.fillRect(-2, 0, 4, 10);
    if (!e.armed) { ctx.shadowBlur = 0; ctx.strokeStyle = '#bcf57399'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
}
