// ORBITAL WARDEN: a hollow rotor, an orbiting drive and expanding pulse rings.
// Every pulse locks a broad escape notch before it expands. No shutter/core.
import { offerRefit } from './refit.js';
const TAU = Math.PI * 2;
export const WARDEN_Y=320;
export function createWarden(wave) {
  const hp = Math.round(300 * (1 + Math.floor((wave - 9) / 9) * .25));
  return { kind:'warden', name:'ORBITAL WARDEN', x:640, y:-220, age:0,
    hp, maxHp:hp, nodes:[], phase:'orbit', flash:0, angle:Math.PI/2,
    drive:{x:640,y:-65,radius:38}, pulses:[], pulseClock:2, fireTimer:1, lasers:[] };
}
export function wardenTargets(b) { return b && b.y >= 230 ? [b.drive] : []; }
export function pulseDanger(pulse, x, y, margin = 0) {
  if (pulse.age < 1.15 || Math.abs(Math.hypot(x-pulse.x,y-pulse.y)-pulse.radius)>18+margin) return false;
  const angle = Math.atan2(y-pulse.y,x-pulse.x);
  const delta = Math.atan2(Math.sin(angle-pulse.gap),Math.cos(angle-pulse.gap));
  return Math.abs(delta)>pulse.notch/2;
}
export function stepWarden(s, dt, emit, burst, cue) {
  const b=s.rift; b.age+=dt; b.y=Math.min(WARDEN_Y,b.y+145*dt);
  b.flash=Math.max(0,b.flash-dt*5);
  b.angle+=dt*(b.phase==='collapse'?.75:.48);
  b.drive.x=b.x+Math.cos(b.angle)*158; b.drive.y=b.y+Math.sin(b.angle)*158;
  if(b.y<WARDEN_Y)return;
  if(b.phase==='orbit'&&b.hp<=b.maxHp*.5){
    b.phase='collapse';s.banner='WARDEN COLLAPSE · FASTER ORBIT';s.bannerTimer=2;
    s.shake=8;burst(b.x,b.y,'#ffce83',55,300);cue();
  }
  b.fireTimer-=dt;
  if(b.fireTimer<=0){
    b.fireTimer=b.phase==='collapse'?1.15:1.65;
    // Three rotating turrets leave readable, separated projectile lanes.
    for(let i=0;i<3;i++){
      const a=b.angle+i*TAU/3,x=b.x+Math.cos(a)*183,y=b.y+Math.sin(a)*183;
      const aim=Math.atan2(s.player.y-y,s.player.x-x);
      for(const offset of [-.17,.17])emit(x,y,Math.cos(aim+offset)*155,Math.sin(aim+offset)*155,'#ffb36b');
    }
  }
  b.pulseClock+=dt;
  if(b.pulseClock>5.8){
    b.pulseClock=0;
    b.pulses.push({x:b.x,y:b.y,radius:188,age:0,gap:Math.atan2(s.player.y-b.y,s.player.x-b.x),notch:1.05});
  }
  for(const pulse of b.pulses){
    pulse.age+=dt;
    if(pulse.age>=1.15)pulse.radius+=145*dt;
    if(pulseDanger(pulse,s.player.x,s.player.y,11)){
      s.pendingHit=true;s.pendingReason='WARDEN PULSE';
    }
  }
  b.pulses=b.pulses.filter(p=>p.radius<1000);
}
export function hitWarden(s,x,y,radius,damage,burst,reward){
  const b=s.rift;
  if(!wardenTargets(b).some(t=>Math.hypot(t.x-x,t.y-y)<=t.radius+radius))return false;
  b.hp-=damage;b.flash=1;s.comboTimer=4;
  if(b.hp<=0){
    s.score+=15000*s.combo;s.bossesDown++;s.wardensDown++;
    s.rift=null;offerRefit(s);s.banner='ORBITAL WARDEN DESTROYED';s.bannerTimer=2.5;
    s.shake=18;s.flash=.3;burst(b.x,b.y,'#ffd28a',100,520);reward();
  }
  return true;
}
