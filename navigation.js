// Door approach is independent of controller raycasting. The visitor must
// deliberately move toward the doorway, within its central threshold.
export function approachDoor(doors,x,z,dx,dz){
 const motion=Math.hypot(dx,dz);if(motion<1e-5)return null;
 let best=null,score=Infinity;
 for(const d of doors){
  const rx=x-d.x,rz=z-d.z;
  const depth=rx*d.nx+rz*d.nz,lateral=rx*d.nz-rz*d.nx;
  if(depth<-.1||depth>1.2||Math.abs(lateral)>1.12)continue;
  if((dx*d.nx+dz*d.nz)/motion>-.45)continue;
  if(depth<score){score=depth;best=d}
 }
 return best;
}
export function validDestination(id,collections){
 if(id==='atrium')return true;
 if(typeof id!=='string')return false;
 const [key,page,...extra]=id.split('@');
 return !extra.length&&collections.some(c=>c[0]===key)&&(page===undefined||/^\d+$/.test(page));
}
