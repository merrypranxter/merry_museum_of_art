import * as T from 'three';
import {buildIndexMap,drawIndices,PALETTES} from './engine.js';

// Original spatial indices remain immutable. The museum uses a low-resolution
// sample of the native virtual canvas and rotates only its twelve-color palette.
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
  const bytes=new Uint8Array(d.indices.length*4);
  d.indices.forEach((v,i)=>{bytes[i*4]=v;bytes[i*4+3]=255;});
  const palette=new Uint8Array(48);
  d.colors.forEach((hex,i)=>{const n=parseInt(hex.slice(1),16);palette.set([(n>>16)&255,(n>>8)&255,n&255,255],i*4)});
  const indexTex=dataTexture(bytes,d.w,d.h),paletteTex=dataTexture(palette,12,1);
  const uniforms={uIndices:{value:indexTex},uPalette:{value:paletteTex},uPhase:{value:d.offset}};
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false,toneMapped:false});
  return {material,uniforms,indexTex,paletteTex,offset:d.offset,started:null};
 },
 update(state,time){if(state.started===null)state.started=time;state.uniforms.uPhase.value=((state.offset+Math.floor((time-state.started)*.8))%12+12)%12},
 dispose(state){state.material.dispose();state.indexTex.dispose();state.paletteTex.dispose()}
};
