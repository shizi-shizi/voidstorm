// Three real encounters rotate every third wave: Reaper, Citadel, Warden.
import { createRift, riftTargets, stepRift, hitRift } from './rift.js';
import { createCitadel, citadelTargets, stepCitadel, hitCitadel } from './citadel.js';
import { createWarden, wardenTargets, stepWarden, hitWarden } from './warden.js';
const encounters={citadel:[citadelTargets,stepCitadel,hitCitadel],warden:[wardenTargets,stepWarden,hitWarden],reaper:[riftTargets,stepRift,hitRift]};
export function createBoss(wave){return [createRift,createCitadel,createWarden][(Math.floor(wave/3)-1)%3](wave);}
export function bossTargets(b){return encounters[b?.kind||'reaper'][0](b);}
export function stepBoss(s,...args){return encounters[s.rift?.kind||'reaper'][1](s,...args);}
export function hitBoss(s,...args){return encounters[s.rift?.kind||'reaper'][2](s,...args);}
