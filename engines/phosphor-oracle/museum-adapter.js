import * as T from 'three';
import {Garden} from './garden.js';
import {anatomyGLSL,anatomyDefaults,anatomyModes,anatomyLayouts,anatomyPhase} from './anatomy-lab.js';
import {prismGLSL,prismDefaults,prismModes,prismPhase} from './prism-lab.js';
import {spectralLib,glyphLib} from './spectral-kernels.js';

// A deliberately bounded museum host for the original Garden ecology.
// The source application's avalanche, colony, symbiont and history layers are not replicated.
export function createGardenHost(recipe,n=24){
 const count=n*n;
 const w={n,s:{law:recipe.law||'quantum',regrowth:.45,aggression:.7,collapseRate:2,patch:2,bias:.65,coupling:.35,radius:2,species:1},state:recipe.seed>>>0||1,
 energy:new Float32Array(count),delta:new Float32Array(count),memory:new Float32Array(count),genes:new Uint8Array(count),locked:new Uint8Array(count),
 rand(){let x=this.state;x^=x<<13;x^=x>>>17;x^=x<<5;this.state=x>>>0;return this.state/4294967296}};
 for(let i=0;i<count;i++){w.energy[i]=w.rand()*3.9;w.genes[i]=Math.floor(w.rand()*16);w.memory[i]=w.rand()*.25}
 w.garden=new Garden(w);if(w.s.law==='quantum')w.garden.seedQuantum();
 return w;
}
export function stepGardenHost(w){
 // Small, bounded sandpile host using the source toppling rule (threshold 4,
 // four neighbors, capped at five topplings); optional source labs are absent.
 const n=w.n,e=w.energy,d=w.delta;for(let j=0;j<8;j++)e[Math.floor(w.rand()*e.length)]+=1;
 d.fill(0);
 for(let k=0;k<e.length;k++){
  w.memory[k]*=.94;
  if(e[k]<4)continue;const a=Math.min(5,Math.floor(e[k]/4)),x=k%n,y=k/n|0;
  d[k]-=4*a;for(const j of [x>0?k-1:-1,x<n-1?k+1:-1,y>0?k-n:-1,y<n-1?k+n:-1])if(j>=0)d[j]+=a;
  w.memory[k]=Math.min(1,w.memory[k]+.23*a);
 }
 for(let k=0;k<e.length;k++)e[k]+=d[k];
 w.garden.step();
}
export function writeGarden(w,bytes){
 for(let k=0;k<w.genes.length;k++){let i=k*4;
  bytes[i]=Math.min(255,Math.round(w.energy[k]*25.5));bytes[i+1]=Math.round(w.memory[k]*255);
  bytes[i+2]=w.genes[k]*17;bytes[i+3]=Math.round(w.garden.nutrient[k]*255);
 }
}
const vertex='out vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const header=`precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;
uniform vec2 res;
uniform sampler2D hostTex;
uniform float n,ink,museumTime,hostMix;
uniform vec3 hostColors[5];
`+spectralLib+glyphLib;
const hostGLSL=`
vec3 museumHost(vec2 uvp){
 vec2 p=uvp*n;ivec2 cell=ivec2(clamp(floor(p),vec2(0.),vec2(n-1.)));
 vec2 local=fract(p);vec4 data=texelFetch(hostTex,cell,0);
 float e=data.r,m=data.g;int gene=int(floor(data.b*15.+.5));
 vec3 pigment=mix(hostColors[gene%5],spectralColor(400.+mod(e*300.+float(gene)*19.+museumTime*12.,300.)),.42);
 vec3 oil=thinFilm(120.+480.*data.a+e*360.+m*220.);
 vec3 lab=linear_to_oklab(srgb_to_linear(clamp(pigment,0.,1.)));
 lab.x=.30+.34*e+.15*m;lab.yz*=1.12;
 vec3 bg=clamp(linear_to_srgb(oklab_to_linear(lab)),0.,1.);
 float mark=glyph(local,gene,1+gene%9,e);
 vec3 col=mix(bg,clamp(mix(pigment,oil,.4)*(1.1+.5*e)+.07,0.,1.),mark*(.55+.45*ink));
 return mix(hostColors[0]*.14,col,hostMix);
}
`;
const finish='outColor=vec4(srgb_to_linear(clamp(col,0.,1.)),1.);';
const anatomyFrag=header+hostGLSL+anatomyGLSL+'\nvoid main(){vec3 host=museumHost(vUv);vec3 col=applyAnatomy(host,vUv);'+finish+'}';
const prismFrag=header+hostGLSL+prismGLSL+'\nvoid main(){vec3 host=museumHost(vUv);vec3 col=applyChimeric(host,host,vUv);'+finish+'}';
const rgb=hex=>{const n=parseInt(hex.slice(1),16);return new T.Vector3(((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255)};
const clamp=x=>Math.max(0,Math.min(1,x));
export const oracleAdapter={
 create(def){
  const recipe=def.recipe,isPrism=recipe.lab==='prism',prefix=isPrism?'prism':'anatomy';
  const settings={...(isPrism?prismDefaults:anatomyDefaults),...recipe.settings};
  if(isPrism)settings.prismFatigue=0; // no simulated optical history
  const world=createGardenHost(recipe),data=new Uint8Array(world.n*world.n*4);writeGarden(world,data);
  const tex=new T.DataTexture(data,world.n,world.n,T.RGBAFormat,T.UnsignedByteType);
  tex.colorSpace=T.NoColorSpace;tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
  const palette=recipe.palette.map(rgb),uniforms={res:{value:new T.Vector2(256,256)},hostTex:{value:tex},n:{value:world.n},ink:{value:.65},museumTime:{value:0},hostMix:{value:recipe.hostMix??.38},hostColors:{value:palette}};
  for(const [k,v] of Object.entries(settings))if(typeof v==='number')uniforms[k]={value:v};
  uniforms[prefix+'Mode']={value:(isPrism?prismModes:anatomyModes).indexOf(settings[prefix+'Mode'])};
  uniforms[prefix+'Phase']={value:0};uniforms[prefix+'Colors']={value:palette};
  if(!isPrism)uniforms.anatomyLayout={value:anatomyLayouts.indexOf(settings.anatomyLayout)};
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:isPrism?prismFrag:anatomyFrag,glslVersion:T.GLSL3,depthTest:false,depthWrite:false,toneMapped:false});
  return {material,uniforms,settings,prefix,isPrism,world,tex,data,recipe,interactive:def.interactive===true,gesture:false,epoch:null,last:null,simClock:0,opticalTime:0};
 },
 resize(s,w,h){s.uniforms.res.value.set(w,h)},
 update(s,time){
  if(s.epoch===null){s.epoch=time;s.last=time}
  const dt=Math.max(0,Math.min(.25,time-s.last));s.last=time;s.opticalTime+=dt;s.simClock+=dt;
  // No catch-up burst when a visitor returns to a previously inactive artwork.
  if(s.simClock>=.25){s.simClock%=.25;stepGardenHost(s.world);writeGarden(s.world,s.data);s.tex.needsUpdate=true}
  s.uniforms.museumTime.value=s.opticalTime;
  s.uniforms[s.prefix+'Phase'].value=(s.isPrism?prismPhase:anatomyPhase)(s.settings,s.opticalTime);
 },
 input(s,e){
  if(!s.interactive)return;if(e.type==='end'){s.gesture=false;return}if(e.type==='start')s.gesture=true;
  if(!s.gesture||!e.uv)return;
  s.uniforms[s.prefix+'Warp'].value=clamp(e.uv.x);
  s.uniforms[s.prefix+'Scale'].value=.6+clamp(e.uv.y)*1.8;
 },
 reset(s){
  s.world=createGardenHost(s.recipe);writeGarden(s.world,s.data);s.tex.needsUpdate=true;
  for(const k of ['Warp','Scale'])s.uniforms[s.prefix+k].value=s.settings[s.prefix+k];
  s.epoch=s.last=null;s.simClock=s.opticalTime=0;s.uniforms.museumTime.value=s.uniforms[s.prefix+'Phase'].value=0;s.gesture=false;
 },
 dispose(s){s.material.dispose();s.tex.dispose()}
};
