import * as T from 'three';
import {strataField,strataFull,coloramaPost,fullscreenVertex} from './sources.js';

// Two-pass Strata Relief only. Keep unbounded scalar heights in a half-float
// target, then apply the source Colorama pigment pipeline to the museum target.
const scalarFragment=strataFull.replace('/* STRATA_MODULE */',strataField);
const sourceOutput='outColor=vec4(col,1.);';
if(!coloramaPost.includes(sourceOutput))throw Error('Unexpected Colorama revision');
const postFragment=coloramaPost.replace(sourceOutput,'outColor=vec4(srgbToLinear(clamp(col,0.,1.)),1.);');
const common={glslVersion:T.GLSL3,vertexShader:fullscreenVertex,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending};
const scalarDefaults={
 u_engine:12,u_breedEngine:2,u_breedMode:2,u_breedEnabled:0,u_breedView:0,u_breedCycles:1,
 u_density:12,u_warp:1.1,u_twist:.4,u_detail:.65,u_symmetry:6,u_motion:1,u_offset:0,
 u_breedStrength:.85,u_breedScale:1,u_breedAngle:20,u_breedPhase:0,
 u_breedDensity:10,u_breedWarp:1.2,u_breedTwist:.6,u_breedDetail:.8,u_breedSymmetry:7,u_breedMotion:1,
 u_strataLayers:12,u_strataCut:0,u_strataTilt:.25,u_strataFold:1.35,u_strataDeposition:1.2,
 u_strataFault:.75,u_strataFlow:.65,u_strataSpin:12,u_strataSweep:.6,u_strataSeed:7,
 u_strataGrowth:.7,u_strataCompression:.45,u_strataErosion:0,u_strataSlip:.35,u_strataErodeLevel:2,u_strataTempo:1,
 uStrataZoom:1,uStrataRelief:.8,uStrataSharpness:.65,uStrataMix:.8,uLoopProgress:0,uAspect:1
};
const postDefaults={
 uPixelRatio:1,uGrainScale:1,uLoopProgress:0,uTotalBoilFrames:90,
 uBlurRadius:4,uChromaSpread:.85,uPreDither:.065,uPostGrain:.12,uPaletteFreq:1.34,uPalettePhase:.68,
 uPigmentMode:0,uPigmentMix:0,uDiffusionMix:.45,uPigmentClump:.6,uPigmentAnisotropy:0,
 uOpticalMode:0,uOpticalMix:0,uOpticalAngle:0,uOpticalFrequency:3,
 uSaturation:1,uContrast:1,uBrightness:0
};
const uniforms=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]));
const rgb=hex=>{const n=parseInt(hex.slice(1),16);return new T.Vector3(((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255)};
const wrap=x=>((x%1)+1)%1;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const candyAdapter={
 create(def){
  const recipe=def.recipe,su=uniforms({...scalarDefaults,...recipe.scalar}),pu=uniforms({...postDefaults,...recipe.post});
  const period=recipe.seconds||10;pu.uTotalBoilFrames.value=Math.round(period*8);
  const scalarMat=new T.ShaderMaterial({...common,fragmentShader:scalarFragment,uniforms:su});
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false});
  target.texture.colorSpace=T.NoColorSpace;
  pu.uSceneTex={value:target.texture};pu.uResolution={value:new T.Vector2(1,1)};pu.uPalette={value:recipe.palette.map(rgb)};
  const material=new T.ShaderMaterial({...common,fragmentShader:postFragment,uniforms:pu});
  const scene=new T.Scene(),camera=new T.Camera(),geometry=new T.PlaneGeometry(2,2),quad=new T.Mesh(geometry,scalarMat);quad.frustumCulled=false;scene.add(quad);
  return {material,scalarMat,scene,camera,geometry,target,su,pu,period,epoch:null,interactive:def.interactive===true,gesture:false,validated:false,initial:{density:su.u_density.value,warp:su.u_warp.value,phase:pu.uPalettePhase.value}};
 },
 resize(s,w,h){if(s.target.width!==w||s.target.height!==h){s.target.setSize(w,h);s.validated=false} s.su.uAspect.value=w/h;s.pu.uResolution.value.set(w,h)},
 update(s,time){if(s.epoch===null)s.epoch=time;const t=wrap((time-s.epoch)/s.period);s.su.uLoopProgress.value=t;s.pu.uLoopProgress.value=t;},
 prepare(s,r){
  const gl=r.getContext();
  if(!gl.getExtension('EXT_color_buffer_float'))throw Error('More Noise Candy needs half-float render support');
  const old=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel();
  try{
   r.setRenderTarget(s.target);
   if(!s.validated){if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete scalar target');s.validated=true}
   r.render(s.scene,s.camera);
  }finally{r.setRenderTarget(old,face,mip)}
 },
 input(s,e){
  if(!s.interactive)return;
  if(e.type==='end'){s.gesture=false;return}
  if(e.type==='start')s.gesture=true;
  if(!s.gesture||!e.uv)return;
  s.pu.uPalettePhase.value=wrap(e.uv.x);
  s.su.u_warp.value=.25+2.25*clamp(e.uv.y,0,1);
 },
 reset(s){s.su.u_density.value=s.initial.density;s.su.u_warp.value=s.initial.warp;s.pu.uPalettePhase.value=s.initial.phase;s.su.uLoopProgress.value=s.pu.uLoopProgress.value=0;s.epoch=null;s.gesture=false},
 dispose(s){s.material.dispose();s.scalarMat.dispose();s.target.dispose();s.geometry.dispose()}
};
