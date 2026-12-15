import * as T from 'three';

// Surface shader, not a screen-space effect. All pattern coordinates are
// fixed to the installation, and each XR eye gets its own correct projection.
const vertex=`
varying vec3 vAstralWorld,vAstralNormal;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 vAstralWorld=world.xyz;vAstralNormal=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragment=`
varying vec3 vAstralWorld,vAstralNormal;
uniform vec3 uBase,uA,uB,uC,uD;
uniform float uAstralAtmosphere,uMode,uTime,uDetail;
float band(float x,float w){return 1.-smoothstep(w,w+.075,abs(sin(x)));}
vec3 pigment(float x){
 float k=clamp(x,0.,1.)*3.;
 return mix(mix(mix(uA,uB,clamp(k,0.,1.)),uC,clamp(k-1.,0.,1.)),uD,clamp(k-2.,0.,1.));
}
void main(){
 vec3 p=vAstralWorld;
 float a=length(p.xz)>.0001?atan(p.z,p.x):0.;
 float y=clamp(p.y/28.,0.,1.);
 float ceiling=step(.65,abs(normalize(vAstralNormal).y));
 float t=uTime*.12;
 float horizon=smoothstep(.10,.28,y);
 float upper=smoothstep(.30,.75,y);
 float zenith=1.-smoothstep(.78,1.,y);
 float field=0.;
 float accents=0.;
 float shade=.5;
 if(uMode<.5){
  float arch=sin(12.*a+2.1*sin(y*6.));
  float petal=sin(18.*a)*sin(10.*y+1.2*cos(6.*a));
  float freq=6.*y+2.4*arch;
  field=.36+.30*petal+.16*sin(freq+t);
  accents=band(14.*y+2.2*cos(6.*a),.045)*(.30+.7*arch*arch);
  shade=.5+.5*sin(6.*a+3.*y+t*.6);
 }else if(uMode<1.5){
  // Layered, static quasiperiodic ridges, subtly lit rather than translated.
  float r0=.21+.044*sin(7.*a)+.036*sin(11.*a+1.3);
  float r1=.33+.061*sin(5.*a+1.1)+.036*cos(13.*a);
  float r2=.48+.042*cos(9.*a)+.045*sin(4.*a+1.);
  float layers=.25*smoothstep(r0-.013,r0+.014,y)+.30*smoothstep(r1-.013,r1+.014,y)+.35*smoothstep(r2-.015,r2+.015,y);
  field=.13+layers*(.55+.13*sin(5.*a+8.*y+t));
  accents=.55*exp(-abs(y-r1)*95.)+.32*exp(-abs(y-r2)*85.);
  shade=.5+.5*sin(8.*a+9.*y+t*.5);
 }else{
  float current=sin(5.*a+4.*y+1.3*sin(3.*a-5.*y)+t);
  float second=cos(9.*a-7.*y+1.4*cos(5.*a+3.*y)-t*.65);
  field=.38+.20*current+.13*second;
  accents=band(10.*y+2.*sin(3.*a),.035)*.42;
  shade=.5+.5*sin(3.*a-5.*y+t*.4);
 }
 if(ceiling>.5){
  float r=length(p.xz)/46.7;
  field=.23+.17*sin(r*17.+2.*cos(8.*a)+t*.5);
  accents=.22*band(r*25.+1.5*cos(6.*a),.04);
  shade=.5+.5*cos(6.*a+r*8.+t*.5);
 }
 // Fine detail only at higher quality. No high-frequency temporal flashing.
 if(uDetail>1.5){field+=.045*sin(21.*a+19.*y+1.2*sin(7.*a));}
 if(uDetail>2.5){accents+=.10*band(29.*y+1.8*cos(11.*a),.025);}
 vec3 color=pigment(shade);
 float mask=mix(horizon*(.66+.34*upper)*(.62+.38*zenith),.65,ceiling);
 float amount=clamp((field*.47+accents*.16)*mask,0.,.5);
 // Atmospheric falloff is gentle and anchored to world position.
 float depth=clamp(length(cameraPosition-p)/78.,0.,1.);
 vec3 c=mix(uBase,color,amount*(1.-.24*depth));
 gl_FragColor=vec4(c*uAstralAtmosphere,1.);
 #include <colorspace_fragment>
}`;

export function makeAtmosphereClock(){return {time:0,elapsed:0,level:-1}}
export function stepAtmosphere(clock,dt,level){
 level=Math.max(0,Math.min(3,Math.floor(Number(level)||0)));
 const changed=level!==clock.level;clock.level=level;
 if(!level){clock.elapsed=0;return changed;}
 clock.elapsed+=Math.max(0,Math.min(.05,Number(dt)||0));
 const interval=1/[1,12,18,24][level];
 if(clock.elapsed<interval&&!changed)return false;
 clock.time+=clock.elapsed;clock.elapsed=0;return true;
}
export function createAtmosphere(w,surfaces){
 const clock=makeAtmosphereClock();
 const original=surfaces.map(mesh=>({mesh,material:mesh.material}));
 const uniforms={uBase:{value:new T.Color(w.background)},uA:{value:new T.Color(w.palette[0])},uB:{value:new T.Color(w.palette[1])},uC:{value:new T.Color(w.palette[2])},uD:{value:new T.Color(w.palette[3])},uAstralAtmosphere:{value:1},uMode:{value:w.mode},uTime:{value:0},uDetail:{value:1}};
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms,toneMapped:false});
 let failed=false,active=false;
 function useLive(on){if(on===active)return;active=on;for(const item of original)item.mesh.material=on?material:item.material;}
 return {
  update(dt,level){
   if(failed)return;
   if(stepAtmosphere(clock,dt,level)){uniforms.uTime.value=clock.time;uniforms.uDetail.value=clock.level;}
   useLive(clock.level>0);
  },
  fail(){failed=true;useLive(false)},
  // The caller's room disposal set prevents duplicate disposal of live meshes.
  resources:[material,...original.map(item=>item.material)],
  get failed(){return failed}
 };
}
