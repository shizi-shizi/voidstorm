// The encounter's silhouette, reactor armour and readable laser telegraphs.
// Its visual geometry matches rift.js: cyan is yours, coral is lethal,
// amber hatching is a warning, and the dark broken reactor is safe.
export function drawRift(ctx, state) {
  const b = state.rift;
  if (!b) return;
  ctx.save();
  // Telegraphs are drawn beneath the hull, all the way to the arena floor.
  for (const l of b.lasers) {
    const active = l.age >= 1.3 && l.age <= 2.55;
    const y = b.y + 64, h = 660 - y;
    ctx.fillStyle = active ? '#ff4f7e33' : '#ffce6619';
    ctx.fillRect(l.x - l.width / 2, y, l.width, h);
    ctx.strokeStyle = active ? '#ff5486' : '#ffce66';
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.setLineDash(active ? [] : [9, 7]);
    ctx.strokeRect(l.x - l.width / 2, y, l.width, h);
    ctx.setLineDash([]);
    if (active) {
      ctx.shadowColor = '#ff2e88'; ctx.shadowBlur = 24;
      ctx.fillStyle = '#ff4f85'; ctx.fillRect(l.x - 15, y, 30, h);
      ctx.fillStyle = '#ffe7ee'; ctx.fillRect(l.x - 5, y, 10, h);
      ctx.shadowBlur = 0;
    } else {
      ctx.font = '800 12px system-ui'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffce66';
      ctx.fillText('! MOVE !', l.x, 622);
      ctx.beginPath(); ctx.moveTo(l.x, 580); ctx.lineTo(l.x - 9, 563); ctx.lineTo(l.x + 9, 563); ctx.closePath(); ctx.fill();
    }
  }
  ctx.translate(b.x, b.y);
  // An angular carrier, not a scaled-up regular enemy.
  const hull = ctx.createLinearGradient(0, -90, 0, 105);
  hull.addColorStop(0, '#38244b'); hull.addColorStop(1, '#0d1225');
  ctx.fillStyle = hull; ctx.strokeStyle = '#9574b4'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-315, -8); ctx.lineTo(-270, -65); ctx.lineTo(-122, -44);
  ctx.lineTo(-77, -99); ctx.lineTo(0, -120); ctx.lineTo(77, -99);
  ctx.lineTo(122, -44); ctx.lineTo(270, -65); ctx.lineTo(315, -8);
  ctx.lineTo(266, 96); ctx.lineTo(137, 59); ctx.lineTo(91, 79);
  ctx.lineTo(-91, 79); ctx.lineTo(-137, 59); ctx.lineTo(-266, 96); ctx.closePath();
  ctx.fill(); ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side, 1);
    ctx.fillStyle = '#131a2e'; ctx.strokeStyle = '#ffcf63';
    ctx.beginPath(); ctx.moveTo(100, -32); ctx.lineTo(263, -53); ctx.lineTo(293, -5); ctx.lineTo(251, 65); ctx.lineTo(134, 38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#74567f';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(136 + i * 27, -30); ctx.lineTo(150 + i * 27, 44); ctx.stroke(); }
    ctx.strokeStyle = '#ff6eaa'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(88, 0); ctx.lineTo(131, 15); ctx.lineTo(190, 28); ctx.stroke();
    ctx.fillStyle = '#ffcf63';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(132 + i * 42, -45); ctx.lineTo(144 + i * 42, -77); ctx.lineTo(158 + i * 42, -48); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // Rotating mechanical halo and its exposed eye.
  ctx.save(); ctx.rotate(-b.age * 0.14);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = i % 2 ? '#ffcf63' : '#b683b5';
    ctx.beginPath(); ctx.moveTo(-12, -88); ctx.lineTo(-7, -105); ctx.lineTo(7, -105); ctx.lineTo(12, -88); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#08091a'; ctx.strokeStyle = b.phase === 'core' ? '#ff5b9a' : '#ffcf63'; ctx.lineWidth = 5;
  ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#673d7d'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = b.flash > 0 ? '#fff' : '#ff4c9a';
  ctx.beginPath(); ctx.moveTo(-55, 0); ctx.quadraticCurveTo(0, -53, 55, 0); ctx.quadraticCurveTo(0, 53, -55, 0); ctx.fill();
  ctx.fillStyle = '#230d30'; ctx.beginPath(); ctx.ellipse(0, 0, 18, 31, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff1ce'; ctx.fillRect(-3, -23, 6, 46);
  if (b.phase === 'reactors') {
    ctx.strokeStyle = '#ffcf6366'; ctx.lineWidth = 2; ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.arc(0, 0, 94, b.age * 0.4, b.age * 0.4 + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '800 11px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffcf63'; ctx.fillText('CORE LOCKED', 0, 62);
  } else {
    ctx.strokeStyle = '#ff5b9a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 94 + Math.sin(b.age * 5) * 5, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  for (const p of b.nodes) {
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.fillStyle = '#111123'; ctx.strokeStyle = p.hp > 0 ? '#ffb65d' : '#4b3c5f'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; const x = Math.cos(a) * 49, y = Math.sin(a) * 49; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (p.hp > 0) {
      ctx.shadowColor = '#ff976a'; ctx.shadowBlur = 20;
      ctx.fillStyle = p.flash > 0 ? '#fff' : '#ff855f'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#fff5c5'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffcf63'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 38, b.age * p.side, b.age * p.side + Math.PI * 1.5); ctx.stroke();
      ctx.fillStyle = '#34223d'; ctx.fillRect(-42, 60, 84, 5);
      ctx.fillStyle = '#ffcf63'; ctx.fillRect(-42, 60, 84 * p.hp / p.maxHp, 5);
    } else {
      ctx.strokeStyle = '#b17b94'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(18, 18); ctx.moveTo(18, -18); ctx.lineTo(-18, 18); ctx.stroke();
    }
    ctx.fillStyle = p.hp > 0 ? '#ffe1aa' : '#8c7b96'; ctx.font = '800 11px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(p.hp > 0 ? 'BREAK REACTOR' : 'SHATTERED', 0, 82);
    ctx.restore();
  }
}
