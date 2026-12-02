// Chassis silhouettes are shared by the launch cards and actual player ship.
import { HULLS, HULL_CARDS } from './hulls.js';
export function drawHullShip(ctx, hull, x, y, scale = 1, invuln = 0, time = 0) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  if(invuln>0&&Math.floor(invuln*12)%2===0)ctx.globalAlpha=.45;
  ctx.shadowColor=hull.colour;ctx.shadowBlur=13;
  const poly=(pts,fill,stroke=hull.colour)=>{ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=2.5;ctx.stroke();};
  for(const side of [-1,1])poly([[side*10,17],[side*20,17],[side*15,40+Math.sin(time*30)*6]],hull.colour);
  if(hull.id==='armour'){
    poly([[-18,-24],[18,-24],[34,3],[34,25],[13,19],[0,27],[-13,19],[-34,25],[-34,3]],'#453828');
    for(const side of [-1,1])poly([[side*18,-15],[side*29,2],[side*27,16],[side*16,8]],'#a37b47');
  }else if(hull.id==='charge'){
    poly([[0,-30],[12,-5],[31,-11],[25,21],[0,12],[-25,21],[-31,-11],[-12,-5]],'#302747');
    ctx.strokeStyle=hull.colour;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.stroke();
  }else{
    poly([[0,-35],[9,-5],[29,18],[26,25],[10,13],[0,23],[-10,13],[-26,25],[-29,18],[-9,-5]],'#0d3a51');
  }
  ctx.shadowBlur=0;poly([[0,-24],[6,-1],[0,12],[-6,-1]],'#efffff','#efffff');
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function drawHullCards(ctx, selected) {
  const c=HULL_CARDS;
  const label=(str,x,y,size,colour='#e8f6ff',weight=800)=>{ctx.font=`${weight} ${size}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=colour;ctx.fillText(str,x,y);};
  HULLS.forEach((h,i)=>{
    const x=c.x+i*(c.width+c.gap),mid=x+c.width/2,active=i===selected;
    ctx.fillStyle=active?'#173047':'#0c172b';ctx.strokeStyle=active?h.colour:'#344860';ctx.lineWidth=active?3:1;
    ctx.beginPath();ctx.roundRect(x,c.y,c.width,c.height,10);ctx.fill();ctx.stroke();
    label(`[${i+1}] ${h.role}`,mid,316,13,h.colour);
    drawHullShip(ctx,h,mid,365,.9,0,0);
    label(h.name,mid,416,28,'#f0f8ff',950);
    label(h.gain,mid,453,19,h.colour,900);
    label(h.cost,mid,480,15,'#d3bfc9',700);
    label(active?'SELECTED · READY TO LAUNCH':'SELECT HULL',mid,507,11,active?h.colour:'#788fa8');
  });
}
