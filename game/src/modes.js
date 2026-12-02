// Two launch rulesets. Refit decisions and pause never spend the rush clock.
export const MODES=[
  {id:'endless',name:'ENDLESS',detail:'SURVIVE · ROTATING BOSSES · ×1 SCORE',multiplier:1,duration:0,spawnScale:1},
  {id:'blitz',name:'BLITZ',detail:'120 SECOND RUSH · ×2 ALL SCORE',multiplier:2,duration:120,spawnScale:.72},
];
export function modeFor(s){return MODES.find(m=>m.id===s.mode)||MODES[0];}
export function modeAtPoint(x,y){return y>=231&&y<=282?(x>=134&&x<=628?0:x>=652&&x<=1146?1:-1):-1;}
export function clockLabel(seconds){const n=Math.max(0,Math.ceil(seconds));return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}
export function bestKey(mode){return `voidstorm-best-v6-${mode==='blitz'?'blitz':'endless'}`;}
