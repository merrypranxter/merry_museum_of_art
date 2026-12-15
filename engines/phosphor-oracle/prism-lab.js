// Chimeric Prism Cathedral concepts adapted from the user's archived collection.
// Source details and mathematical differences are documented in docs/CHIMERIC_PRISM.md.
export const prismModes=["off","cathedral","glass correlations","stress mineral","diffraction fans","plasma filaments","alchemical mandala","chimeric fusion"];
export const prismDefaults={prismMode:"off",prismAmount:.65,prismScale:1.15,prismFold:8,prismWarp:.25,prismGlass:.55,prismDots:55,prismCorrelation:.75,prismRetardance:1.1,prismBiref:.7,prismDiffraction:.45,prismPlasma:.55,prismSymbols:.55,prismStereo:.35,prismContrast:.25,prismFatigue:.25,prismMotion:.4,prismRate:.08,prismJewel:.25};
export const prismPresets=[
 ["Chimeric Prism Cathedral",{prismMode:"chimeric fusion",prismAmount:.82,prismFold:8,prismGlass:.65,prismBiref:.85,prismPlasma:.6,prismSymbols:.8}],
 ["Hidden Glass Architecture",{prismMode:"glass correlations",prismAmount:.9,prismGlass:1,prismCorrelation:.95,prismDots:66,prismWarp:.35}],
 ["Crossed Polarizers",{prismMode:"stress mineral",prismAmount:.9,prismBiref:1,prismRetardance:1.8,prismScale:1.4}],
 ["Diffraction Reliquary",{prismMode:"diffraction fans",prismAmount:.88,prismDiffraction:1,prismFold:12,prismScale:.95}],
 ["Plasma Sacrament",{prismMode:"plasma filaments",prismAmount:.85,prismPlasma:1,prismWarp:.72,prismFatigue:.55}],
 ["Alchemical Rose Window",{prismMode:"alchemical mandala",prismAmount:.85,prismSymbols:1,prismFold:6,prismStereo:.75}],
 ["Iridescent Architecture",{prismMode:"cathedral",prismAmount:.9,prismBiref:.85,prismStereo:.5,prismContrast:.5}]
];
const TAU=Math.PI*2,fract=x=>x-Math.floor(x);
export function prismPhase(s,t){let rate=s.prismRate||0;if(s.loopDuration>0){let origin=s.loopOrigin||0,cycles=rate>0?Math.max(1,Math.round(rate*s.loopDuration)):0;return TAU*fract(origin*rate+(t-origin)*cycles/s.loopDuration)}return TAU*fract(t*rate)}
export function randomPrism(rng=Math.random,current="off"){let pool=prismModes.filter(x=>x!=="off"&&x!==current),pick=a=>a[Math.floor(rng()*a.length)];return {...prismDefaults,prismMode:pick(pool),prismAmount:.45+.45*rng(),prismScale:.65+1.2*rng(),prismFold:pick([4,6,8,10,12]),prismWarp:.12+.6*rng(),prismGlass:.3+.7*rng(),prismDots:25+Math.floor(rng()*66),prismCorrelation:.35+.65*rng(),prismRetardance:.5+1.8*rng(),prismBiref:.35+.65*rng(),prismDiffraction:.3+.7*rng(),prismPlasma:.3+.7*rng(),prismSymbols:.3+.7*rng(),prismStereo:.65*rng(),prismContrast:.5*rng(),prismFatigue:.45*rng(),prismMotion:.15+.45*rng(),prismRate:.025+.12*rng(),prismJewel:.45*rng()}}
export function prismEnabled(s){return prismModes.indexOf(s.prismMode)>0&&s.prismAmount>0}
export const prismGLSL=`
uniform int prismMode,prismFold;
uniform float prismAmount,prismScale,prismWarp,prismGlass,prismDots,prismCorrelation,prismRetardance,prismBiref,prismDiffraction,prismPlasma,prismSymbols,prismStereo,prismContrast,prismFatigue,prismMotion,prismPhase,prismJewel;
uniform vec3 prismColors[5];
mat2 cpRot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float cpHash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float cpNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cpHash(i),cpHash(i+vec2(1,0)),f.x),mix(cpHash(i+vec2(0,1)),cpHash(i+vec2(1,1)),f.x),f.y);}
float cpFBM(vec2 p){float n=0.,a=.5;for(int i=0;i<3;i++){n+=a*cpNoise(p);p=cpRot(.52)*p*2.03+vec2(12.34,56.78);a*=.5;}return n;}
float cpHexagram(vec2 p,float r){const vec4 k=vec4(-.5,.8660254038,.5773502692,1.7320508076);p=abs(p);p-=2.*min(dot(k.xy,p),0.)*k.xy;p-=2.*min(dot(k.yx,p),0.)*k.yx;p-=vec2(clamp(p.x,r*k.z,r*k.w),r);return length(p)*sign(p.y);}
float cpTriangle(vec2 p,float r){const float k=1.7320508076;p.x=abs(p.x)-r;p.y+=r/k;if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)*.5;p.x-=clamp(p.x,-2.*r,0.);return -length(p)*sign(p.y);}
float cpRing(vec2 p,float r){return abs(length(p)-r);}
float cpLine(float d,float width){float aa=clamp(fwidth(d),.0005,.04);return 1.-smoothstep(max(0.,width-aa),width+aa,abs(d));}
vec3 cpPalette(float t){float q=fract(t)*5.;int i=int(floor(q));return clamp(linear_to_srgb(oklab_to_linear(mix(linear_to_oklab(srgb_to_linear(prismColors[i])),linear_to_oklab(srgb_to_linear(prismColors[(i+1)%5])),fract(q)))),0.,1.);}
vec3 cpMineral(float gamma){vec3 a=sin(PI*gamma/vec3(650.,530.,440.));return a*a;}
float cpDot(vec2 p){vec2 id=floor(p),q=fract(p)-.5;float rnd=cpHash(id);vec2 jitter=vec2(cpHash(id+17.3),cpHash(id+43.1))-.5;float d=length(q-jitter*.48);float aa=clamp(max(length(dFdx(p)),length(dFdy(p))),.025,.35);return step(.65,rnd)*(1.-smoothstep(.115-aa*.3,.115+aa,d))*(1.-smoothstep(.5,1.4,max(length(dFdx(p)),length(dFdy(p)))));}
vec3 applyChimeric(vec3 host,vec3 memoryColor,vec2 uvp){
 if(prismMode==0||prismAmount<=0.)return host;
 vec2 q=(uvp-.5)*vec2(res.x/res.y,1.)*2.*prismScale;
 float phase=prismPhase,move=prismMotion;vec2 orbit=vec2(cos(phase),sin(phase));
 vec2 p=q+prismWarp*.24*vec2(sin(q.y*4.+orbit.x*move),cos(q.x*3.+orbit.y*move));
 float rad=length(p),ang=atan(p.y,p.x),sector=TAU/float(max(3,prismFold)),fold=abs(mod(ang+sector*.5+move*.22*sin(phase),sector)-sector*.5);
 vec2 fp=rad*vec2(cos(fold),sin(fold));
 float star=cpHexagram(cpRot(.13*move*sin(phase))*p,.56);
 float arch=cpRing(fp-vec2(.46,0.),.23)-.025;
 float outer=cpRing(p,.91)-.022;
 float sdf=min(star,min(arch,outer));
 float field=cpFBM(p*3.4+orbit*move*.35);
 vec3 pal=cpPalette(field*.8+rad*.24+.13*sin(phase)*move);
 vec3 col=host;float inside=1.-smoothstep(-.035,.10,sdf);
 bool fusion=prismMode==7;
 if(prismMode==1||fusion){
  vec3 glass=mix(host,pal,.55);
  col=mix(col,glass,.58*inside);
  float outlines=max(cpLine(star,.014),max(cpLine(arch,.016),cpLine(outer,.012)));
  col=mix(col,cpPalette(field+.43),outlines*.86);
 }
 if(prismMode==3||prismMode==1||fusion){
  vec2 s1=orbit*.62,s2=-vec2(orbit.y,orbit.x)*.49;
  float stress=.085/(length(p-s1)+.065)+.085/(length(p-s2)+.065);
  float gamma=prismRetardance*(stress*1100.+abs(sdf)*850.+field*420.);
  vec3 mineral=cpMineral(gamma);float mask=prismMode==3?.8:inside*.82;
  col=mix(col,mix(mineral,pal,.24),mask*prismBiref);
 }
 if(prismMode==2||fusion){
  // Dot dipoles share a hash lattice; radial or tangential displacement reveals correlation.
  vec2 lattice=p*prismDots;float theta=.7*prismCorrelation*inside;
  vec2 dir=vec2(cos(theta+ang),sin(theta+ang));
  vec2 displaced=lattice+dir*(.4+1.6*prismCorrelation);
  float d1=cpDot(lattice),d2=cpDot(displaced);
  float dots=max(d1,d2*.8),mask=mix(dots,dots*inside,prismCorrelation*.65);
  vec3 inkcol=cpPalette(field+.5+.15*inside);
  col=mix(col,inkcol,mask*prismGlass*.92);
  col=mix(col,pal,inside*prismGlass*.18);
 }
 if(prismMode==4||fusion){
  // Integer angular harmonics avoid an atan branch-cut seam.
  float freq=48.+prismDots*.8;
  float wave=rad*freq+ang*float(prismFold*2)+move*sin(phase)*2.;
  float fade=1.-smoothstep(.9,3.2,fwidth(wave));
  float fans=pow(.5+.5*sin(wave),6.)*fade;
  float band=.5+.5*sin(rad*9.+ang*float(prismFold));
  vec3 spectral=spectralColor(405.+band*285.);
  col=mix(col,spectral,fans*prismDiffraction*.8);
 }
 if(prismMode==5||fusion){
  float fil=0.;
  for(int i=1;i<=3;i++){float k=float(i);vec2 z=cpRot(k*.88+move*.35*sin(phase))*p;
   float dist=abs(z.y+.25*sin(z.x*(3.+k)+orbit.x*k*move)+.16*sin(z.x*9.+orbit.y*k));
   fil=max(fil,.018/(dist+.018));}
  float along=.024/(abs(sdf-(field-.4)*.18)+.024);
  fil=max(fil,along*.72);
  col=mix(col,cpPalette(field+.58+rad*.15),clamp(fil*prismPlasma*.93,0.,1.));
 }
 if(prismMode==6||prismMode==1||fusion){
  float d=1.;
  for(int i=0;i<6;i++){float a=TAU*float(i)/6.+move*.25*sin(phase);vec2 z=cpRot(-a)*(p-vec2(cos(a),sin(a))*.72);float f=i%3==0?abs(cpHexagram(z,.075)):i%3==1?abs(cpTriangle(z,.083)):cpRing(z,.09);d=min(d,f);}
  float symbols=cpLine(d,.011);
  col=mix(col,cpPalette(.85+field*.2),symbols*prismSymbols);
 }
 if(prismStereo>0.&&(prismMode==1||prismMode==6||fusion)){
  float red=cpLine(sdf-.017,.009),blue=cpLine(sdf+.017,.009);
  col=mix(col,vec3(1.,.07,.19),red*prismStereo*.8);col=mix(col,vec3(.07,.25,1.),blue*prismStereo*.8);
 }
 if(prismContrast>0.){
  vec2 id=floor(p*8.);float parity=mod(id.x+id.y,2.);
  float zone=cpLine(abs(sdf)-.14,.05);
  col=mix(col,mix(prismColors[0],prismColors[3],parity),zone*prismContrast*.52);
 }
 // Reuse existing optical history, not a fourth full-size texture.
 if(prismFatigue>0.){vec3 lab=linear_to_oklab(srgb_to_linear(clamp(memoryColor,0.,1.)));vec3 opponent=clamp(linear_to_srgb(oklab_to_linear(vec3(clamp(lab.x,.25,.83),-lab.yz))),0.,1.);col=mix(col,opponent,prismFatigue*.3*clamp(length(memoryColor-host),0.,1.));}
 // Jewel-tone constraint is optional; it never affects the ordinary Candy renderer.
 float luma=dot(col,vec3(.2126,.7152,.0722));vec3 jewel=mix(col,pal*.35,.5*(1.-smoothstep(.05,.24,luma)));jewel=mix(jewel,pal*.9,.45*smoothstep(.7,.98,luma));col=mix(col,jewel,prismJewel);
 return clamp(mix(host,col,prismAmount),0.,1.);
}
`;
export function buildPrismPost(basePost){const anchor="void main(){vec2 q=uv-.5;",finish="frag=vec4(colorGrade(col),1.);";if(!basePost.includes(anchor)||!basePost.includes(finish))throw Error("Prism post integration point changed");return basePost.replace(anchor,()=>prismGLSL+"\n"+anchor).replace(finish,()=>"col=applyChimeric(col,adapt,p);"+finish)}
