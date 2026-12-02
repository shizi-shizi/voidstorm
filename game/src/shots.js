// Browser screenshot scenes, reached by applying controls to the real game.
// No spawned props, edited scores, extra lives or invulnerability. A seeded
// pilot searches for a readable instant, then retains that simulation state.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_REFIT } from './render.js';
import { riftTargets } from './rift.js';

export function autopilot(s, lookAhead = 220, chase = true) {
  const p=s.player;
  let target=640;
  const targets=riftTargets(s.rift);
  if(targets.length) target=targets.reduce((a,b)=>Math.abs(a.x-p.x)<Math.abs(b.x-p.x)?a:b).x;
  else if(chase){
    const enemies=s.enemies.filter(e=>e.y>105&&e.y<510);
    if(enemies.length)target=enemies.reduce((a,b)=>a.y>b.y?a:b).x;
  }
  if(lookAhead<60) return {dx:Math.sign(target-p.x),dy:p.y<609?1:0,pointer:null,bomb:false};
  // Evaluate possible routes, accounting for bullet arrival and laser locks.
  let bestX=p.x, bestCost=Infinity, currentDanger=0;
  for(let offset=-240;offset<=240;offset+=30){
    const x=Math.max(70,Math.min(1210,p.x+offset));
    let cost=Math.abs(x-target)*(s.rift?.phase==='core'?.3:.22)+Math.abs(offset)*.012;
    for(const b of s.bullets){
      if(b.friendly||b.dead)continue;
      for(const t of [.12,.32,.6,.85]){
        const nx=p.x+Math.max(-540*t,Math.min(540*t,x-p.x));
        const d=Math.hypot(nx-(b.x+b.vx*t),p.y-(b.y+b.vy*t));
        if(d<65)cost+=(65-d)*(t<.4?2:1);
      }
    }
    for(const e of s.enemies){
      if(e.y>460){const d=Math.hypot(x-e.x,p.y-(e.y+e.speed*.4));if(d<e.radius+65)cost+=(e.radius+65-d)*4;}
    }
    for(const l of s.rift?.lasers||[]){if(l.age<2.6&&Math.abs(x-l.x)<l.width/2+32)cost+=500;}
    if(offset===0)currentDanger=cost;
    if(cost<bestCost){bestCost=cost;bestX=x;}
  }
  return {dx:Math.abs(bestX-p.x)>8?Math.sign(bestX-p.x):0,dy:p.y<604?1:p.y>620?-1:0,pointer:null,
    bomb:p.bombs>0&&p.invuln<=0&&((currentDanger>130&&bestCost>50)||(s.rift&&s.waveAge>18&&s.waveAge%12<STEP&&Math.abs(p.x-target)<150))};
}

export function stageShot(name, world) {
  world.reset(false);
  let bestState=null, bestQuality=-Infinity, ended=false;
  if(!['play','power','core','refit','clear','end'].includes(name)){
    for(let i=0;i<400;i++)world.step(STEP,autopilot(world.state));
    return {screen:SCREEN_TITLE,best:0};
  }
  for(let i=0;i<60*240;i++){
    const s=world.state;
    if (s.refit) {
      if (name === 'refit') return { screen: SCREEN_REFIT, best: s.score };
      world.chooseUpgrade((s.bossesDown - 1) % 3);
    }
    // End shot: fly the same pilot for a run, then stop dodging. Death is
    // actual collision damage; no lives or result fields are fabricated.
    const control=name==='end'&&s.time>120?{dx:0,dy:0,pointer:null,bomb:false}:autopilot(s,220,name!=='play'||s.wave<4);
    const events=world.step(STEP,control);
    if(events&EVENT_OVER){ended=true;break;}
    if(name==='clear'&&s.reward?.kind==='wave'&&s.wave>=4&&s.reward.timer>1.8&&s.reward.timer<2.4&&s.refitsTaken>0&&s.player.invuln<=0){
      return {screen:SCREEN_PLAY,best:s.score};
    }
    if(name==='end')continue;
    const inView=s.enemies.filter(e=>e.y>135&&e.y<610).length;
    const hostile=s.bullets.filter(b=>!b.friendly&&b.y>170&&b.y<650).length;
    const friendly=s.bullets.filter(b=>b.friendly&&b.y>150).length;
    let quality=-Infinity;
    if(name==='play'&&!s.rift&&s.wave>=4&&s.wave<=5&&inView>=8){quality=inView*7+Math.min(hostile,35)*1.5+Math.min(friendly,40)*.4+(s.combo===8?20:0)+(s.stormTime>0?20:0);}
    if(name==='power'&&s.rift?.phase==='reactors'&&s.rift.y>=220&&inView>=4){
      quality=inView*5+Math.min(hostile,85)*.65+(s.stormTime>0?32:0)+(s.rift.lasers.some(l=>l.age>1.3&&l.age<2.5)?45:0)+(s.combo===8?16:0)-Math.abs(s.player.x-640)*.18;
    }
    if(name==='core'&&s.rift?.phase==='core'&&s.rift.hp>20&&s.stormTime>.6){
      const clearSplitters=s.enemies.filter(e=>e.name==='splitter'&&e.x>65&&e.x<1215&&e.y>190&&e.y<530&&
        (e.y>355||Math.abs(e.x-s.rift.x)>350)&&!s.enemies.some(other=>other!==e&&Math.hypot(other.x-e.x,other.y-e.y)<85));
      quality=Math.min(hostile,100)*.9+inView*2+70+(s.combo===8?14:0)+clearSplitters.length*110+(s.refitsTaken>0?20:0);
    }
    if(quality>bestQuality&&s.bannerTimer<.12&&s.flash<.05&&s.player.invuln<=0){bestQuality=quality;bestState=structuredClone(s);}
    // Avoid searching repeat encounters once the first engine is dead.
    if(s.wave>(name==='core'?6:name==='play'||name==='clear'?5:3)&&name!=='end')break;
  }
  if(name==='end')return {screen:ended?SCREEN_OVER:SCREEN_PLAY,best:world.state.score};
  if(!bestState)throw new Error(`No eligible ${name} scene for this seed`);
  Object.assign(world.state,bestState);
  return {screen:ended&&!bestState?SCREEN_OVER:SCREEN_PLAY,best:world.state.score};
}
