import * as T from 'three';
import {feedbackSources} from './feedback-sources.js';
const vertex='out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}';
const options={glslVersion:T.GLSL3,vertexShader:vertex,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending};
const u=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]));
const vec=(x=.5,y=.5)=>new T.Vector2(x,y);
const clamp=x=>Math.max(0,Math.min(1,x));
function modernize(s){return 'out vec4 fragColor;\n'+s.replace(/\bvarying\b/g,'in').replace(/\btexture2D\b/g,'texture').replace(/\bgl_FragColor\b/g,'fragColor')}
function linearOutput(s){return s.replace(/void\s+main\s*\(/,'void archiveMain(')+'\nvoid main(){archiveMain();vec3 c=clamp(fragColor.rgb,0.,1.);fragColor.rgb=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}'}
export const feedbackAdapter={
 create(def){
  const reaction=def.recipe.feedbackId==='reaction',src=feedbackSources[def.recipe.feedbackId];if(!src)throw Error('Unknown feedback work');
  const side=reaction?160:1;
  const target=()=>new T.WebGLRenderTarget(side,side,{type:reaction?T.HalfFloatType:T.FloatType,format:T.RGBAFormat,minFilter:reaction?T.NearestFilter:T.LinearFilter,magFilter:reaction?T.NearestFilter:T.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false});
  const targets=[target(),target()];for(const t of targets)t.texture.colorSpace=T.NoColorSpace;
  const sim=u(reaction?{tInput:targets[0].texture,resolution:vec(side,side),mouse:vec(),isPressed:0,time:0,brushSize:.03}:{u_prev:targets[0].texture,u_resolution:vec(side,side),u_mouse:vec(),u_time:0,u_click_seed:0,u_palette:0,u_glass:1,u_symbols:1,u_biref:1});
  const post=u(reaction?{tInput:targets[0].texture,resolution:vec(256,256),time:0}:{u_scene:targets[0].texture,u_resolution:vec(256,256),u_depth_shift:1});
  const first=new T.ShaderMaterial({...options,uniforms:sim,fragmentShader:reaction?modernize(src.passes[0]):src.passes[0]});
  const material=new T.ShaderMaterial({...options,uniforms:post,fragmentShader:linearOutput(reaction?modernize(src.passes[1]):src.passes[1])});
  const geometry=new T.PlaneGeometry(2,2),scene=new T.Scene(),camera=new T.Camera(),quad=new T.Mesh(geometry,first);quad.frustumCulled=false;scene.add(quad);
  return {reaction,targets,sim,post,first,material,geometry,scene,camera,front:0,initialized:false,time:0,last:null,interactive:def.interactive===true,point:vec(),pending:null,ripple:0};
 },
 resize(s,w,h){
  if(s.reaction)s.post.resolution.value.set(w,h);
  else{if(s.targets[0].width!==w||s.targets[0].height!==h){s.targets.forEach(t=>t.setSize(w,h));s.initialized=false;s.front=0;}s.sim.u_resolution.value.set(w,h);s.post.u_resolution.value.set(w,h)}
 },
 update(s,time){
  const dt=s.last===null?0:Math.min(.15,Math.max(0,time-s.last));s.last=time;s.time+=dt*.65;
  if(s.reaction)s.post.time.value=s.time;
  else{s.sim.u_time.value=s.time;s.sim.u_mouse.value.lerp(s.point,.12);if(s.ripple>0){s.ripple+=dt*.65;if(s.ripple>1.5)s.ripple=0} s.sim.u_click_seed.value=s.ripple}
 },
 prepare(s,r){
  const gl=r.getContext();
  if(!gl.getExtension('EXT_color_buffer_float'))throw Error('Feedback requires floating point render targets');
  if(!s.reaction&&!gl.getExtension('OES_texture_float_linear'))throw Error('Cathedral requires float linear filtering');
  const old=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel(),alpha=r.getClearAlpha(),color=r.getClearColor(new T.Color());
  try{
   if(!s.initialized){
    r.setClearColor(0,0);for(const t of s.targets){r.setRenderTarget(t);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete feedback framebuffer');r.clear(true,false,false)}
    s.front=0;
   }
   const step=(seed=false)=>{
    const input=s.targets[s.front],output=s.targets[1-s.front];
    if(s.reaction){s.sim.tInput.value=input.texture;s.sim.time.value=seed?0:Math.max(.1,s.time)}
    else s.sim.u_prev.value=input.texture;
    r.setRenderTarget(output);r.render(s.scene,s.camera);s.front=1-s.front;
   };
   if(s.reaction&&!s.initialized)step(true);
   s.initialized=true;
   if(s.reaction){if(s.pending){s.sim.mouse.value.copy(s.pending);s.sim.isPressed.value=1}
    for(let i=0;i<4;i++)step();
    if(s.pending){s.pending=null;s.sim.isPressed.value=0}
    s.post.tInput.value=s.targets[s.front].texture;
   }else{step();s.post.u_scene.value=s.targets[s.front].texture}
  }finally{r.setClearColor(color,alpha);r.setRenderTarget(old,face,mip)}
 },
 input(s,e){if(!s.interactive)return;if(e.type==='end'){if(s.reaction)s.sim.isPressed.value=0;return}if(!e.uv)return;
  const x=clamp(e.uv.x),y=clamp(e.uv.y);s.point.set(x,y);
  if(s.reaction)s.pending=vec(x,y);else if(e.type==='start')s.ripple=.01;
 },
 reset(s){s.initialized=false;s.front=0;s.time=0;s.last=null;s.point.set(.5,.5);s.pending=null;s.ripple=0;
  if(s.reaction){s.sim.isPressed.value=0;s.sim.time.value=s.post.time.value=0}else{s.sim.u_time.value=s.sim.u_click_seed.value=0;s.sim.u_mouse.value.set(.5,.5)}
 },
 dispose(s){s.targets.forEach(t=>t.dispose());s.first.dispose();s.material.dispose();s.geometry.dispose()}
};
