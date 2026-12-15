import * as T from 'three';
import {opticalKernels} from './kernels.js';
const vertex='void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const fragment=`precision highp float;
out vec4 fragColor;
${opticalKernels}
vec3 museumLinear(vec3 c){c=clamp(c,0.,1.);return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
void main(){
 vec2 p=(gl_FragCoord.xy-0.5*u_resolution)/min(u_resolution.x,u_resolution.y);
 vec3 c=u_engine==0?neonGhost(p):u_engine==1?phaseDefect(p):boundaryBoil(p);
 fragColor=vec4(museumLinear(c),1.);
}`;
const base={
 ghost:{shape:1,density:13,size:.255,lobes:6,warp:.58,gap:.049,vibe:.032,frequency:3,boil:3,speed:0,colorMap:0,motion:.82},
 vortex:{shape:0,density:18,size:.275,lobes:6,warp:.45,gap:.03,vibe:.028,frequency:3.2,boil:3,speed:1,colorMap:1,motion:.75},
 boundary:{shape:1,density:18,size:.29,lobes:6,warp:.33,gap:.039,vibe:.030,frequency:24,boil:2,speed:2,colorMap:0,motion:.66}
};
const paletteRGB=hex=>{const n=parseInt(hex.slice(1),16);return new T.Vector3(((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255)};
export const opticalAdapter={
 create(def){
  const recipe=def.recipe,p={...base[recipe.kernel],...recipe.params};
  const nodes=(recipe.nodes||[[-.17,.12],[.19,-.12]]).map(n=>new T.Vector2(...n));
  const uniforms={u_resolution:{value:new T.Vector2(256,256)},u_palette:{value:recipe.palette.map(paletteRGB)},u_engine:{value:{ghost:0,vortex:1,boundary:2}[recipe.kernel]},u_mode:{value:recipe.mode??2},u_truth:{value:0},u_link:{value:0},u_linkStrength:{value:.5},u_time:{value:0},u_glow:{value:0},u_charge1:{value:recipe.charges?.[0]??1},u_charge2:{value:recipe.charges?.[1]??-1},u_seed:{value:recipe.seed??1.37},u_vortex1:{value:nodes[0].clone()},u_vortex2:{value:nodes[1].clone()}};
  for(const [k,v] of Object.entries(p))uniforms['u_'+k]={value:v};
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,glslVersion:T.GLSL3,depthTest:false,depthWrite:false,toneMapped:false});
  return {material,uniforms,nodes,selected:-1,aspect:def.aspect,epoch:null,kernel:recipe.kernel};
 },
 resize(state,w,h){state.uniforms.u_resolution.value.set(w,h)},
 update(state,time){if(state.epoch===null)state.epoch=time;state.uniforms.u_time.value=((time-state.epoch)*Math.PI*2/8)%(Math.PI*2)},
 input(state,event){
  if(state.kernel!=='vortex')return;
  if(event.type==='end'){state.selected=-1;return}
  if(!event.uv)return;
  const a=state.aspect,x=(event.uv.x-.5)*Math.max(1,a),y=(event.uv.y-.5)*Math.max(1,1/a);
  const u=state.uniforms,v=[u.u_vortex1.value,u.u_vortex2.value];
  if(event.type==='start')state.selected=(v[0].x-x)**2+(v[0].y-y)**2<=(v[1].x-x)**2+(v[1].y-y)**2?0:1;
  if(state.selected>=0)v[state.selected].set(Math.max(-.48,Math.min(.48,x)),Math.max(-.48,Math.min(.48,y)));
 },
 reset(state){state.uniforms.u_vortex1.value.copy(state.nodes[0]);state.uniforms.u_vortex2.value.copy(state.nodes[1]);state.selected=-1;state.epoch=null;state.uniforms.u_time.value=0},
 dispose(state){state.material.dispose()}
};
