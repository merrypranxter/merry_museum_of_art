// Fixed observation locations on the walkable platform. No camera or height
// changes are attached to these locations; the visitor stays in control.
export const OBSERVATION_NAMES=[
 ['Harmonic Stillpoint','The Listening Arc','Chromatic Perch'],
 ['The Quiet Phyllotaxis','Axiomatic Refuge','The Symmetry Nook'],
 ['A Small Eternity','The Drift Observatory','The Unhurried Horizon']
];
export function observationLayout(mode){
 const names=OBSERVATION_NAMES[mode];if(!names)return [];
 return [
  {x:-7,z:2,bx:-8.65,bz:2,rot:Math.PI/2,rx:.43,rz:1.2},
  {x:7,z:2,bx:8.65,bz:2,rot:-Math.PI/2,rx:.43,rz:1.2},
  {x:0,z:-7,bx:0,bz:-8.65,rot:0,rx:1.2,rz:.43}
 ].map((p,i)=>({...p,id:'view-'+i,title:names[i]}));
}
export function observationDestination(spot,clearPoint){
 if(!spot||!Number.isFinite(spot.x)||!Number.isFinite(spot.z)||!clearPoint(spot.x,spot.z))return null;
 return {x:spot.x,z:spot.z};
}
