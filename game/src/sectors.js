// Three-wave sectors give the endless journey readable places and milestones.
export const SECTORS=[
  {name:'SCARLET REACH',colour:'#d797c5',hazard:'SWARM / REAPER'},
  {name:'GLASS EXPANSE',colour:'#afa4ff',hazard:'LATTICE / CITADEL'},
  {name:'CINDER MINEFIELD',colour:'#ffba7b',hazard:'DRIFT MINES / WARDEN'},
  {name:'ECHO VAULT',colour:'#7cddd7',hazard:'ESCALATING SWARM'},
];
export function sectorFor(wave){return SECTORS[Math.floor((Math.max(1,wave)-1)/3)%SECTORS.length];}
export function sectorNumber(wave){return Math.floor((Math.max(1,wave)-1)/3)+1;}
