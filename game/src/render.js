// One canvas, four complete screens. The top HUD always owns its space;
// the arena uses coral for threats and cyan for the ship and Rift Break.
import { ENEMIES, FIELD, FONT, PALETTE, COMBO } from './config.js';
import { overdriveActive } from './overdrive.js';
import { drawRift } from './rift-render.js';
import { drawCitadel } from './citadel-render.js';
import { drawWarden, drawWardenDrive } from './warden-render.js';
import { riftHealth } from './rift.js';
import { STORM } from './storm.js';
import { bombCapacity, REFITS } from './refit.js';
import { drawRefit } from './refit-render.js';
import { drawSplitter } from './splitter-render.js';
import { drawReward } from './rewards-render.js';
import { hullFor, HULLS } from './hulls.js';
import { drawHullCards, drawHullShip } from './hull-render.js';
import { drawPickup } from './pickup-render.js';
import { stasisActive } from './pickups.js';
import { modeFor, clockLabel } from './modes.js';
import { drawModeCards } from './mode-render.js';
import { sectorFor, sectorNumber } from './sectors.js';
import { drawMines } from './mine-render.js';
export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;
export const SCREEN_REFIT = 4;
const TAU = Math.PI * 2;

function polygon(ctx, points, fill, stroke, width = 2) {
  ctx.beginPath(); points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function text(ctx, label, x, y, size, colour = '#eff7ff', weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = colour; ctx.fillText(label, x, y);
}
function panel(ctx, x,y,w,h, colour = '#11172be8', border = '#34445b') {
  ctx.fillStyle = colour; ctx.strokeStyle = border; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x,y,w,h,8); ctx.fill(); ctx.stroke();
}
function line(ctx, x1,y1,x2,y2, colour, width = 1) {
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
}

function drawShip(ctx, x,y, scale = 1, invuln = 0, time = 0) {
  ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
  if (invuln > 0 && invuln < 5 && Math.floor(invuln * 12) % 2 === 0) ctx.globalAlpha = 0.4;
  ctx.shadowColor = '#28e9ff'; ctx.shadowBlur = 13;
  for (const side of [-1,1]) {
    polygon(ctx, [[side*11,15],[side*21,15],[side*17,39 + Math.sin(time*30)*6]], '#2be7ff');
    polygon(ctx, [[side*13,15],[side*18,15],[side*16,30]], '#e6ffff');
  }
  polygon(ctx, [[0,-30],[10,-8],[27,13],[29,24],[12,16],[0,23],[-12,16],[-29,24],[-27,13],[-10,-8]], '#0d3a51','#53efff',2.5);
  ctx.shadowBlur = 0;
  polygon(ctx, [[0,-28],[7,0],[0,13],[-7,0]], '#ecffff');
  polygon(ctx, [[0,-14],[4,-3],[0,5],[-4,-3]], '#00b8f6');
  for (const side of [-1,1]) {
    line(ctx,side*13,0,side*20,13,'#b6ffff',2);
    ctx.fillStyle = '#ffe6a0'; ctx.fillRect(side*25-2,5,4,10);
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0,0,3,0,TAU); ctx.fill();
  ctx.restore();
}
function drawEnemy(ctx, e) {
  if (e.name === 'splitter' || e.name === 'seeker') { drawSplitter(ctx, e); return; }
  const r = e.radius, c = ENEMIES[e.name].colour;
  ctx.save(); ctx.translate(e.x,e.y);
  ctx.shadowColor = c; ctx.shadowBlur = 10;
  const fill = e.flash > 0.3 ? '#ffe5e9' : '#24162f';
  if (e.name === 'drifter') {
    polygon(ctx,[[-r,-r*.55],[-r*.3,-r*.3],[0,-r*.6],[r*.3,-r*.3],[r,-r*.55],[r*.65,r*.35],[0,r],[-r*.65,r*.35]],fill,c,2.5);
    polygon(ctx,[[-r*.8,-r*.3],[-r*.42,-r*.1],[-r*.24,r*.4]],c);
    polygon(ctx,[[r*.8,-r*.3],[r*.42,-r*.1],[r*.24,r*.4]],c);
  } else if (e.name === 'dart') {
    polygon(ctx,[[0,r*1.25],[r,-r*.9],[r*.3,-r*.55],[0,-r],[-r*.3,-r*.55],[-r,-r*.9]],fill,c,2.5);
    line(ctx,-r*.6,-r*1.4,-r*.45,-r*.8,c,3); line(ctx,r*.6,-r*1.4,r*.45,-r*.8,c,3);
  } else if (e.name === 'weaver') {
    ctx.rotate(Math.sin(e.age)*.3);
    const pts = Array.from({length:12},(_,i)=> { const a=i*TAU/12; return [Math.cos(a)*r*(i%2?.65:1),Math.sin(a)*r*(i%2?.65:1)]; });
    polygon(ctx,pts,fill,c,2.5);
    ctx.strokeStyle=c; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,r*.55,0,TAU); ctx.stroke();
  } else {
    polygon(ctx,[[-r,-r*.3],[-r*.6,-r*.85],[r*.6,-r*.85],[r,-r*.3],[r*.8,r*.6],[0,r],[-r*.8,r*.6]],fill,c,3);
    polygon(ctx,[[-r*.85,-r*.25],[-r*.4,-r*.6],[-r*.4,r*.45],[-r*.7,r*.3]],c);
    polygon(ctx,[[r*.85,-r*.25],[r*.4,-r*.6],[r*.4,r*.45],[r*.7,r*.3]],c);
  }
  ctx.shadowBlur=0; ctx.fillStyle='#fff4d9'; ctx.beginPath(); ctx.arc(0,2,e.name==='bulwark'?8:5,0,TAU); ctx.fill();
  ctx.fillStyle = '#2b1235'; ctx.fillRect(-2,-1,4,6);
  if (e.hp > 1) { ctx.fillStyle='#483449'; ctx.fillRect(-r,r+8,r*2,3); ctx.fillStyle=c; ctx.fillRect(-r,r+8,r*2*e.hp/e.maxHp,3); }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx=canvas.getContext('2d'); canvas.width=FIELD.width; canvas.height=FIELD.height;
  function drawBackground(s) {
    ctx.fillStyle='#060b19'; ctx.fillRect(0,0,1280,720);
    const nebula=(x,y,r,c)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#060b1900');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);};
    nebula(620,235,530,'#4c174d88'); nebula(120,490,390,'#07394b77'); nebula(1130,490,420,'#20236488');
    // A shattered celestial ring: large geometry survives contact-sheet scale.
    ctx.save(); ctx.translate(640,230); ctx.rotate(s.time*.018);
    const g=ctx.createRadialGradient(0,0,190,0,0,300);g.addColorStop(0,'#100d23');g.addColorStop(.73,'#40204233');g.addColorStop(.91,'#98507033');g.addColorStop(1,'#080c1900');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,300,0,TAU);ctx.fill();
    for(let i=0;i<18;i++) {const a=i*TAU/18;ctx.strokeStyle=i%3?'#73416c35':'#bc6a9255';ctx.lineWidth=i%3?3:7;ctx.beginPath();ctx.arc(0,0,272+(i%3)*9,a,a+.22);ctx.stroke();}
    ctx.strokeStyle='#8a5c7b33';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,247,0,TAU);ctx.stroke();ctx.restore();
    // A sparse perspective navigation grid stays darker than threats.
    for(let i=-6;i<=6;i++) line(ctx,640+i*58,380,640+i*240,720,'#2e4f6622');
    for(let y=410;y<720;y+=Math.max(18,(y-340)*.19)) line(ctx,0,y,1280,y,'#34576f22');
    for(const star of s.stars){ctx.globalAlpha=.25+.55*Math.abs(Math.sin(star.twinkle));ctx.fillStyle='#c0d9ec';ctx.fillRect(star.x,star.y,star.size,star.size*(star.size>1.8?2:1));}ctx.globalAlpha=1;
    // Broken orbital debris frames the arena, leaving the centre readable.
    for(let i=0;i<18;i++){const x=(i*173+47)%1280,y=135+(i*97)%490;ctx.save();ctx.translate(x,y);ctx.rotate(i+s.time*.02);polygon(ctx,[[-10,-4],[0,-12],[14,-5],[9,11],[-8,7]],'#142031','#2b3549',1);ctx.restore();}
    line(ctx,15,112,15,650,'#4b678744');line(ctx,1265,112,1265,650,'#4b678744');
    for(let y=140;y<650;y+=40){line(ctx,15,y,22,y,'#86a3bb66');line(ctx,1258,y,1265,y,'#86a3bb66');}
  }
  function drawStorm(s) {
    const p=s.player, active=s.stormTime>0;
    // Two orbiting capacitors make the ship recognisable even while charging.
    for(const side of [-1,1]) {
      const x=p.x+side*(52+Math.sin(s.time*3)*7), y=p.y+Math.cos(s.time*3)*12;
      line(ctx,p.x,p.y,x,y,active?'#83ffe5':'#34778588',1.5);
      ctx.save();ctx.shadowColor='#71ffe3';ctx.shadowBlur=active?20:8;
      polygon(ctx,[[x,y-12],[x+8,y],[x,y+12],[x-8,y]],active?'#defff1':'#173b4b','#6effe3',2);ctx.restore();
    }
    if(!active)return;
    const h=p.y-112;
    ctx.save(); ctx.shadowColor='#54ffe0';ctx.shadowBlur=22;
    const g=ctx.createLinearGradient(p.x-44,0,p.x+44,0);g.addColorStop(0,'#50ffe000');g.addColorStop(.35,'#50ffe080');g.addColorStop(.5,'#ddfff0cc');g.addColorStop(.65,'#50ffe080');g.addColorStop(1,'#50ffe000');ctx.fillStyle=g;ctx.fillRect(p.x-44,112,88,h);
    ctx.fillStyle='#afffe6';ctx.fillRect(p.x-7,112,14,h);ctx.fillStyle='#fff';ctx.fillRect(p.x-2,112,4,h);
    ctx.strokeStyle='#6dffe1';ctx.lineWidth=2;ctx.setLineDash([18,15]);ctx.lineDashOffset=-s.time*160;
    ctx.beginPath();ctx.arc(p.x,p.y,86,0,TAU);ctx.stroke();ctx.setLineDash([]);
    ctx.shadowBlur=0;ctx.restore();
    text(ctx,'RIFT BREAK',p.x,p.y+48,17,'#aaffdf',900,'center');
  }
  function drawEntities(s, floats=true) {
    if(s.rift?.kind==='warden')drawWarden(ctx,s);else if(s.rift?.kind==='citadel')drawCitadel(ctx,s);else drawRift(ctx,s); drawMines(ctx,s); drawStorm(s);
    for(const e of s.enemies)drawEnemy(ctx,e);
    for(const b of s.bullets){
      const len=Math.hypot(b.vx,b.vy)||1;
      if(b.friendly){ctx.strokeStyle=b.reflected?'#75ffe1':b.overdrive?'#ffdd79':'#95f5ff';ctx.lineWidth=b.overdrive?4:3;ctx.beginPath();ctx.moveTo(b.x-b.vx/len*20,b.y-b.vy/len*20);ctx.lineTo(b.x,b.y);ctx.stroke();}
      else{ctx.fillStyle=stasisActive(s)?'#9bdcff':b.colour||'#ff846e';ctx.beginPath();ctx.arc(b.x,b.y,6.5,0,TAU);ctx.fill();ctx.fillStyle='#fff0ce';ctx.beginPath();ctx.arc(b.x,b.y,2.7,0,TAU);ctx.fill();}
    }
    for(const p of s.powerups)drawPickup(ctx,p);
    for(const ring of s.rings){ctx.globalAlpha=ring.life;ctx.strokeStyle=ring.colour;ctx.lineWidth=3;ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,TAU);ctx.stroke();}ctx.globalAlpha=1;
    for(const p of s.particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.colour;ctx.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size);}ctx.globalAlpha=1;
    if(s.rift?.kind==='warden')drawWardenDrive(ctx,s);
    drawHullShip(ctx,hullFor(s),s.player.x,s.player.y,1,s.player.invuln,s.time);
    if(s.player.shield || s.player.shieldCells>0){ctx.strokeStyle='#72dcffaa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.player.x,s.player.y,40,0,TAU);ctx.stroke();}
    if(floats){for(const f of s.floats){ctx.globalAlpha=Math.min(.9,f.life*1.6);text(ctx,f.text,f.x,f.y,15,f.colour,800,'center');}ctx.globalAlpha=1;}
    if(s.bannerTimer>0&&floats&&!(s.reward?.timer>0)){const alpha=Math.min(1,s.bannerTimer);ctx.globalAlpha=alpha;const w=Math.min(800,s.banner.length*14+40);panel(ctx,640-w/2,382,w,40,'#08111eee','#6c6684');text(ctx,s.banner,640,403,22,s.banner==='RIFT BREAK'?'#86ffda':'#ffe0a0',900,'center');ctx.globalAlpha=1;}
    if(floats)drawReward(ctx,s);
  }
  function drawHud(s,best) {
    ctx.fillStyle='#080f20f5';ctx.fillRect(0,0,1280,85);line(ctx,0,85,1280,85,'#60849c',1);
    text(ctx,'VOIDSTORM',24,28,25,'#effaff',950);text(ctx,`${hullFor(s).name} / ${hullFor(s).role}`,25,59,10,hullFor(s).colour,800);
    panel(ctx,24,91,238,29,'#102235',s.mode==='blitz'?'#ffcb77':'#4c8d91');
    text(ctx,s.mode==='blitz'?`BLITZ  ${clockLabel(s.timeLeft)}  /  ×2 SCORE`:'ENDLESS  /  ×1 SCORE',36,106,16,s.mode==='blitz'?'#ffda92':'#92dfd3',900);
    line(ctx,224,17,224,67,'#344457');text(ctx,'LIVES',247,22,11,'#a0b4ca');
    for(let i=0;i<3;i++)drawShip(ctx,266+i*30,48,.36,i>=s.lives?1:0,0);
    // Empty lives are visibly crossed out rather than disappearing.
    for(let i=s.lives;i<3;i++)line(ctx,258+i*30,38,274+i*30,57,'#ff6c87',2);
    text(ctx,`BOMB ${'◆'.repeat(s.player.bombs)}${'◇'.repeat(bombCapacity(s)-s.player.bombs)}`,363,33,13,'#ffd493',800);
    const shields = (s.player.shield?1:0) + s.player.shieldCells;
    text(ctx,shields?`SHIELD ${shields} ONLINE`:'B / SPACE / CLICK',363,59,10,shields?'#7ae4ff':'#a0b4ca');
    line(ctx,505,17,505,67,'#344457');text(ctx,'SCORE',640,15,10,'#a0b4ca',700,'center');
    text(ctx,String(s.score).padStart(7,'0'),640,44,39,'#f5fbff',900,'center');text(ctx,`BEST ${String(Math.max(best,s.score)).padStart(7,'0')}`,640,73,10,'#a0b4ca',700,'center');
    const hot=overdriveActive(s.combo);panel(ctx,785,15,210,55,hot?'#ffcf63':'#192039',hot?'#fff0a3':'#4b465d');
    text(ctx,`×${s.combo}`,816,41,33,hot?'#11172a':'#ffcf63',900,'center');text(ctx,hot?'OVERDRIVE':'CHAIN KILLS',854,32,14,hot?'#11172a':'#e7e6ee',900);text(ctx,hot?`${5+s.upgrades.fan*2}-WAY FIRE`:'BUILD TO ×8',854,54,10,hot?'#3a3444':'#a0b4ca');
    ctx.fillStyle=hot?'#8c6d33':'#dca74a';ctx.fillRect(793,74,194*Math.max(0,s.comboTimer)/COMBO.window,3);
    line(ctx,1032,17,1032,67,'#344457');text(ctx,`WAVE ${String(Math.max(1,s.wave)).padStart(2,'0')}`,1255,29,27,'#f1f8ff',900,'right');
    text(ctx,sectorFor(s.wave).name,1255,60,12,sectorFor(s.wave).colour,800,'right');
    if(s.rift){
      panel(ctx,350,94,580,47,'#090e1eea','#6c5064');
      const phase=s.rift.kind==='warden'?(s.rift.phase==='collapse'?'02 · COLLAPSE / PULSE NOTCH':'01 · FOLLOW THE GOLD DRIVE'):s.rift.kind==='citadel'?(s.rift.phase==='breach'?'02 · LATTICE BREACH':'01 · TRACK THE APERTURE'):s.rift.phase==='reactors'?'01 · BREAK THE REACTORS':'02 · EXPOSED CORE';
      text(ctx,`${s.rift.name||'RIFT REAPER'}  /  ${phase}`,640,109,14,'#ffd99e',900,'center');
      ctx.fillStyle='#352138';ctx.fillRect(368,124,544,7);ctx.fillStyle='#ff7294';ctx.fillRect(368,124,544*riftHealth(s.rift),7);
    }else{text(ctx,`SECTOR ${String(sectorNumber(s.wave)).padStart(2,'0')} / ${sectorFor(s.wave).name} / ${s.wave>=7?'SHOOT MINES BEFORE THE FUSE BURSTS':s.wave>=2?'SPLITTERS → TWO SEEKERS':'GRAZE TO CHARGE RIFT BREAK'}`,640,107,12,'#91abc2',700,'center');}
    const effects=[];
    if(stasisActive(s))effects.push([`STASIS  ${(s.player.stasisUntil-s.time).toFixed(1)}s  ·  SHOTS / WINGS`,'#8fd7ff']);
    if(s.player.fluxUntil>s.time)effects.push(['FLUX CELL  ·  +60 CHARGE','#eab0ff']);
    effects.forEach(([label,c],i)=>{panel(ctx,986,146+i*32,270,26,'#0b182cf0',c);text(ctx,label,1000,160+i*32,12,c,900);});
    const installed = Object.entries(s.upgrades).filter(([k,n])=>n>0&&k!=='repair');
    installed.slice(0,3).forEach(([k,n],i)=>{panel(ctx,24,130+i*32,238,26,'#0b182ce8','#39536a');text(ctx,`${REFITS[k].name}  ${'I'.repeat(n)}`,36,144+i*32,12,REFITS[k].colour,900);});
    ctx.fillStyle='#080f20f5';ctx.fillRect(0,666,1280,54);line(ctx,0,666,1280,666,'#3c5b73');
    text(ctx,'MOVE  WASD / ↑↓←→ / MOUSE',24,685,12,'#b1c5d5');text(ctx,'AUTO-FIRE    P PAUSE    M MUTE',24,705,10,'#718ba3');
    const active=s.stormTime>0, amount=active?s.stormTime/STORM.duration:s.storm/100;
    text(ctx,active?'RIFT BREAK · RETURNING FIRE':'GRAZE → CHARGE RIFT BREAK',454,682,12,active?'#92ffe1':'#bdebe7',900);
    ctx.fillStyle='#1c3945';ctx.fillRect(454,698,362,9);ctx.fillStyle=active?'#a1ffe0':'#52d9ca';ctx.fillRect(454,698,362*amount,9);
    text(ctx,active?`${s.stormTime.toFixed(1)}s`:`${Math.floor(s.storm)}%`,836,699,17,'#a1ffe0',900);
    text(ctx,`GRAZES ${s.grazes}   /   KILLS ${s.kills}`,1255,684,12,'#d0dbea',800,'right');
    text(ctx,`RIFT BREAKS ${s.storms}   /   RETURNED ${s.returned}`,1255,705,10,'#7caaa9',700,'right');
    if(s.damageTimer>0){panel(ctx,430,602,420,40,'#3b1022ed','#ff6a8b');text(ctx,`${s.hitReason} · ${s.lives} ${s.lives===1?'LIFE':'LIVES'} LEFT`,640,622,16,'#ffd3dd',900,'center');}
  }
  function drawTitle(s,best){
    drawBackground(s);drawEntities(s,false);ctx.fillStyle='#060b19b8';ctx.fillRect(0,0,1280,720);
    panel(ctx,78,72,1124,568,'#081121f5','#4f8398');
    text(ctx,'R I F T   D E F E N D E R   /   S A L V A G E   R U N',640,106,14,'#a3e9e5',800,'center');
    ctx.save();ctx.shadowColor='#ff5b9b';ctx.shadowBlur=26;text(ctx,'VOIDSTORM',640,156,83,'#ff6da4',950,'center');ctx.restore();
    text(ctx,'REAPER → CITADEL → WARDEN   ·   6 REFITS   ·   7 PICKUPS',640,211,16,'#b3fff0',900,'center');
    drawModeCards(ctx,s.selectedMode);
    drawHullCards(ctx,s.selectedHull);
    text(ctx,'TAB / CLICK MODE    ·    1 / 2 / 3 OR ← → HULL',640,548,13,'#a8bdd1',700,'center');
    panel(ctx,390,574,500,46,'#d1ffe7','#aaffdf');text(ctx,'SPACE / ENTER / CLICK TO LAUNCH',640,597,19,'#0b2736',900,'center');
    text(ctx,'MOVE WASD / ARROWS / MOUSE    AUTO-FIRE    BOMB SPACE / B / CLICK    P PAUSE    M MUTE',640,666,13,'#a1b8cd',700,'center');
    text(ctx,`3 LIVES  ·  GRAZE → RIFT BREAK  ·  DEFEAT BOSS → REFIT${best?`  ·  BEST ${best}`:''}`,640,694,12,'#7395b0',700,'center');
  }
  function drawOver(s,best){
    drawBackground(s);drawEntities(s,false);ctx.fillStyle='#060b19bb';ctx.fillRect(0,0,1280,720);
    panel(ctx,260,100,760,516,'#0a1223f5','#a75880');
    text(ctx,'V O I D S T O R M   /   F L I G H T   R E C O R D',640,137,15,'#8dc3d0',800,'center');
    text(ctx,s.timeExpired?'BLITZ COMPLETE':'GAME OVER',640,206,s.timeExpired?58:68,'#ff779f',950,'center');
    text(ctx,`${modeFor(s).name} ×${modeFor(s).multiplier} / ${hullFor(s).name} / ${s.hitReason||'VANGUARD LOST'}`,640,260,15,'#ffb8c6',800,'center');
    text(ctx,'FINAL SCORE',640,309,16,'#94abc5',800,'center');
    text(ctx,String(s.score).padStart(7,'0'),640,366,79,'#f2fbff',950,'center');
    text(ctx,s.score>=best?'NEW SECTOR RECORD':`BEST ${best}`,640,423,17,'#ffdc85',900,'center');
    const stats=[[380,'WAVE',String(s.wave).padStart(2,'0')],[550,'KILLS',s.kills],[730,'GRAZES',s.grazes],[900,'BOSSES',s.bossesDown]];
    for(const[x,k,v]of stats){text(ctx,k,x,470,11,'#8caac2',800,'center');text(ctx,String(v),x,500,30,'#c7fff0',900,'center');}
    text(ctx,`${s.refitsTaken} REFITS INSTALLED   ·   ${s.wavesCleared} WAVES CLEARED   ·   ${s.splits} SPLITTERS BROKEN`,640,540,14,'#b1d9cd',800,'center');
    text(ctx,`STASIS ${s.stasisTaken} / FLUX ${s.fluxTaken}   ·   RIFT BREAKS ${s.storms}   ·   REAPER ${s.bossesDown-s.citadelsDown-s.wardensDown} / CITADEL ${s.citadelsDown} / WARDEN ${s.wardensDown}`,640,559,10,'#8aaeb9',700,'center');
    panel(ctx,390,568,500,52,'#d1ffe7','#aaffdf');text(ctx,'SPACE / CLICK  ·  FLY AGAIN',640,594,20,'#0b2736',900,'center');
    text(ctx,'H  ·  RETURN TO HANGAR / CHANGE HULL',640,645,13,'#b7cddd',800,'center');
  }
  return {draw(s,screen,best){
    ctx.save();
    if(s.shake>.5&&screen===SCREEN_PLAY)ctx.translate(Math.sin(s.time*83)*s.shake*.3,Math.cos(s.time*71)*s.shake*.3);
    if(screen===SCREEN_TITLE)drawTitle(s,best);
    else if(screen===SCREEN_OVER)drawOver(s,best);
    else{
      drawBackground(s);drawEntities(s);drawHud(s,best);
      if(screen===SCREEN_REFIT)drawRefit(ctx,s);
      if(screen===SCREEN_PAUSED){ctx.fillStyle='#060b19bd';ctx.fillRect(0,0,1280,720);panel(ctx,410,270,460,180,'#0c1931','#6edbce');text(ctx,'PAUSED',640,330,54,'#efffff',900,'center');text(ctx,'P / SPACE / CLICK TO RESUME',640,398,16,'#9ed3d8',700,'center');}
    }
    if(s.flash>0&&screen===SCREEN_PLAY){ctx.fillStyle=`rgba(255,100,130,${s.flash*.24})`;ctx.fillRect(0,0,1280,720);}
    ctx.restore();
  }};
}
