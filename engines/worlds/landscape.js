import * as T from 'three';
const TAU=2*Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const LANDSCAPE={inner:12,outer:33,angular:128,rings:24};
// Fixed square annulus beyond the walkable floor; no teleport targets.
export function landscapePoint(mode,u,v){
 const a=u*TAU,c=Math.cos(a),s=Math.sin(a),r=12+21*v;
 const x=r*c/Math.max(Math.abs(c),Math.abs(s)),z=r*s/Math.max(Math.abs(c),Math.abs(s));
 const fade=smooth(0,.28,v),outer=smooth(.30,.9,v);
 let height;
 if(mode===0)height=2.4+3.2*Math.cos(6*a+v*7)**2+2.1*Math.sin(3*a-v*10)+2.7*outer;
 else if(mode===1)height=1.8+2.2*Math.sin(7*a+v*8)+2.4*Math.cos(11*a-v*5)+4.7*outer;
 else height=1.3+2.6*Math.cos(3*a+v*9)+1.3*Math.sin(9*a+v*7)+2.6*outer;
 return [x,-.65+fade*height,z];
}
export function terrainData(mode){
 const positions=[],indices=[],tones=[];
 const {angular:n,rings:m}=LANDSCAPE;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,p=landscapePoint(mode,u,v);positions.push(...p);
  tones.push(clamp(.36+.21*Math.sin(u*TAU*5+v*8)+.22*v+.12*Math.cos(p[1]*1.3),0,1));
 }
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;indices.push(a,b,c,b,d,c);
 }
 return {positions,indices,tones};
}
function lineMesh(group,pts,color,opacity){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const m=new T.LineBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:false});
 const line=new T.LineSegments(g,m);group.add(line);return line;
}
function segment(out,a,b){out.push(...a,...b)}
export function buildLandscape(group,w){
 const data=terrainData(w.mode),g=new T.BufferGeometry(),colors=[];
 g.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));g.setIndex(data.indices);
 const base=new T.Color(w.background),a=new T.Color(w.palette[0]),b=new T.Color(w.palette[2]),c=new T.Color();
 for(const t of data.tones){c.copy(a).lerp(b,t).lerp(base,.49);colors.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const terrain=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));group.add(terrain);
 const contours=[],spokes=[];
 for(let j=1;j<=LANDSCAPE.rings;j+=2)for(let i=0;i<LANDSCAPE.angular;i++){
  const a=landscapePoint(w.mode,i/LANDSCAPE.angular,j/LANDSCAPE.rings),b=landscapePoint(w.mode,(i+1)/LANDSCAPE.angular,j/LANDSCAPE.rings);
  a[1]+=.035;b[1]+=.035;segment(contours,a,b);
 }
 for(let i=0;i<LANDSCAPE.angular;i+=4)for(let j=0;j<LANDSCAPE.rings;j++){
  const a=landscapePoint(w.mode,i/LANDSCAPE.angular,j/LANDSCAPE.rings),b=landscapePoint(w.mode,i/LANDSCAPE.angular,(j+1)/LANDSCAPE.rings);
  a[1]+=.045;b[1]+=.045;segment(spokes,a,b);
 }
 lineMesh(group,contours,w.palette[2],.36);lineMesh(group,spokes,w.palette[1],.22);
 const structures=[[],[]];
 for(let j=0;j<12;j++){
  const a=j*TAU/12+.17,r=23+(j%3)*2,x=r*Math.cos(a),z=r*Math.sin(a),height=12+2*Math.sin(j*2.4);
  const point=t=>{
   const q=t*TAU;
   if(w.mode===0){const R=2.9+.7*Math.cos(5*q);return [x+R*Math.cos(q),height+R*Math.sin(q),z+.6*Math.sin(3*q)]}
   if(w.mode===1){const R=2.5+1.1*Math.cos(4*q);return [x+R*Math.cos(q),height+1.6*Math.sin(3*q),z+R*Math.sin(q)]}
   return [x+3.4*Math.cos(q),height+1.4*Math.sin(q*3),z+2.1*Math.sin(q)];
  };
  for(let k=0;k<96;k++)segment(structures[j%2],point(k/96),point((k+1)/96));
 }
 structures.forEach((pts,i)=>lineMesh(group,pts,w.palette[i+1],.64));
 // Fixed low perimeter railing with a gap for the return portal.
 const rail=[],corners=[[-11.8,-11.8],[11.8,-11.8],[11.8,11.8],[-11.8,11.8]];
 for(const y of [.12,.92])for(let i=0;i<4;i++){
  const a=corners[i],b=corners[(i+1)%4];
  if(i===2){segment(rail,[a[0],y,a[1]],[1.65,y,11.8]);segment(rail,[-1.65,y,11.8],[b[0],y,b[1]])}
  else segment(rail,[a[0],y,a[1]],[b[0],y,b[1]]);
 }
 for(let i=-11;i<=11;i+=2){for(const x of [-11.8,11.8])segment(rail,[x,.12,i],[x,.92,i]);segment(rail,[i,.12,-11.8],[i,.92,-11.8]);if(Math.abs(i)>1.65)segment(rail,[i,.12,11.8],[i,.92,11.8]);}
 lineMesh(group,rail,w.palette[2],.75);
 return {terrain,triangles:data.indices.length/3};
}
