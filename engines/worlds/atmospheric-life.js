import * as T from 'three';
const TAU=2*Math.PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const LIFE_BUDGET={particles:384,organisms:6,rates:[0,12,18,24],counts:[0,96,224,384],forms:[0,2,4,6]};
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
export function lifeSeeds(mode){
 const rand=rng(37219+mode*1709),particles=[],organisms=[];
 for(let i=0;i<LIFE_BUDGET.particles;i++){
  particles.push({a:rand()*TAU,r:4+rand()*24,y:4.3+rand()*15,phase:rand()*TAU,speed:.012+rand()*.025,amp:.3+rand()*.65,color:rand()});
 }
 for(let i=0;i<LIFE_BUDGET.organisms;i++)organisms.push({a:TAU*i/6+mode*.17,r:7.1+i%2*2.1,y:5.1+(i%3)*1.4,phase:rand()*TAU,speed:.018+rand()*.022,scale:.68+rand()*.31});
 return {particles,organisms};
}
export function particlePoint(p,t,mode){
 const a=p.a+p.speed*t*(mode===1?-1:1);
 const r=p.r+.65*Math.sin(p.phase+t*.09);
 return [r*Math.cos(a),p.y+p.amp*Math.sin(p.phase+t*.17),r*Math.sin(a)];
}
export function organismPose(p,t,mode){
 const a=p.a+p.speed*t*(mode===1?-1:1),r=p.r+.5*Math.sin(t*.1+p.phase);
 return {x:r*Math.cos(a),y:p.y+.48*Math.sin(t*.17+p.phase),z:r*Math.sin(a),rx:.23*Math.sin(t*.16+p.phase),ry:a+.3*Math.sin(t*.11+p.phase),rz:.19*Math.cos(t*.13+p.phase)};
}
export function organismGeometry(mode,index){
 const positions=[],tones=[];
 const phase=index*.64;
 function point(t,k){
  const a=t*TAU,b=k*TAU/5+phase;
  if(mode===0){
   const r=.65+.20*Math.cos(5*a+b);
   return [r*Math.cos(a+b),.42*Math.sin(3*a+b),r*Math.sin(a+b)];
  }
  if(mode===1){
   const r=.58+.27*Math.cos(4*a+b);
   return [r*Math.cos(a),.50*Math.sin(2*a+b),r*Math.sin(a)];
  }
  const r=.64+.18*Math.sin(3*a+b);
  return [r*Math.cos(a+b),.26*Math.sin(a*4+b)+.16*Math.cos(b),r*Math.sin(a+b)];
 }
 for(let k=0;k<5;k++)for(let j=0;j<72;j++){
  positions.push(...point(j/72,k),...point((j+1)/72,k));
  tones.push((k/5+j/72*.45)%1,(k/5+(j+1)/72*.45)%1);
 }
 return {positions,tones};
}
function colored(tones,palette){
 const p=palette.map(v=>new T.Color(v)),out=new Float32Array(tones.length*3),c=new T.Color();
 for(let i=0;i<tones.length;i++){const x=clamp(tones[i],0,1)*(p.length-1),k=Math.min(p.length-2,Math.floor(x));c.copy(p[k]).lerp(p[k+1],x-k);out.set([c.r,c.g,c.b],i*3)}
 return out;
}
function glowTexture(){
 const n=32,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2)),i=(y*n+x)*4;
  data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*Math.max(0,1-r)**2);
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
export function lifeClock(){return {time:0,elapsed:0,level:-1}}
export function stepLife(s,dt,level){
 level=clamp(Math.floor(Number(level)||0),0,3);const changed=s.level!==level;s.level=level;
 if(!level){s.elapsed=0;return changed}
 s.elapsed+=clamp(Number(dt)||0,0,.05);
 if(!changed&&s.elapsed<1/LIFE_BUDGET.rates[level])return false;
 s.time+=s.elapsed;s.elapsed=0;return true;
}
export function buildLife(group,w){
 const root=new T.Group();group.add(root);
 const seeds=lifeSeeds(w.mode),clock=lifeClock(),g=new T.BufferGeometry(),positions=new Float32Array(seeds.particles.length*3);
 const attr=new T.BufferAttribute(positions,3);attr.setUsage(T.DynamicDrawUsage);g.setAttribute('position',attr);
 g.setAttribute('color',new T.BufferAttribute(colored(seeds.particles.map(p=>p.color),w.palette),3));
 const particleMaterial=new T.PointsMaterial({size:.19,map:glowTexture(),vertexColors:true,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});
 const points=new T.Points(g,particleMaterial);points.frustumCulled=false;root.add(points);
 const forms=[];
 const formMaterial=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.74,depthWrite:false});
 for(let i=0;i<seeds.organisms.length;i++){
  const d=organismGeometry(w.mode,i),geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(d.positions,3));geo.setAttribute('color',new T.BufferAttribute(colored(d.tones,w.palette),3));
  const mesh=new T.LineSegments(geo,formMaterial);mesh.scale.setScalar(seeds.organisms[i].scale);root.add(mesh);forms.push(mesh);
 }
 function apply(){
  const level=clock.level,count=LIFE_BUDGET.counts[level];
  root.visible=level>0;g.setDrawRange(0,count);
  for(let i=0;i<count;i++){const p=seeds.particles[i],a=p.a+p.speed*clock.time*(w.mode===1?-1:1),r=p.r+.65*Math.sin(p.phase+clock.time*.09);
   positions[i*3]=r*Math.cos(a);positions[i*3+1]=p.y+p.amp*Math.sin(p.phase+clock.time*.17);positions[i*3+2]=r*Math.sin(a)}
  attr.needsUpdate=true;
  for(let i=0;i<forms.length;i++){
   const mesh=forms[i];mesh.visible=i<LIFE_BUDGET.forms[level];if(!mesh.visible)continue;
   const p=organismPose(seeds.organisms[i],clock.time,w.mode);mesh.position.set(p.x,p.y,p.z);mesh.rotation.set(p.rx,p.ry,p.rz);
  }
 }
 stepLife(clock,0,2);apply();
 return {root,points,forms,update(dt,level){if(stepLife(clock,dt,level))apply()}};
}
