// Alternate real encounters: Reaper on waves 3/9/15; Citadel on 6/12/18.
import { createRift, riftTargets, stepRift, hitRift } from './rift.js';
import { createCitadel, citadelTargets, stepCitadel, hitCitadel } from './citadel.js';
export function createBoss(wave) { return wave % 6 === 0 ? createCitadel(wave) : createRift(wave); }
export function bossTargets(b) { return b?.kind === 'citadel' ? citadelTargets(b) : riftTargets(b); }
export function stepBoss(state, ...args) { return state.rift?.kind === 'citadel' ? stepCitadel(state, ...args) : stepRift(state, ...args); }
export function hitBoss(state, ...args) { return state.rift?.kind === 'citadel' ? hitCitadel(state, ...args) : hitRift(state, ...args); }
