import * as T from 'three';
import {archive} from './archive.js';
const vertex='out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.); }';
// The archived shaders emit display RGB. Convert only at the final output.
export function adaptedFragment(entry){
 const source=entry.fragment;
 if(!/void\s+main\s*\(/.test(source))throw Error('Missing archived main');
 return source.replace(/void\s+main\s*\(/,'void archiveMain(')+`
void main(){
 archiveMain();
 vec3 c=clamp(fragColor.rgb,0.,1.);
 fragColor.rgb=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));
}
`;
}
export const archiveAdapter={
 create(def){
  const entry=archive[def.recipe.archiveId];if(!entry)throw Error('Unknown archived artwork');
  const uniforms={u_time:{value:def.recipe.start||0},u_resolution:{value:new T.Vector2(256,256)}};
  if(/\buniform\s+vec2\s+u_mouse\b/.test(entry.fragment))uniforms.u_mouse={value:new T.Vector2(.5,.5)};
  if(/\buniform\s+float\s+u_mouse_pressed\b/.test(entry.fragment))uniforms.u_mouse_pressed={value:0};
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:adaptedFragment(entry),glslVersion:T.GLSL3,depthTest:false,depthWrite:false,toneMapped:false});
  return {material,uniforms,entry,start:def.recipe.start||0,speed:def.recipe.speed??1,interactive:!!def.interactive&&entry.mouse,elapsed:0,last:null};
 },
 resize(s,w,h){s.uniforms.u_resolution.value.set(w,h)},
 update(s,time){if(s.last!==null)s.elapsed+=Math.min(.15,Math.max(0,time-s.last));s.last=time;s.uniforms.u_time.value=s.start+s.elapsed*s.speed},
 input(s,e){
  if(!s.interactive)return;
  if(e.type==='end'){if(s.uniforms.u_mouse_pressed)s.uniforms.u_mouse_pressed.value=0;return}
  if(e.type==='start'&&s.uniforms.u_mouse_pressed)s.uniforms.u_mouse_pressed.value=1;
  if(e.uv)s.uniforms.u_mouse.value.set(Math.max(0,Math.min(1,e.uv.x)),Math.max(0,Math.min(1,e.uv.y)));
 },
 reset(s){s.elapsed=0;s.last=null;s.uniforms.u_time.value=s.start;if(s.uniforms.u_mouse)s.uniforms.u_mouse.value.set(.5,.5);if(s.uniforms.u_mouse_pressed)s.uniforms.u_mouse_pressed.value=0},
 dispose(s){s.material.dispose()}
};
