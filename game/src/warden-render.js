// A hollow turbine silhouette: twelve armoured vanes and three outer turrets.
export function drawWarden(ctx,s){
  const b=s.rift,TAU=Math.PI*2;
  ctx.save();
  for(const p of b.pulses){
    const active=p.age>=1.15;
    ctx.strokeStyle=active?'#ffae65':'#ffd98a';ctx.lineWidth=active?14:3;
    ctx.setLineDash(active?[]:[12,10]);
    ctx.shadowColor='#ff9359';ctx.shadowBlur=active?15:0;
    ctx.beginPath();ctx.arc(p.x,p.y,p.radius,p.gap+p.notch/2,p.gap+TAU-p.notch/2);ctx.stroke();
    ctx.setLineDash([]);ctx.shadowBlur=0;
    for(const side of [-1,1]){
      const a=p.gap+side*p.notch/2;
      ctx.strokeStyle='#94ffe2';ctx.lineWidth=3;ctx.beginPath();
      ctx.moveTo(p.x+Math.cos(a)*(p.radius-21),p.y+Math.sin(a)*(p.radius-21));
      ctx.lineTo(p.x+Math.cos(a)*(p.radius+21),p.y+Math.sin(a)*(p.radius+21));ctx.stroke();
    }
    const tx=p.x+Math.cos(p.gap)*(p.radius+26),ty=p.y+Math.sin(p.gap)*(p.radius+26);
    if(ty>145&&ty<630){ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.fillStyle='#a3ffe2';ctx.fillText(active?'ESCAPE NOTCH':'PULSE CHARGING · GAP LOCKED',tx,ty);}
  }
  ctx.translate(b.x,b.y);
  // The centre stays empty: stars are visible through the entire wheel.
  ctx.save();ctx.rotate(b.angle);
  for(let i=0;i<12;i++){
    ctx.save();ctx.rotate(i*TAU/12);
    ctx.beginPath();ctx.moveTo(110,-22);ctx.lineTo(165,-36);ctx.lineTo(183,-8);ctx.lineTo(156,29);ctx.lineTo(115,20);ctx.closePath();
    const g=ctx.createLinearGradient(110,0,183,0);g.addColorStop(0,'#283342');g.addColorStop(.6,'#695340');g.addColorStop(1,'#302639');
    ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=b.phase==='collapse'?'#ffac74':'#dcae70';ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle='#fde1a6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(136,-14);ctx.lineTo(158,-20);ctx.stroke();
    ctx.fillStyle='#ac6c50';ctx.fillRect(164,-4,10,6);ctx.restore();
  }
  for(let i=0;i<3;i++){
    ctx.save();ctx.rotate(i*TAU/3);
    ctx.fillStyle='#30273c';ctx.strokeStyle='#ffae75';ctx.lineWidth=3;
    ctx.beginPath();ctx.roundRect(163,-25,57,50,8);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffb575';ctx.shadowColor='#ff9d54';ctx.shadowBlur=12;ctx.fillRect(199,-13,27,9);ctx.fillRect(199,5,27,9);ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle='#edc98c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,108,0,TAU);ctx.stroke();
  ctx.strokeStyle='#ffcb7833';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,91,0,TAU);ctx.stroke();
  ctx.font='800 13px system-ui';ctx.textAlign='center';ctx.fillStyle='#c4a47e';ctx.fillText('ORBITAL',0,-7);ctx.fillText('WARDEN',0,14);
  ctx.restore();
}
// Paint the target after projectiles so its gold silhouette stays readable.
export function drawWardenDrive(ctx,s){
  const b=s.rift;
  const d=b.drive;ctx.save();ctx.translate(d.x,d.y);ctx.rotate(-b.angle*.5);
  ctx.shadowColor='#ffe4a3';ctx.shadowBlur=22;ctx.fillStyle=b.flash>0?'#fff':'#ffe29a';ctx.strokeStyle='#fff7d4';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(0,-31);ctx.lineTo(29,-15);ctx.lineTo(29,15);ctx.lineTo(0,31);ctx.lineTo(-29,15);ctx.lineTo(-29,-15);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;
  ctx.fillStyle='#4b3540';ctx.fillRect(-9,-16,18,32);ctx.fillStyle='#fff6d0';ctx.fillRect(-3,-20,6,40);ctx.restore();
  ctx.save();ctx.font='900 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#ffebae';ctx.fillText('HIT ORBITING DRIVE',d.x,d.y+49);ctx.restore();
}
