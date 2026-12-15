import * as T from 'three';
import {feedbackAdapter} from './engines/shaderslop/feedback-adapter.js';
import {archiveAdapter} from './engines/shaderslop/museum-adapter.js';
import {oracleAdapter} from './engines/phosphor-oracle/museum-adapter.js';
import {candyAdapter} from './engines/more-noise-candy/museum-adapter.js';
import {linoleumAdapter} from './engines/linoleumancy/museum-adapter.js';
import {opticalAdapter} from './engines/optical-liar/museum-adapter.js';
import {moireAdapter,moireSize} from './engines/itsamoire/museum-adapter.js';
import {LEVELS,artworkSize,distanceBand} from './quality.js';

const vertex='varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const studyFragment=`precision mediump float;varying vec2 vUv;uniform float uTime,uKind,uSeed;uniform vec2 uTouch;
vec3 linearRGB(vec3 c){c=clamp(c,0.,1.);return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
void main(){vec2 p=(vUv-.5)*2.;float t=uTime*.35;float r=length(p-uTouch*.35);float a=atan(p.y,p.x);float f;
if(uKind<.5){f=sin(13.*r-6.*a+3.*sin(5.*a+t)+t*3.)+cos(8.*p.x+7.*p.y+t);}
else if(uKind<1.5){vec2 q=p;q.x+=.13*sin(floor(q.y*32.)*15.+floor(t*8.)+uSeed);f=sin(q.x*22.+sin(q.y*27.+t)*2.)+cos(floor(q.y*15.)+t);}
else if(uKind<2.5){vec2 q=p;f=0.;for(int i=0;i<6;i++){q=abs(q)/max(dot(q,q),.18)-vec2(.85,.57);f+=exp(-abs(length(q)-.8)*5.);}f+=.2*sin(t);}
else if(uKind<3.5){float v=sin(p.x*55.+p.y*6.)+sin(p.x*52.-p.y*7.+t);gl_FragColor=vec4(linearRGB(vec3(.5+.45*(2./(1.+exp(-4.*v))-1.))),1.);return;}
else{f=sin(9.*p.x+3.*sin(p.y*8.+t))+sin(10.*p.y+3.*cos(p.x*7.-t))+cos(12.*r-t);}
vec3 c=.5+.5*cos(6.28318*(vec3(.05,.37,.69)+f*.19+uSeed*.11+t*.04));c*=.65+.35*sin(f*3.+t);gl_FragColor=vec4(linearRGB(c),1.);}`;
const adapters={
 'shaderslop-v1':archiveAdapter,
 'shaderslop-feedback-v1':feedbackAdapter,
 'itsamoire-v1':moireAdapter,
 'optical-liar-v1':opticalAdapter,
 'linoleumancy-v1':linoleumAdapter,
 'more-noise-candy-v1':candyAdapter,
 'phosphor-oracle-v1':oracleAdapter,
 'study-v1':{
  create(def){
   const uniforms={uTime:{value:0},uKind:{value:def.kind},uSeed:{value:def.seed},uTouch:{value:new T.Vector2()}};
   const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:studyFragment,depthTest:false,depthWrite:false,toneMapped:false});
   return {material,uniforms};
  },
  update(state,time){state.uniforms.uTime.value=time},
  input(state,event){
   const u=state.uniforms;
   if(event.type==='start')u.uSeed.value+=.17;
   if(event.uv&&(event.type==='start'||event.type==='move'))u.uTouch.value.set(event.uv.x*2-1,event.uv.y*2-1);
  },
  reset(state,def){state.uniforms.uSeed.value=def.seed;state.uniforms.uTouch.value.set(0,0)},
  dispose(state){state.material.dispose()}
 }
};
export function createArtworkEngine(def){
 const adapter=adapters[def.engine];if(!adapter)throw Error('Unsupported shader engine '+def.engine);
 const state=adapter.create(def);
 return {material:state.material,update:t=>adapter.update(state,t),resize:(w,h)=>adapter.resize?.(state,w,h),prepare:r=>adapter.prepare?.(state,r),
  input:event=>adapter.input?.(state,event),reset:()=>adapter.reset?.(state,def),dispose:()=>adapter.dispose(state)};
}
// Exactly one offscreen target and one display material. The renderer's XR
// state is restored even if a shader throws. Only the focused work sees it.
export class ShaderPipeline{
 constructor(renderer){
  this.renderer=renderer;
  this.target=new T.WebGLRenderTarget(256,256,{depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:T.UnsignedByteType});
  this.target.texture.colorSpace=T.LinearSRGBColorSpace;
  this.display=new T.MeshBasicMaterial({map:this.target.texture,toneMapped:false});
  this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-1,1,1,-1,0,2);this.camera.position.z=1;
  this.blank=new T.MeshBasicMaterial({color:0x000000});
  this.quad=new T.Mesh(new T.PlaneGeometry(2,2),this.blank);this.quad.frustumCulled=false;this.scene.add(this.quad);
  this.owner=null;this.last=-Infinity;this.dirty=true;this.width=256;this.height=256;this.band=null;
 }
 // Bake an immutable preview into its own small target, using a fresh engine
 // so visitors' current edits and the shared live target remain untouched.
 bake(exhibit){
  const [w,h]=artworkSize(1,exhibit.aspect,Infinity);
  const target=new T.WebGLRenderTarget(w,h,{depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:T.UnsignedByteType});
  target.texture.colorSpace=T.LinearSRGBColorSpace;
  const r=this.renderer,oldTarget=r.getRenderTarget(),oldXR=r.xr.enabled,oldAuto=r.autoClear;
  const oldFace=r.getActiveCubeFace(),oldMip=r.getActiveMipmapLevel(),oldDebug=r.debug.onShaderError,oldMaterial=this.quad.material;
  let engine=null,compileError=false;
  try{
   engine=createArtworkEngine(exhibit);engine.resize(w,h);engine.update(0);
   r.xr.enabled=false;r.autoClear=true;r.debug.onShaderError=(...args)=>{compileError=true;if(oldDebug)oldDebug(...args);};
   engine.prepare(r);this.quad.material=engine.material;r.setRenderTarget(target);r.render(this.scene,this.camera);
   if(compileError)throw Error('Preview shader compilation failed');
   return target;
  }catch(error){target.dispose();console.warn('Preview bake failed',exhibit.id,error);return null}
  finally{this.quad.material=oldMaterial;engine?.dispose();r.debug.onShaderError=oldDebug;r.setRenderTarget(oldTarget,oldFace,oldMip);r.autoClear=oldAuto;r.xr.enabled=oldXR;}
 }
 invalidate(){this.dirty=true}
 release(){this.owner=null;this.quad.material=this.blank;this.dirty=true;this.last=-Infinity;this.band=null;if(Math.max(this.width,this.height)>512){this.target.setSize(256,256);this.width=this.height=256;}}
 render(exhibit,ms,level,distance){
  if(!level||!exhibit.engineInstance||exhibit.shaderFailed)return false;
  level=exhibit.staticOnly?level:Math.min(level,exhibit.maxQuality||3);
  this.band=distanceBand(distance,this.owner===exhibit?this.band:null);
  // Feedback simulations keep their established resolution and state.
  const feedback=exhibit.engine==='shaderslop-feedback-v1';
  const maxEdge=feedback?256:exhibit.staticOnly?2048:exhibit.maxQuality===1?384:exhibit.maxQuality===2?768:Infinity;
  const [w,h]=exhibit.engine==='itsamoire-v1'?moireSize(level,this.band):artworkSize(level,exhibit.aspect,distance,{band:this.band,staticOnly:exhibit.staticOnly,maxEdge});
  const changed=this.owner!==exhibit||w!==this.width||h!==this.height;
  if(exhibit.staticOnly&&!changed&&!this.dirty)return true;
  // Input never bypasses the frame-rate cap; the latest state is rendered on the next scheduled update.
  if(!changed&&ms-this.last<1000/LEVELS[level].fps-1)return true;
  const r=this.renderer,oldTarget=r.getRenderTarget(),oldXR=r.xr.enabled,oldAuto=r.autoClear;
  const oldFace=r.getActiveCubeFace(),oldMip=r.getActiveMipmapLevel();
  const oldDebug=r.debug.onShaderError;let compileError=false;
  try{
   r.xr.enabled=false;r.autoClear=true;
   r.debug.onShaderError=(...args)=>{compileError=true;if(oldDebug)oldDebug(...args);else console.error('Museum artwork shader failed',exhibit.id)};
   if(w!==this.width||h!==this.height){this.target.setSize(w,h);this.width=w;this.height=h}
   this.quad.material=exhibit.engineInstance.material;exhibit.engineInstance.resize?.(w,h);exhibit.engineInstance.update(exhibit.staticOnly?0:ms*.001);exhibit.engineInstance.prepare(r);
   r.setRenderTarget(this.target);r.render(this.scene,this.camera);
   if(compileError)throw Error('Shader compilation failed');
   this.owner=exhibit;this.last=ms;this.dirty=false;return true;
  }catch(error){console.warn('Museum shader fallback',exhibit.id,error);exhibit.shaderFailed=true;this.release();return false;}
  finally{r.debug.onShaderError=oldDebug;r.setRenderTarget(oldTarget,oldFace,oldMip);r.autoClear=oldAuto;r.xr.enabled=oldXR;}
 }
}
