// Icons use geometry, not font glyphs: fork, chevrons, shield, bomb, gem,
// hourglass and lightning cell remain distinct at small scale.
import { POWERUPS } from './config.js';
export function drawPickup(ctx, p) {
  const c=POWERUPS[p.kind].colour, special=p.kind==='stasis'||p.kind==='flux';
  ctx.save();ctx.translate(p.x,p.y);ctx.shadowColor=c;ctx.shadowBlur=special?18:8;
  ctx.fillStyle='#112339';ctx.strokeStyle=c;ctx.lineWidth=2;
  ctx.beginPath();
  if(special)ctx.roundRect(-22,-22,44,44,9);
  else{ctx.moveTo(0,-18);ctx.lineTo(18,0);ctx.lineTo(0,18);ctx.lineTo(-18,0);ctx.closePath();}
  ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.lineWidth=2.5;ctx.beginPath();
  if(p.kind==='stasis'){
    ctx.moveTo(-10,-12);ctx.lineTo(10,-12);ctx.lineTo(-8,12);ctx.lineTo(10,12);ctx.lineTo(-10,-12);
    ctx.moveTo(-12,-14);ctx.lineTo(12,-14);ctx.moveTo(-12,14);ctx.lineTo(12,14);
  }else if(p.kind==='flux'){
    ctx.moveTo(3,-16);ctx.lineTo(-10,2);ctx.lineTo(0,2);ctx.lineTo(-3,16);ctx.lineTo(11,-4);ctx.lineTo(2,-4);ctx.closePath();
    ctx.fillStyle=c;ctx.fill();
  }else if(p.kind==='spread'){
    for(const i of [-1,0,1]){ctx.moveTo(0,11);ctx.lineTo(i*11,-10);}
  }else if(p.kind==='rapid'){
    for(const y of [-7,4]){ctx.moveTo(-9,y+5);ctx.lineTo(0,y-3);ctx.lineTo(9,y+5);}
  }else if(p.kind==='shield'){
    ctx.moveTo(0,-12);ctx.lineTo(10,-7);ctx.lineTo(7,6);ctx.lineTo(0,13);ctx.lineTo(-7,6);ctx.lineTo(-10,-7);ctx.closePath();
  }else if(p.kind==='bomb'){
    ctx.arc(0,3,9,0,Math.PI*2);ctx.moveTo(0,-6);ctx.lineTo(2,-12);ctx.lineTo(8,-12);
  }else{
    ctx.moveTo(0,-11);ctx.lineTo(9,0);ctx.lineTo(0,11);ctx.lineTo(-9,0);ctx.closePath();
  }
  ctx.stroke();
  if(special){ctx.font='900 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(p.kind==='stasis'?'STASIS':'FLUX +60',0,32);}
  ctx.restore();
}
