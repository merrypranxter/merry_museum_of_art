// Exact Optical Liar core kernels extracted from src/shaders.js blob b01417190651c74a174be21d78cc050c3affe2e7.
// Only the three self-contained engines are included. Museum changes: output conversion and entry point.
export const opticalKernels = `uniform vec2 u_resolution;
uniform vec3 u_palette[6];
uniform int u_engine,u_mode,u_shape,u_truth,u_link,u_colorMap;
uniform float u_time,u_lobes,u_warp,u_density,u_gap,u_size,u_vibe,u_frequency,u_boil,u_linkStrength,u_speed,u_glow,u_motion;
uniform float u_charge1,u_charge2,u_seed;
uniform vec2 u_vortex1,u_vortex2;
const float PI=3.141592653589793;
const float TAU=6.283185307179586;
float stroke(float d,float w){return 1.0-smoothstep(w,w+max(fwidth(d)*1.5,0.0012),d);}
vec3 col(int i){
 if(u_mode==0){
   if(i==0)return vec3(0.018);
   if(i==1)return vec3(0.98);
   if(i==2)return vec3(0.75);
   if(i==3)return vec3(0.45);
   if(i==4)return vec3(1.0);
   return vec3(0.72);
 }
 if(u_mode==1 && i==1)return vec3(0.96);
 return u_palette[i];
}
vec3 gradient(float t){
 float v=fract(t)*5.0;
 int i=int(floor(v))+1;
 int j=i==5?1:i+1;
 return mix(col(i),col(j),fract(v));
}
vec2 coreA(){return u_vortex1+u_motion*0.075*vec2(cos(u_time)-1.0,sin(u_time));}
vec2 coreB(){return u_vortex2+u_motion*0.090*vec2(1.0-cos(u_time),-sin(u_time));}
float phaseA(vec2 p){vec2 d=p-coreA();return u_charge1*atan(d.y,d.x);}
float phaseB(vec2 p){vec2 d=p-coreB();return u_charge2*atan(d.y,d.x);}
float complexPhase(vec2 p){return phaseA(p)+phaseB(p);}
float shapeRadius(float a){
 float base=u_size*(1.0+0.075*u_motion*sin(u_time));
 float lobes=max(2.0,u_lobes);
 float r=base;
 if(u_shape==1) r*=1.0+u_warp*0.34*cos(lobes*a+0.1+u_motion*0.70*sin(u_time));
 if(u_shape==2) r*=0.8+u_warp*0.60*pow(abs(cos(a*lobes*0.5+u_motion*0.27*sin(u_time))),10.0);
 if(u_shape==3){
    float aspect=max(0.50,1.0-u_warp*0.47+u_motion*0.065*sin(u_time));
    r/=sqrt(cos(a)*cos(a)+sin(a)*sin(a)/(aspect*aspect));
 }
 if(u_link==1 && u_engine==0){
   vec2 q=vec2(cos(a),sin(a))*base;
   r*=1.0+u_linkStrength*0.19*sin(complexPhase(q)*0.7+4.0*a+u_motion*0.65*sin(u_time));
 }
 return max(0.055,r);
}
vec2 pointOnContour(float a){return shapeRadius(a)*vec2(cos(a),sin(a));}
float localHue(float angle,vec2 anchor,float idx){
 if(u_colorMap==1)return complexPhase(anchor)/TAU;
 if(u_colorMap==2)return 0.4*angle/TAU+u_warp*sin(u_lobes*angle)*0.22;
 return idx/max(3.0,u_density)+u_motion*0.18*sin(u_time);
}
vec3 neonGhost(vec2 p){
 float r=length(p),theta=atan(p.y,p.x);
 float n=max(4.0,floor(u_density+0.5));
 float nearest=floor(theta/TAU*n+0.5);
 float phantom=shapeRadius(theta);
 vec3 color=col(0);
 // Incomplete radial filaments end at the hidden contour; no contour fill is drawn.
 float filaments=pow(1.0-smoothstep(0.025,0.14,abs(sin(theta*n*0.5+u_motion*0.65*sin(u_time)))),1.1);
 float keep=1.0-smoothstep(u_gap*0.32,u_gap*0.74,abs(r-phantom));
 float filamentEnvelope=smoothstep(0.045,0.14,r)*(1.0-smoothstep(0.54,0.69,r));
 float fil=filaments*(1.0-keep)*filamentEnvelope*0.85;
 color=mix(color,mix(col(1),col(3),0.35),clamp(fil,0.0,1.0));
 // Each small inducer is placed on the actual mathematical contour.
 // Its missing wedge faces inward; color fragments emerge near the gap.
 for(int k=-1;k<=1;k++){
   float idx=nearest+float(k);
   float a=idx/n*TAU;
   vec2 onCurve=pointOnContour(a);
   vec2 center=onCurve+normalize(onCurve)*u_gap;
   vec2 d=p-center;
   float rr=length(d);
   float rad=max(0.012,u_vibe);
   vec2 inward=-normalize(center);
   float facing=dot(d/max(rr,0.0001),inward);
   float mouth=smoothstep(cos(0.69),cos(0.69)+0.035,facing);
   float disk=(1.0-smoothstep(rad-0.0015,rad+0.0015,rr))*(1.0-mouth);
   float hue=localHue(a,center,idx)+(u_link==1?u_linkStrength*0.11*sin(phaseA(center)):0.0);
   vec3 ink=(u_mode==0)?col(1):gradient(hue+0.16);
   color=mix(color,ink,disk);
   float lip=stroke(abs(rr-rad),0.0016)*(1.0-mouth);
   color=mix(color,col(4),lip*0.42);
   // Colored cutoff points give the viewer a second fragmented boundary cue.
   float tip=exp(-pow((rr-rad*1.03)/0.009,2.0))*smoothstep(0.7,0.94,facing)*0.67;
   color=mix(color,gradient(hue+0.41),tip);
 }
 if(u_truth==1){
   float d=abs(r-phantom);
   float outline=stroke(d,0.0025);
   color=mix(color,vec3(0.72,1.0,0.0),outline*0.95);
   float cross=stroke(abs(p.x),0.0005)+stroke(abs(p.y),0.0005);
   color=mix(color,vec3(0.0,0.82,0.95),min(cross,1.0)*0.16);
 }
 return color;
}
vec3 phaseDefect(vec2 p){
 vec2 d1=p-coreA(),d2=p-coreB();
 float r1=length(d1),r2=length(d2);
 float a1=phaseA(p),a2=phaseB(p);
 // Two explicit complex factors with integer winding and amplitude-zero cores.
 float amp=pow(r1/max(r1+0.045,0.0001),abs(u_charge1))
          *pow(r2/max(r2+0.045,0.0001),abs(u_charge2));
 float phase=a1+a2+u_frequency*(p.x*5.0+p.y*2.3)
       +u_warp*sin(p.y*13.0+u_seed*2.0+u_motion*0.8*sin(u_time));
 float fringes=cos(phase*u_boil+u_time*u_speed);
 float hue=fract(phase/TAU+0.20+u_time*u_speed/TAU);
 vec3 bright=gradient(hue);
 vec3 dark=gradient(hue+0.51);
 float stripes=0.5+0.5*fringes;
 vec3 c=mix(dark,bright,stripes);
 float sampleLimit=1.0-smoothstep(1.3,3.5,fwidth(phase*u_boil));
 c=mix(mix(col(0),col(1),0.24),c,sampleLimit);
 c=mix(col(0),c,clamp(0.24+0.90*amp,0.0,1.0));
 if(u_mode==0){
   float wave=0.50+0.5*cos(phase*u_boil+u_time*u_speed);
   c=vec3(clamp(wave*amp,0.0,1.0));
 }
 if(u_truth==1){
   float q1=stroke(abs(r1-0.023),0.0018),q2=stroke(abs(r2-0.023),0.0018);
   c=mix(c,vec3(1.0,0.96,0.1),q1);
   c=mix(c,vec3(0.05,1.0,0.96),q2);
   float axis=stroke(abs(d1.x),0.0006)*stroke(abs(d1.y),0.04)+stroke(abs(d2.x),0.0006)*stroke(abs(d2.y),0.04);
   c=mix(c,vec3(1.0),clamp(axis,0.0,1.0));
 }
 return c;
}
vec3 boundaryBoil(vec2 p){
 vec3 bg=col(0),sum=vec3(0.0);
 float weight=0.0;
 float n=max(4.0,floor(u_density+0.5));
 float angle=atan(p.y,p.x);
 float nearIdx=floor(angle/TAU*n+0.5);
 float sigma=max(0.009,u_gap);
 for(int k=-2;k<=2;k++){
   float index=nearIdx+float(k),a=TAU*index/n;
   vec2 center=pointOnContour(a);
   vec2 forward=pointOnContour(a+0.005)-pointOnContour(a-0.005);
   vec2 tangent=normalize(forward);
   vec2 d=p-center;
   float envelope=exp(-0.5*dot(d,d)/(sigma*sigma));
   float carrier=cos(TAU*u_frequency*dot(d,tangent)-u_time*u_speed+index*0.37+u_motion*0.65*sin(u_time+a*2.0));
   float stripe=0.5+0.5*carrier;
   vec3 high=gradient(index/n+0.27),low=gradient(index/n+0.64);
   if(u_mode==0){high=vec3(1.0);low=vec3(0.04);}
   if(u_mode==1)low=col(1)*0.05;
   vec3 ink=mix(low,high,stripe);
   sum+=envelope*ink;
   weight+=envelope;
   if(u_truth==1){
     float dotCenter=1.0-smoothstep(0.0025,0.0055,length(d));
     sum=mix(sum,vec3(0.9,1.0,0.1)*max(weight,0.2),dotCenter);
   }
 }
 vec3 c=mix(bg,sum/max(weight,0.0001),clamp(weight*0.92,0.0,1.0));
 if(u_truth==1){
   float d=abs(length(p)-shapeRadius(angle));
   c=mix(c,vec3(0.04,0.95,1.0),stroke(d,0.0009)*0.48);
 }
 return c;
}
`;
