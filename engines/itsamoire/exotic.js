// Original procedural interpretations of the research in merrypranxter/moire.
// All fields return a continuous phase BEFORE palette quantization.
const T=2*Math.PI, PHI=(1+Math.sqrt(5))/2;
const star=Array.from({length:5},(_,i)=>[Math.cos(i*Math.PI/5),Math.sin(i*Math.PI/5)]);
const hex=Array.from({length:3},(_,i)=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]);
const fract=x=>x-Math.floor(x);
const dot=(x,y,c,s)=>x*c+y*s;
export const EXOTIC_PRESETS=[
 {id:'supermoire',name:'SUPERMOIRÉ',hint:'Recursive interference envelopes / nested beats'},
 {id:'fibonacci',name:'FIBONACCI FEVER',hint:'Five-direction golden-ratio quasiperiodic bars'},
 {id:'organic-grid',name:'MYCELIAL MESH',hint:'Locally displaced lattices / living woven fringes'},
 {id:'projection',name:'PHANTOM TOPOGRAPHY',hint:'Projected gratings revealing impossible relief'},
 {id:'logspiral',name:'NAUTILUS NEMESIS',hint:'Logarithmic spiral phase collisions'},
 {id:'hyperdisk',name:'HYPERBOLIC HIVE',hint:'Poincaré-disk radial expansion / nested lattice'},
 {id:'diffraction',name:'DIFFRACTION BLOOM',hint:'Interference between distributed circular wave sources'},
 {id:'feedback',name:'RECURSIVE POSSESSION',hint:'Self-warping phase field / bounded recursive geometry'}
];
export function prepareExotic(id,{density:d,beat:b,warp:w,twist:t,seed,advanced:c}){
 const s=seed*.137, f=T*(.8+12*d), depth=c.exoticDetail, ratio=c.exoticRatio, levels=c.exoticLevels;
 const angle=.035+.028*t, ca=Math.cos(angle),sa=Math.sin(angle);
 switch(id){
 case 'supermoire':return (x,y,r,a)=>{
   // Explicit pairwise difference phases, then interference across scales.
   let u=f*x+s,v=f*(1+.035*b)*(x*ca+y*sa)-s*.41;
   let env=Math.cos(u-v),sum=0,amp=1,weight=0,scale=1;
   for(let i=0;i<levels;i++){
     const k=f*scale, g=k*(x*Math.cos(i*angle+.7)+y*Math.sin(i*angle+.7));
     const h=k*(1+.04*b)*(x*Math.cos(i*angle+.75)+y*Math.sin(i*angle+.75));
     env=Math.cos(g-h+env*(1.5+w*.3)+s*.13+i);
     sum+=amp*(env+.32*Math.cos(g+env*t));weight+=amp;scale*=ratio;amp*=.63;
   }
   return depth*(sum/weight)+3*Math.sin(u+v)*(.4+b*.1)+w*4*Math.sin(r*9+a*3+s);
 };
 case 'fibonacci':return (x,y,r,a)=>{
   // Golden-ratio cut-and-project-style bar positions; not a literal Penrose tiling.
   let sum=0,beatSum=0;
   for(let i=0;i<5;i++){
     const [co,si]=star[i],u=dot(x,y,co,si)*f/T+s*.08+i*.27;
     const bar=u+(ratio-1)*fract(u/PHI);
     const v=dot(x,y,co*ca-si*sa,si*ca+co*sa)*f/T*(1+.045*b)+s*.03;
     sum+=Math.cos(T*bar);beatSum+=Math.cos(T*(bar-v));
   }
   return depth*(.25*sum+.3*beatSum)+w*5*Math.sin(r*7+a*5+s);
 };
 case 'organic-grid':return (x,y)=>{
   let u=x,v=y;
   for(let i=0;i<Math.min(levels,4);i++){
     const k=(4+i*3)*ratio,amp=w*.032/(i+1),ox=u,oy=v;
     u+=amp*Math.sin(k*oy+s+i);v+=amp*Math.cos(k*ox-s+i+t);
   }
   const A=Math.cos(f*u)*Math.cos(f*v);
   const B=Math.cos(f*(1+.03*b)*(u*ca+v*sa)+s)*Math.cos(f*(-u*sa+v*ca)-s);
   return depth*(A*.35+B*.35+A*B*.8)+6*Math.sin(f*(u-x)*.5+f*(v-y)*.5);
 };
 case 'projection':return (x,y,r,a)=>{
   // Height-field phase shift, analogous to projected-grating profilometry.
   const z=Math.sin(7*x*ratio+s)*Math.cos(6*y-s)+.7*Math.cos(12*r+t*a)+.35*w*Math.sin(11*(x+y));
   const grating=f*x, projected=f*(x+.07*(1+b)*z)+f*.04*y*t;
   return depth*Math.sin(projected-grating)+depth*.35*Math.cos((projected+grating)*.5)+z*7;
 };
 case 'logspiral':return (x,y,r,a)=>{
   const lr=Math.log(r+.012), arms=3+Math.round(Math.abs(t)*2);
   const u=f*.25*lr+arms*a+s;
   const v=f*.25*(1+.07*b)*lr+(arms+ratio)*a-s*.37+w*Math.sin(a*3+r*10);
   return depth*(Math.cos(u-v)+.35*Math.cos(u)+.35*Math.cos(v))+5*Math.sin((u+v)*.5);
 };
 case 'hyperdisk':return (x,y,r,a)=>{
   // Map the entire plane inside the disk, then use hyperbolic radial distance.
   const rho=r/(r+.35),h=Math.log((1+rho)/(1-rho)),u=h*Math.cos(a),v=h*Math.sin(a);
   let A=0,B=0;
   for(const [co,si] of hex){
     A+=Math.cos(f*.38*dot(u,v,co,si)+s);
     B+=Math.cos(f*.38*(1+.05*b)*dot(u,v,co*ca-si*sa,si*ca+co*sa)+w*Math.sin(h*ratio)+t);
   }
   return depth*(A*B/6+.2*(A+B))+5*Math.cos(h*f*.1+a*6);
 };
 case 'diffraction':{
   const n=Math.min(7,levels+2),sources=Array.from({length:n},(_,i)=>{const a=i*T/n+s*.07;const rr=.12+.04*Math.sin(i*ratio+t);return [rr*Math.cos(a),rr*Math.sin(a),i*ratio];});
   return (x,y,r,a)=>{
     let re=0,im=0;
     for(const [sx,sy,phase] of sources){const dist=Math.hypot(x-sx,y-sy);const q=f*dist+phase+s*.17;re+=Math.cos(q);im+=Math.sin(q);}
     const intensity=(re*re+im*im)/(n*n);
     return depth*(intensity*2-1)+b*7*Math.cos(f*r*.13+a*3)+w*5*Math.sin(re-im);
   };
 }
 case 'feedback':return (x,y)=>{
   let u=x*f*.15+s,v=y*f*.15-s,sum=0,amp=1,weight=0;
   for(let i=0;i<levels;i++){
     const a=Math.sin(u+Math.cos(v)*w),b0=Math.cos(v+Math.sin(u)*t);
     sum+=amp*a*b0;weight+=amp;
     const old=u;u=ratio*a+b0*(1+b*.2)+x*f*.12+i*.35;v=ratio*b0+Math.sin(old)*.8+y*f*.12;
     amp*=.7;
   }
   return depth*sum/weight+4*Math.sin(u+v);
 };
 default:return null;
 }
}
