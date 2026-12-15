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

// Shared navigation math, independent of WebXR and Three.js.
export function stickAxes(axes){
 const a=axes||[];const i=a.length>=4?2:0;
 const axis=v=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
 return [axis(a[i]),axis(a[i+1])];
}

export function walkingVector(x,z,dead=.16){
 const m=Math.hypot(x,z);if(m<=dead)return [0,0];
 const gain=Math.min(1,(m-dead)/(1-dead))/m;
 return [x*gain,z*gain];
}

export function safeStep(x,z,dx,dz,bounds,obstacles,radius=.28){
 const penetration=(x,z)=>{
  let p=Math.max(0,Math.abs(x)-bounds.x)+Math.max(0,Math.abs(z)-bounds.z);
  for(const o of obstacles){const a=o.rx+radius-Math.abs(x-o.x),b=o.rz+radius-Math.abs(z-o.z);if(a>0&&b>0)p+=Math.min(a,b);}
  return p;
 };
 const allowed=(nx,nz)=>{const next=penetration(nx,nz),old=penetration(x,z);return next===0||next<old-1e-7;};
 if(allowed(x+dx,z))x+=dx;
 if(allowed(x,z+dz))z+=dz;
 return [x,z];
}

// Candidate viewing spots, ordered by proximity and unobstructed floor space.
export function inspectionSpot(x,z,nx,nz,clear,sculpture=false){
 const mag=Math.hypot(nx,nz);if(!Number.isFinite(mag)||mag<.001)return null;
 nx/=mag;nz/=mag;
 // Wall art stays on the inward-facing side. Sculptures allow alternative sides.
 const angles=sculpture?[0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI]:[0,.18,-.18,.35,-.35];
 const distances=sculpture?[2.35,2.7,3.1,3.6]:[1.25,1.55,1.9,2.3,2.8];
 for(const d of distances)for(const angle of angles){
  const vx=nx*Math.cos(angle)-nz*Math.sin(angle),vz=nx*Math.sin(angle)+nz*Math.cos(angle);
  const px=x+vx*d,pz=z+vz*d;
  if(clear(px,pz))return {x:px,z:pz,heading:Math.atan2(vx,vz)};
 }
 return null;
}
