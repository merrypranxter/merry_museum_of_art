// CPU mesh deformation keeps the displayed surface and controller raycasting
// in agreement. The base mesh is immutable; no remeshing or per-frame allocation.
const TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const RATES=[0,10,15,20];
export function initialMotion(){return {time:0,last:null,energy:0,held:false,point:[0,0,0]}}
export function motionInput(s,event){
 if(event.type==='end'){s.held=false;return}
 if(!Array.isArray(event.point)||event.point.length!==3||!event.point.every(Number.isFinite))return;
 if(event.type==='start'){s.held=true;s.energy=1;}
 if(s.held)s.point=event.point.slice();
}
export function motionTick(s,ms,level){
 if(!level){s.last=null;return false}
 const rate=RATES[clamp(Math.floor(level),1,3)];
 if(s.last===null){s.last=ms;return false}
 if(ms-s.last<1000/rate-1)return false;
 const dt=clamp((ms-s.last)*.001,0,.15);s.last=ms;s.time+=dt;
 s.energy=s.held?Math.min(1,s.energy+dt*2):Math.max(0,s.energy-dt*.42);
 return true;
}
export function measureBase(base){
 let min=Infinity,max=-Infinity;
 for(let i=1;i<base.length;i+=3){min=Math.min(min,base[i]);max=Math.max(max,base[i])}
 return {min,max,height:Math.max(.0001,max-min)};
}
// Three distinct smooth periodic deformation families. Both global and
// touch-driven motion are bounded, and the bottom stays on the pedestal.
export function deformPositions(base,out,extent,s,mode,period=24){
 const t=TAU*s.time/period,a=Math.sin(t),b=Math.sin(t*2),c=Math.cos(t)-1;
 let minY=Infinity,maxY=-Infinity,maxXZ=0;
 for(let i=0;i<base.length;i+=3){
  const x=base[i],y=base[i+1],z=base[i+2],h=(y-extent.min)/extent.height;
  const angle=Math.atan2(z,x),rho=Math.hypot(x,z);
  let twist,radial,dy;
  if(mode===0){twist=.27*a*h+.12*b*Math.sin(h*Math.PI);radial=1+.10*a*Math.cos(h*Math.PI)+.055*b*Math.cos(5*angle);dy=.09*b*Math.sin(h*Math.PI)+.055*c*h;}
  else if(mode===1){twist=.39*a*(h-.5)+.12*b;radial=1+.09*b*Math.sin(3*angle+h*3)+.045*c;dy=.12*a*Math.sin(3*angle+h*2)*Math.sin(Math.PI*h);}
  else{twist=.19*b*h;radial=1+.075*a*Math.sin(5*y+4*angle)+.07*b*Math.cos(rho*5);dy=.105*a*Math.cos(4*x+3*z)*Math.sin(Math.PI*h);}
  if(s.energy>0){
   const d=Math.hypot(x-s.point[0],y-s.point[1],z-s.point[2]);
   const wave=s.energy*Math.exp(-1.75*d)*Math.sin(8*d-2.4*s.time);
   twist+=.12*wave;radial+=.065*wave;dy+=.065*wave;
  }
  const co=Math.cos(twist),si=Math.sin(twist),X=(x*co-z*si)*radial,Z=(x*si+z*co)*radial,Y=y+dy;
  out[i]=X;out[i+1]=Y;out[i+2]=Z;
  minY=Math.min(minY,Y);maxY=Math.max(maxY,Y);maxXZ=Math.max(maxXZ,Math.abs(X),Math.abs(Z));
 }
 const sx=Math.min(1,1.22/Math.max(.001,maxXZ)),sy=Math.min(1,2.5/Math.max(.001,maxY-minY));
 for(let i=0;i<out.length;i+=3){out[i]*=sx;out[i+1]=extent.min+(out[i+1]-minY)*sy;out[i+2]*=sx;}
}
export function createKineticMotion(mesh,def){
 const g=mesh.geometry,p=g.attributes.position,base=p.array.slice(),extent=measureBase(base),state=initialMotion();
 const mode=def.recipe.skinMode??0,period=[24,32,28][mode]||28;
 // Original positions and normals restored exactly on reset.
 const normal=g.attributes.normal,baseNormal=normal?.array.slice();
 function refresh(){p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()}
 return {
  update(ms,level){if(motionTick(state,ms,level)){deformPositions(base,p.array,extent,state,mode,period);refresh()}},
  input(event){if(def.interactive)motionInput(state,event)},
  pause(){state.last=null;state.held=false},
  reset(){Object.assign(state,initialMotion());p.array.set(base);p.needsUpdate=true;if(normal&&baseNormal){normal.array.set(baseNormal);normal.needsUpdate=true}else g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()}
 };
}
