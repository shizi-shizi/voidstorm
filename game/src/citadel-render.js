// A tall hexagonal fortress, side gun bastions and a sliding shutter target.
export function drawCitadel(ctx, s) {
  const b = s.rift;
  ctx.save();
  for (const g of b.gates) {
    const active = g.age >= 1.35 && g.age <= 2.45;
    const left = g.gapX - g.gapWidth / 2, right = g.gapX + g.gapWidth / 2;
    ctx.strokeStyle = active ? '#ff659f' : '#ffcf72';
    ctx.fillStyle = active ? '#ff4f8833' : '#ffcf7219'; ctx.lineWidth = 2;
    ctx.setLineDash(active ? [] : [12, 8]);
    for (const [x,w] of [[24,left-24],[right,1256-right]]) {
      ctx.fillRect(x,g.y-13,w,26); ctx.strokeRect(x,g.y-13,w,26);
      if (active) { ctx.fillStyle='#ffe4f4';ctx.fillRect(x,g.y-3,w,6);ctx.fillStyle='#ff4f8833'; }
    }
    ctx.setLineDash([]); ctx.strokeStyle='#8bffe2';ctx.lineWidth=3;
    for(const x of [left,right]){ctx.beginPath();ctx.moveTo(x,g.y-28);ctx.lineTo(x,g.y+28);ctx.stroke();}
    ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.fillStyle='#a9ffe4';
    ctx.fillText('SAFE GAP',g.gapX,g.y-22);
    ctx.fillStyle=active?'#ff94b8':'#ffdf91';ctx.textAlign='left';
    ctx.fillText(active?'LATTICE ACTIVE':'SWEEP INBOUND · FIND THE GAP',30,g.y-24);
  }
  ctx.translate(b.x,b.y);
  const poly=(pts,fill,stroke,width=2)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();};
  const grad=ctx.createLinearGradient(0,-124,0,140);grad.addColorStop(0,'#4b356e');grad.addColorStop(1,'#151a32');
  poly([[0,-132],[136,-71],[136,81],[0,155],[-136,81],[-136,-71]],grad,'#c7a2ff',3);
  for(const side of [-1,1]) {
    ctx.save();ctx.scale(side,1);
    poly([[103,-65],[183,-99],[224,-18],[211,79],[146,111],[111,62]],'#251e3d','#a987df',3);
    poly([[147,-46],[183,-62],[199,-13],[179,38],[143,51]],'#101929','#e9bd73',2);
    // Riveted bastions and stacked heat sinks give the fortress real mass.
    for(const [x,y] of [[138,-58],[187,-77],[211,-18],[196,66],[149,88]]){
      ctx.fillStyle='#d1b5e4';ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<4;i++){
      ctx.fillStyle='#6d5386';ctx.fillRect(119,2+i*14,16,6);
      ctx.fillStyle=i%2?'#dda2d8':'#816097';ctx.fillRect(153,65+i*8,29-i*4,3);
    }
    ctx.fillStyle='#ff8fc9';ctx.shadowColor='#ff60ae';ctx.shadowBlur=16;
    ctx.fillRect(176,-18,20,55);ctx.shadowBlur=0;
    poly([[174,34],[198,34],[201,53],[188,65],[173,55]],'#46304f','#dc91bc',2);
    for(let i=0;i<3;i++){ctx.strokeStyle='#8165a4';ctx.beginPath();ctx.moveTo(25+i*22,-102+i*11);ctx.lineTo(25+i*22,60);ctx.stroke();}
    ctx.restore();
  }
  // No Reaper eye or reactors: a huge geometric lock above the rail.
  ctx.save();ctx.rotate(b.age*.16);
  for(let j=0;j<2;j++){
    const r=70-j*20;const pts=Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3)*r,Math.sin(i*Math.PI/3)*r]);
    poly(pts,j?'#161c32':'#302244',b.phase==='breach'?'#ff8fc9':'#d8b3ff',3);
  }ctx.restore();
  poly([[0,-31],[26,14],[-26,14]],b.phase==='breach'?'#ff8fc9':'#d8b3ff','#f3ddff',2);
  ctx.strokeStyle='#ae86d8';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(-164,92);ctx.lineTo(164,92);ctx.stroke();
  ctx.strokeStyle='#24243c';ctx.lineWidth=7;ctx.stroke();
  for(let x=-144;x<=144;x+=24){
    ctx.strokeStyle='#84759c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,85);ctx.lineTo(x,99);ctx.stroke();
  }
  ctx.restore();
  const a=b.aperture;
  ctx.save();ctx.translate(a.x,a.y);
  ctx.fillStyle='#0b1525';ctx.strokeStyle=b.open?'#ffe48b':'#9275ac';ctx.lineWidth=4;
  ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;
  ctx.beginPath();ctx.roundRect(-43,-31,86,62,8);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
  if(b.open){
    ctx.fillStyle=b.flash>0?'#fff':'#ffe48b';ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(28,0);ctx.lineTo(0,24);ctx.lineTo(-28,0);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fffce6';ctx.fillRect(-5,-15,10,30);
  }else{ctx.strokeStyle='#ad8abb';ctx.lineWidth=6;for(let x=-25;x<=25;x+=17){ctx.beginPath();ctx.moveTo(x,-23);ctx.lineTo(x,23);ctx.stroke();}}
  ctx.font='900 12px system-ui';ctx.textAlign='center';ctx.fillStyle=b.open?'#ffe9a7':'#ae9cbe';
  ctx.fillText(b.open?'HIT APERTURE':'SHUTTER CLOSED',0,55);
  ctx.restore();
}
