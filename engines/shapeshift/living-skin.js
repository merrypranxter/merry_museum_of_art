import * as T from 'three';

// All coordinates are in sculpture-local space. No UV seam, texture allocation,
// vertex displacement, feedback target, or separate WebGL context is needed.
const vertex=`
varying vec3 vLocal,vNormal,vWorld,vWorldNormal;
void main(){
 vLocal=position;vNormal=normal;
 vec4 world=modelMatrix*vec4(position,1.);
 vWorld=world.xyz;vWorldNormal=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragment=`
varying vec3 vLocal,vNormal,vWorld,vWorldNormal;
uniform vec3 uPalette[5],uTouch;
uniform float uTime,uMode,uPhase,uEnergy;
vec3 pigment(float v){
 float t=clamp(v,0.,.99999)*4.;
 vec3 a=mix(uPalette[0],uPalette[1],clamp(t,0.,1.));
 a=mix(a,uPalette[2],clamp(t-1.,0.,1.));
 a=mix(a,uPalette[3],clamp(t-2.,0.,1.));
 return mix(a,uPalette[4],clamp(t-3.,0.,1.));
}
void main(){
 vec3 p=vLocal;
 float t=uTime*.55+uPhase;
 float d=length(p-uTouch);
 float ripple=uEnergy*sin(14.*d-4.*uTime)*exp(-2.3*d);
 float f;
 if(uMode<.5){
  f=sin(4.4*p.x+2.8*p.y+2.3*p.z+1.6*sin(5.*p.z-3.*p.y+t)+.7*cos(7.*p.x+2.*p.y-t));
 }else if(uMode<1.5){
  f=sin(8.*length(p.xz)+4.*p.y+2.*sin(atan(p.z,p.x)*5.+t)+t);
 }else{
  vec3 q=p*5.+vec3(sin(t),cos(t*.7),sin(t*.5));
  f=sin(q.x)*cos(q.y)+sin(q.y)*cos(q.z)+sin(q.z)*cos(q.x);
 }
 vec3 c=pigment(.5+.5*sin(f*1.5+t*.55+ripple));
 vec3 n=normalize(vWorldNormal)*(gl_FrontFacing?1.:-1.);
 vec3 viewDir=normalize(cameraPosition-vWorld);
 vec3 light=normalize(vec3(-.6,1.,.7));
 float diffuse=.48+.52*max(dot(n,light),0.);
 float rim=pow(1.-clamp(abs(dot(n,viewDir)),0.,1.),2.);
 float spec=pow(max(dot(n,normalize(light+viewDir)),0.),22.);
 vec3 rimColor=pigment(.5+.5*cos(3.*dot(normalize(vNormal),normalize(vec3(.3,.6,.8)))+t));
 c=c*diffuse+rimColor*rim*.22+vec3(spec*.32);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
 #include <colorspace_fragment>
}`;
export function initialSkinState(){return {time:0,phase:0,energy:0,touch:[0,0,0],held:false,last:null}}
export function tickSkin(state,ms,level){
 if(!level){state.last=null;return false}
 const interval=1000/([0,15,24,30][Math.min(3,level)]);
 if(state.last===null){state.last=ms;return true}
 if(ms-state.last<interval-1)return false;
 const dt=Math.min(.15,Math.max(0,(ms-state.last)*.001));state.last=ms;state.time+=dt;
 state.energy=state.held?Math.min(1,state.energy+dt*5):Math.max(0,state.energy-dt*.85);
 return true;
}
export function inputSkin(state,event){
 if(event.type==='end'){state.held=false;return}
 if(!event.point||event.point.length!==3||!event.point.every(Number.isFinite))return;
 state.touch=event.point.slice();if(event.type==='start'){state.held=true;state.energy=1;state.phase=(state.phase+.35)%(Math.PI*2)}
}
export function createLivingSkin(def){
 const state=initialSkinState(),colors=def.recipe.palette.map(c=>new T.Color(c));
 const uniforms={uPalette:{value:Array.from({length:5},(_,i)=>colors[Math.min(i,colors.length-1)])},uTouch:{value:new T.Vector3()},uTime:{value:0},uMode:{value:def.recipe.skinMode??0},uPhase:{value:0},uEnergy:{value:0}};
 const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,toneMapped:false});
 function sync(){uniforms.uTime.value=state.time;uniforms.uPhase.value=state.phase;uniforms.uEnergy.value=state.energy;uniforms.uTouch.value.set(...state.touch)}
 return {material,update(ms,level){if(tickSkin(state,ms,level))sync()},pause(){state.last=null;state.held=false},input(event){if(def.interactive){inputSkin(state,event);sync()}},reset(){Object.assign(state,initialSkinState());sync()},dispose(){material.dispose()}};
}
