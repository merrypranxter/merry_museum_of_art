import * as T from 'three';
import {patternSource} from './pattern-source.js';

// Preserve the full source kernel. Only adapt version declaration and output
// color space for the shared museum render target.
const finalOutput='outColor=vec4(clamp(gradeColor(c),0.,1.)*opacity,opacity);';
if(!patternSource.includes(finalOutput))throw Error('Unexpected Linoleumancy shader revision');
const fragment=patternSource.replace(/^#version 300 es\s*/,'').replace(finalOutput,
 'vec3 rgb=clamp(gradeColor(c),0.,1.); rgb=mix(rgb/12.92,pow((rgb+.055)/1.055,vec3(2.4)),step(vec3(.04045),rgb)); outColor=vec4(rgb*opacity,opacity);');
const vertex='void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const floatDefaults={
 phase:0,density:5,detail:5,grain:.65,warp:.22,blend:.32,seed:34.2,
 uGlitterAmount:.78,uGlitterSize:1.15,uGlitterIridescence:.85,
 uBreedScale:1,uBreedAngle:0,uBreedOffset:0,uBreedSoftness:.075,
 uLatticeStretch:1,uSymmetryZoom:1,uNestDepth:0,
 uNoiseAmount:.72,uNoiseFreq:35,uNoiseEdge:.55,uNoiseChromatic:.65,uNoiseAnisotropy:.3,uNoiseMix:.55,
 uSurfaceStrength:.8,uSurfaceScale:42,uSurfaceRelief:.85,uSurfaceGloss:.7,uSurfaceSpectrum:.8,uSurfaceAngle:.7,
 uGradeSat:1,uGradeContrast:1,uGradeBrightness:0,uGradeHue:0,uGradeGamma:1,uGradeWarmth:0,
 uMotionStrength:1,uMotionFreq:2.4,uMotionPhase:0,uPigmentFlow:0,uLivingDepth:0,
 uOpticalAmount:.85,uOpticalScale:3,uOpticalDepth:.9,uOpticalWarp:.45,uOpticalSpectrum:.55,uOpticalAngle:.65
};
const intDefaults={
 motifA:3,motifB:0,uRepeatLayout:1,finish:1,motion:1,tile:0,
 uGlitterOn:0,uGlitterCycles:2,uBreedOp:0,uNestOn:0,uNestPaint:2,
 uNoiseMode:0,uNoiseCycles:0,uSurfaceOn:0,uSurfaceCycles:1,
 uGradeInvert:0,uMotionCycles:1,uFlowCycles:1,uDepthCycles:1,
 uTransparentMask:0,uTileProof:1,uOpticalMode:0,uOpticalOn:0,uOpticalCycles:1
};
const rgb=hex=>{const n=parseInt(hex.slice(1),16);return new T.Vector3(((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255)};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const linoleumAdapter={
 create(def){
  const recipe=def.recipe;
  const scalars={...floatDefaults,...intDefaults,...recipe.params};
  // No tile proofs, transparent pigments or external textures in framed work.
  scalars.tile=0;scalars.uTileProof=1;scalars.uTransparentMask=0;
  const uniforms=Object.fromEntries(Object.entries(scalars).map(([k,v])=>[k,{value:v}]));
  Object.assign(uniforms,{
   res:{value:new T.Vector2(256,256)},pigments:{value:recipe.palette.map(rgb)},
   uGlitterKinds:{value:new Int32Array(recipe.glitterKinds||[1,2,3,4,6])},
   uSurfaceKinds:{value:new Int32Array([1,2,3,5,7])},
   uNestMotif:{value:new Int32Array([-1,12,13,19,8])},
   uNestRepeat:{value:new Int32Array([0,1,2,3,4])},
   uNestCycles:{value:new Int32Array([1,2,3,1,2])},
   uNestParams:{value:Array.from({length:5},(_,i)=>new T.Vector4(5+i*.75,i*.37,.8,.34))}
  });
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,glslVersion:T.GLSL3,depthTest:false,depthWrite:false,toneMapped:false});
  return {material,uniforms,initial:{blend:scalars.blend,warp:scalars.warp},period:recipe.seconds||8,interactive:def.interactive===true,epoch:null,gesture:false};
 },
 resize(state,w,h){state.uniforms.res.value.set(w,h)},
 update(state,time){if(state.epoch===null)state.epoch=time;state.uniforms.phase.value=((time-state.epoch)/state.period%1)*Math.PI*2},
 input(state,event){
  if(!state.interactive)return;
  if(event.type==='end'){state.gesture=false;return}
  if(event.type==='start')state.gesture=true;
  if(!state.gesture||!event.uv)return;
  state.uniforms.blend.value=clamp(event.uv.x,0,1);
  state.uniforms.warp.value=.05+clamp(event.uv.y,0,1)*.65;
 },
 reset(state){state.uniforms.blend.value=state.initial.blend;state.uniforms.warp.value=state.initial.warp;state.uniforms.phase.value=0;state.epoch=null;state.gesture=false},
 dispose(state){state.material.dispose()}
};
