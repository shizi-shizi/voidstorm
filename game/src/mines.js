// Drifting mines: shoot twice to defuse; amber fuse warns before a radial burst.
// They do not count as escorts, so a missed mine cannot stall a wave.
import { chargeStorm } from './storm.js';
import { stasisActive } from './pickups.js';
export function layMine(s,x,y,vx=0){
  if(s.mines.length>=8)return;
  s.mines.push({x,y,vx,vy:66,age:0,hp:2,flash:0,dead:false});s.minesLaid++;
}
export function stepMines(s,dt,random,emit,burst){
  if(s.wave>=7&&s.waveState==='spawn'){
    s.mineClock-=dt;
    if(s.mineClock<=0){
      s.mineClock=s.rift?.kind==='warden'?3.8:5.2;
      const side=s.minesLaid%2?1:-1;
      layMine(s,s.rift?.kind==='warden'?s.rift.x+side*210:130+random()*1020,
        s.rift?.kind==='warden'?s.rift.y+45:-35,side*22);
    }
  }
  const motion=stasisActive(s)?.35:1;
  for(const m of s.mines){
    m.age+=dt;m.x+=m.vx*dt*motion;m.y+=m.vy*dt*motion;m.flash=Math.max(0,m.flash-dt*7);
    if(m.age>.9&&Math.hypot(m.x-s.player.x,m.y-s.player.y)<35){m.dead=true;s.pendingHit=true;s.pendingReason='DRIFT MINE';}
    if(!m.dead&&m.age>=8.5){
      m.dead=true;burst(m.x,m.y,'#ffb36f',18,180);
      for(let i=0;i<6;i++){const a=i*Math.PI/3;emit(m.x,m.y,Math.cos(a)*135,Math.sin(a)*135,'#ffb36f');}
    }
    if(m.y>690||m.x<25||m.x>1255)m.dead=true;
  }
  s.mines=s.mines.filter(m=>!m.dead);
}
export function hitMine(s,x,y,radius,damage,burst){
  const m=s.mines.find(m=>!m.dead&&Math.hypot(m.x-x,m.y-y)<24+radius);
  if(!m)return false;
  m.hp-=damage;m.flash=1;
  if(m.hp<=0){m.dead=true;s.minesDefused++;s.score+=150*s.combo;chargeStorm(s,4);burst(m.x,m.y,'#ffd58c',16,200);}
  return true;
}
