// Optional continuous-space organelles. No new textures or simulation state.
export const anatomyModes=["off","glass organisms","correlated membranes","mineral veins","plasma nervous system","alchemical skeleton","nested organelles","chimeric anatomy"];
export const anatomyLayouts=["single specimen","floating colonies","branching colony"];
export const anatomyDefaults={anatomyMode:"off",anatomyLayout:"floating colonies",anatomyAmount:.76,anatomyScale:1.3,anatomyStretch:.35,anatomyWarp:.45,anatomyShells:3,anatomyMembrane:.7,anatomyDots:.45,anatomyVeins:.6,anatomyNerves:.6,anatomySkeleton:.5,anatomyGlass:.75,anatomyIridescence:.7,anatomyDepth:.6,anatomyMotion:.35,anatomyRate:.09,anatomyPigment:.65};
export const anatomyPresets=[
["Dichroic Protozoa",{anatomyMode:"glass organisms",anatomyLayout:"floating colonies",anatomyGlass:.95,anatomyIridescence:.95,anatomyShells:4}],
["Membrane Cryptogram",{anatomyMode:"correlated membranes",anatomyLayout:"single specimen",anatomyDots:.95,anatomyMembrane:.88,anatomyShells:4}],
["Mineral Circulatory System",{anatomyMode:"mineral veins",anatomyLayout:"branching colony",anatomyVeins:1,anatomyWarp:.72,anatomyIridescence:.95}],
["Electric Axolotl Brain",{anatomyMode:"plasma nervous system",anatomyLayout:"single specimen",anatomyNerves:1,anatomyWarp:.8,anatomyMotion:.68}],
["Alchemical Exoskeleton",{anatomyMode:"alchemical skeleton",anatomyLayout:"floating colonies",anatomySkeleton:1,anatomyGlass:.55}],
["Opal Endosymbiosis",{anatomyMode:"nested organelles",anatomyLayout:"floating colonies",anatomyShells:5,anatomyDepth:.9,anatomyGlass:.8}],
["Impossible Histology",{anatomyMode:"chimeric anatomy",anatomyLayout:"branching colony",anatomyAmount:.86,anatomyVeins:.85,anatomyNerves:.72,anatomyDots:.68,anatomyShells:4}]
];
export function anatomyEnabled(s){return anatomyModes.indexOf(s.anatomyMode)>0&&s.anatomyAmount>0}
export function anatomyPhase(s,t){let rate=s.anatomyRate||0,o=s.loopOrigin||0;let cycles=s.loopDuration>0?(rate>0?Math.max(1,Math.round(rate*s.loopDuration)):0):0;let phase=s.loopDuration>0?o*rate+(t-o)*cycles/s.loopDuration:t*rate;return Math.PI*2*(phase-Math.floor(phase))}
export function randomAnatomy(rng=Math.random,current="off"){let modes=anatomyModes.slice(1).filter(x=>x!==current),pick=xs=>xs[Math.floor(rng()*xs.length)];return {...anatomyDefaults,anatomyMode:pick(modes),anatomyLayout:pick(anatomyLayouts),anatomyAmount:.52+.4*rng(),anatomyScale:.65+1.8*rng(),anatomyStretch:.1+.65*rng(),anatomyWarp:.2+.65*rng(),anatomyShells:2+Math.floor(rng()*4),anatomyMembrane:.45+.55*rng(),anatomyDots:.25+.7*rng(),anatomyVeins:.35+.65*rng(),anatomyNerves:.35+.65*rng(),anatomySkeleton:.3+.7*rng(),anatomyGlass:.35+.65*rng(),anatomyIridescence:.45+.55*rng(),anatomyDepth:.25+.7*rng(),anatomyMotion:.1+.55*rng(),anatomyRate:.03+.13*rng(),anatomyPigment:.35+.65*rng()}}
export const anatomyGLSL=`
uniform int anatomyMode,anatomyLayout,anatomyShells;
uniform float anatomyAmount,anatomyScale,anatomyStretch,anatomyWarp,anatomyMembrane,anatomyDots,anatomyVeins,anatomyNerves,anatomySkeleton,anatomyGlass,anatomyIridescence,anatomyDepth,anatomyMotion,anatomyPhase,anatomyPigment;
uniform vec3 anatomyColors[5];
vec2 anHash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
mat2 anRot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 anPal(float t){float q=fract(t)*5.;int i=int(floor(q));return mix(anatomyColors[i],anatomyColors[(i+1)%5],smoothstep(0.,1.,fract(q)));}
float anLine(float d,float w,float aa){return 1.-smoothstep(max(0.,w-aa),w+aa,abs(d));}
vec3 applyAnatomy(vec3 host,vec2 uvp){
 if(anatomyMode==0||anatomyAmount<=0.)return host;
 float phase=anatomyPhase,move=anatomyMotion;vec2 orbit=vec2(cos(phase),sin(phase));
 vec2 p=(uvp-.5)*vec2(res.x/res.y,1.)*2.*anatomyScale;
 p+=anatomyWarp*.25*vec2(sin(p.y*3.8+orbit.x*move),sin(p.x*4.2+orbit.y*move));
 vec2 q=p;float key=.37,sep=1.;
 if(anatomyLayout!=0){
  vec2 world=p*(anatomyLayout==1?2.1:1.65),cell=floor(world);float best=1e6,second=1e6;vec2 nearest=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 id=cell+vec2(float(x),float(y)),rnd=anHash(id);vec2 center=id+.5+(rnd-.5)*.76+.06*move*vec2(sin(phase+rnd.x*TAU),cos(phase+rnd.y*TAU));vec2 delta=world-center;float d=dot(delta,delta);if(d<best){second=best;best=d;q=delta;nearest=rnd;}else second=min(second,d);}
  key=nearest.x;sep=sqrt(second)-sqrt(best);
  q=anRot(key*TAU)*q*(2.15+.65*nearest.y);
 }else q*=1.05;
 q=anRot(.26*sin(phase)*move)*q;
 q.x*=1.+anatomyStretch*.7;q.y*=1.-anatomyStretch*.42;
 float rawR=length(q),angle=atan(q.y,q.x);
 // Integer angular harmonics; no fractional-angle texture coordinate seam.
 float contour=1.+anatomyWarp*(.15*cos(3.*angle+key*TAU)+.08*sin(5.*angle-phase*0.+move*sin(phase)));
 float rad=rawR/max(.65,contour);
 float aa=clamp(anatomyScale*4./min(res.x,res.y),.001,.055);
 float mask=1.-smoothstep(.95-aa,1.+aa,rad);
 float edgeFade=anatomyLayout==0?1.:smoothstep(0.,.075,sep);
 mask*=edgeFade;
 float rim=anLine(rad- .96,.018+.018*anatomyMembrane,aa)*edgeFade;
 float shells=0.;for(int i=1;i<=5;i++){if(i>anatomyShells)continue;float r=float(i)/float(anatomyShells+1);shells=max(shells,anLine(rad-r,.014,aa)*(1.-r*.22));}
 float nucleus=1.-smoothstep(.16,.22,rad);
 vec3 mineral=sin(PI*(260.+rad*860.+160.*sin(q.x*5.+q.y*3.))/vec3(650.,530.,440.));mineral*=mineral;
 vec3 pal=anPal(key+rad*.45+.12*sin(phase)*move),tint=mix(pal,mineral,anatomyIridescence*.8);
 vec3 col=host;bool fusion=anatomyMode==7;
 if(anatomyMode==1||anatomyMode==6||fusion){
  float convex=sqrt(max(0.,1.-rad*rad)),fresnel=pow(1.-convex,2.);
  vec3 glass=mix(host,tint,.22+anatomyGlass*.38);
  glass*=.68+convex*.48*anatomyDepth;
  glass+=tint*fresnel*.6*anatomyIridescence;
  float shine=pow(max(0.,1.-length(q-vec2(-.28,.30))*.9),9.);
  glass+=vec3(1.,.92,.98)*shine*.7*anatomyGlass;
  col=mix(col,glass,mask*anatomyGlass*.9);
  col=mix(col,tint,shells*mask*anatomyMembrane*.7);
 }
 if(anatomyMode==2||fusion){
  vec2 lattice=q*(25.+anatomyDots*23.),id=floor(lattice),rnd=anHash(id),f=fract(lattice)-.5;
  vec2 dipole=(rnd-.5)*.48;float dots=max(1.-smoothstep(.10,.17,length(f-dipole)),1.-smoothstep(.08,.15,length(f+dipole*.9)));
  float membrane=max(rim,shells*mask),resolve=1.-smoothstep(.025,.07,aa);
  col=mix(col,anPal(key+rad*.8+rnd.x*.18),dots*membrane*anatomyDots*resolve);
  col=mix(col,tint,membrane*anatomyMembrane*.65);
 }
 if(anatomyMode==3||fusion){
  float v=sin(q.x*8.+2.*sin(q.y*5.))+sin(q.y*7.+1.7*cos(q.x*4.));
  float vein=anLine(v,.08,aa*7.)*.7+anLine(sin(rad*20.+3.*cos(4.*angle)),.055,aa*10.)*.3;
  col=mix(col,tint,clamp(vein,0.,1.)*mask*anatomyVeins);
 }
 if(anatomyMode==4||fusion){
  float branch=0.;for(int i=0;i<3;i++){vec2 z=anRot(float(i)*PI/3.+key)*q;float d=abs(z.y+.12*sin(z.x*8.+move*sin(phase)));branch=max(branch,anLine(d,.018,aa)*(1.-smoothstep(.65,1.,abs(z.x))));}
  float nerve=max(branch,anLine(sin(rad*14.+5.*angle+move*sin(phase)),.06,aa*8.)*.4);
  col+=anPal(key+.42+rad*.5)*nerve*mask*anatomyNerves*.88;
 }
 if(anatomyMode==5||fusion){
  float spokes=anLine(sin(6.*angle),.11,aa/max(.12,rad)*6.);
  float struts=anLine(rad-(.55+.10*cos(6.*angle)),.022,aa);
  col=mix(col,mix(tint,vec3(.85,.91,1.),.25),max(struts,spokes*smoothstep(.2,.35,rad))*mask*anatomySkeleton);
 }
 if(anatomyMode==6||fusion){
  float organ=0.;for(int i=0;i<5;i++){float a=float(i)*TAU/5.+key*TAU;vec2 pos=vec2(cos(a),sin(a))*.46;float d=length(q-pos);organ=max(organ,anLine(d-.13,.019,aa));}
  col=mix(col,anPal(key+.65+rad*.2),max(organ,nucleus*.7)*mask*anatomyDepth);
 }
 if(anatomyLayout==2){float web=anLine(sep,.04,aa*2.)*.45;col=mix(col,anPal(key+.3),web*anatomyVeins*anatomyDepth);}
 col=mix(col,mix(tint,anPal(key+.8),anatomyPigment),rim*anatomyMembrane);
 return clamp(mix(host,col,anatomyAmount),0.,1.);
}
`;
export function buildAnatomyPost(basePost){const anchor="void main(){vec2 q=uv-.5;",finish="frag=vec4(colorGrade(col),1.);";if(!basePost.includes(anchor)||!basePost.includes(finish))throw Error("Anatomy post integration point changed");return basePost.replace(anchor,()=>anatomyGLSL+"\n"+anchor).replace(finish,()=>"col=applyAnatomy(col,p);"+finish)}
