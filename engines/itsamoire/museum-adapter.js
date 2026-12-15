import * as T from 'three';
import {buildIndexMap,drawIndices,PALETTES} from './engine.js';

// Preserve the authored 720x576 sampling grid close up; use a cheap preview at distance.
// Both maps come from the original field, not interpolated palette indices.
export function moireSize(level,band){return level>=2&&band>=2?[720,576]:[320,256]}
export function indexBytes(indices){const bytes=new Uint8Array(indices.length*4);for(let i=0;i<indices.length;i++){bytes[i*4]=indices[i];bytes[i*4+3]=255;}return bytes}
export function prepareMoire(def){
 const w=320,h=256;
 const recipe={...def.recipe};
 const colors=(PALETTES[recipe.paletteKey]||PALETTES.spectrum).colors;
 const indices=buildIndexMap(w,h,recipe,[720,576],[.5,.5]);
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 drawIndices(canvas.getContext('2d'),indices,w,h,colors,recipe.offset||0);
 const preview=new T.CanvasTexture(canvas);preview.colorSpace=T.SRGBColorSpace;
 return {w,h,indices,colors,preview,offset:recipe.offset||0};
}
const vertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const fragment=`precision mediump float;varying vec2 vUv;uniform sampler2D uIndices,uPalette;uniform float uPhase;
vec3 linearRGB(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
void main(){
 float index=floor(texture2D(uIndices,vec2(vUv.x,1.-vUv.y)).r*255.+.5);
 float p=mod(index+uPhase,12.);
 vec3 c=texture2D(uPalette,vec2((p+.5)/12.,.5)).rgb;
 gl_FragColor=vec4(linearRGB(c),1.);
}`;
function dataTexture(data,w,h){
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.UnsignedByteType);
 t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.colorSpace=T.NoColorSpace;t.needsUpdate=true;return t;
}
export const moireAdapter={
 create(def){
  const d=def.sourceData;
  if(!d)throw Error('Missing ITSAMOIRE index map');
  const bytes=indexBytes(d.indices);
  const palette=new Uint8Array(48);
  d.colors.forEach((hex,i)=>{const n=parseInt(hex.slice(1),16);palette.set([(n>>16)&255,(n>>8)&255,n&255,255],i*4)});
  const indexTex=dataTexture(bytes,d.w,d.h),paletteTex=dataTexture(palette,12,1);
  const uniforms={uIndices:{value:indexTex},uPalette:{value:paletteTex},uPhase:{value:d.offset}};
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false,toneMapped:false});
  return {material,uniforms,indexTex,paletteTex,offset:d.offset,started:null,recipe:{...def.recipe},native:null,worker:null,wantsNative:false,workerFailed:false};
 },
 resize(state,w,h){
  const wants=w>=720&&h>=576;
  if(wants===state.wantsNative)return;
  state.wantsNative=wants;
  if(!wants){
   state.worker?.terminate();state.worker=null;state.uniforms.uIndices.value=state.indexTex;
   state.native?.dispose();state.native=null;return;
  }
  if(state.native||state.worker||state.workerFailed)return;
  // Calculate the exact source grid away from the XR animation thread.
  try{
   const worker=new Worker(new URL('./index-worker.js',import.meta.url),{type:'module'});
   state.worker=worker;
   const stop=()=>{worker.terminate();if(state.worker===worker)state.worker=null};
   worker.onmessage=event=>{
    if(state.worker!==worker||!state.wantsNative){stop();return;}
    try{
     const {indices,error}=event.data;
     if(error||!(indices instanceof Uint8Array)||indices.length!==720*576)throw Error(error||'Invalid native map');
     state.native=dataTexture(indexBytes(indices),720,576);
     state.uniforms.uIndices.value=state.native;
    }catch(error){state.workerFailed=true;console.warn('Native moire map unavailable',error)}
    finally{stop()}
   };
   worker.onerror=()=>{if(state.worker===worker){state.workerFailed=true;console.warn('Native moire worker unavailable; using preview')}stop()};
   worker.postMessage({recipe:state.recipe});
  }catch(error){state.worker?.terminate();state.worker=null;state.workerFailed=true;console.warn('Native moire worker unavailable',error)}
 },
 update(state,time){if(state.started===null)state.started=time;state.uniforms.uPhase.value=((state.offset+Math.floor((time-state.started)*.8))%12+12)%12},
 dispose(state){state.wantsNative=false;state.worker?.terminate();state.worker=null;state.native?.dispose();state.material.dispose();state.indexTex.dispose();state.paletteTex.dispose()}
};
