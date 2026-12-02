import { MODES } from './modes.js';
export function drawModeCards(ctx,selected){
  MODES.forEach((m,i)=>{
    const x=134+i*518,active=m.id===selected,c=i?'#ffd083':'#8cefd9';
    ctx.fillStyle=active?'#213443':'#0d182a';ctx.strokeStyle=active?c:'#35465e';ctx.lineWidth=active?2.5:1;
    ctx.beginPath();ctx.roundRect(x,231,494,51,7);ctx.fill();ctx.stroke();
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 19px system-ui';ctx.fillStyle=active?c:'#90a8bb';
    ctx.fillText(`${active?'◆ ':''}${m.name}`,x+247,248);
    ctx.font='700 11px system-ui';ctx.fillStyle='#bfd2dd';ctx.fillText(m.detail,x+247,270);
  });
}
