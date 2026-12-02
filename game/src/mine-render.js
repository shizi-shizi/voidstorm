// Spiked orange silhouettes and a shrinking fuse distinguish mines from drops.
export function drawMines(ctx,s){
  for(const m of s.mines){
    if(m.dead)continue;
    ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.age*.55);
    const hot=m.age>7.1;ctx.strokeStyle=hot?'#ff7a79':'#f5b76e';ctx.fillStyle=m.flash>0?'#fff0c5':'#352b36';ctx.lineWidth=2.5;
    ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=hot?16:7;
    ctx.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?20:30;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(r,0);}ctx.closePath();ctx.fill();ctx.stroke();
    ctx.shadowBlur=0;ctx.fillStyle=hot&&Math.floor(m.age*10)%2?'#fff8cc':'#ffb77c';ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#ffd797';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,37,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,1-m.age/8.5));ctx.stroke();
    ctx.restore();
    ctx.font='800 10px system-ui';ctx.textAlign='center';ctx.fillStyle=hot?'#ffd5aa':'#d8b68c';ctx.fillText(hot?'MINE · BURST INBOUND':'DRIFT MINE',m.x,m.y-44);
  }
}
