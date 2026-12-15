import * as T from 'three';
import {createAtmosphere} from './atmosphere.js';
import {buildLandscape} from './landscape.js';
import {buildLife} from './atmospheric-life.js';

// Original museum environments. A fixed walkable floor and static horizon
// surround the visitor; only the art moves, never the camera or floor.
export const WORLDS=[
 {id:'worlds@1',title:'The Cathedral of Unreasonable Frequencies',background:0x100f25,palette:[0x5632d4,0xd66ae4,0x62e8e1,0xffd17d],mode:0},
 {id:'worlds@2',title:'The Garden of Forbidden Symmetries',background:0x111e29,palette:[0x297ee8,0x58e5bc,0xd6ea78,0xfb85cf],mode:1},
 {id:'worlds@3',title:'A Quiet Place Between Equations',background:0x19122b,palette:[0x8666e7,0xd898df,0x8be1ec,0xffc68e],mode:2}
];
const TAU=Math.PI*2;
export function getWorld(id){return WORLDS.find(w=>w.id===id)||null}
export function worldLayout(id){const w=getWorld(id);return w?{width:24,depth:24,bounds:{x:11.35,z:11.35},spawn:{x:0,z:7},exit:{x:0,z:11.7,rotation:Math.PI},world:w}:null}
function curve(out,fn,n){let a=fn(0);for(let i=1;i<=n;i++){let b=fn(i/n);out.push(...a,...b);a=b}}
function lines(group,points,color,opacity=1){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const m=new T.LineBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
 const mesh=new T.LineSegments(g,m);group.add(mesh);return mesh;
}
function solid(group,geometry,color,x,y,z){
 const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color}));m.position.set(x,y,z);group.add(m);return m
}
export function buildWorld(group,id){
 const layout=worldLayout(id);if(!layout)throw Error('Unknown installation '+id);
 const w=layout.world,p=w.palette,animated=[],surfaces=[];
 const landscape=buildLandscape(group,w);
 const floor=solid(group,new T.BoxGeometry(24,.2,24),0x24243a,0,-.1,0);
 // Quiet floor marks, useful orientation reference in every environment.
 const grid=[];for(let x=-12;x<=12;x+=2)grid.push(x,.012,-12,x,.012,12,-12,.012,x,12,.012,x);
 lines(group,grid,0x78758b,.27);
 const rim=[];for(const y of [.06,1.0])for(let j=0;j<4;j++){
  const a=j*TAU/4+Math.PI/4,b=a+TAU/4,r=16.8;
  rim.push(r*Math.cos(a),y,r*Math.sin(a),r*Math.cos(b),y,r*Math.sin(b));
 }
 lines(group,rim,p[0],.5);
 // Distant enclosure behind the peripheral terrain; the platform bounds
 // remain unchanged. The environment extends past the walkable area.
 for(let i=0;i<4;i++){const a=i*Math.PI/2;
  const wall=solid(group,new T.BoxGeometry(66,28,.25),w.background,Math.sin(a)*33,14,Math.cos(a)*33);wall.rotation.y=a;surfaces.push(wall);
 }
 const ceiling=solid(group,new T.BoxGeometry(66,.15,66),w.background,0,28,0);surfaces.push(ceiling);
 const atmosphere=createAtmosphere(w,surfaces);
 if(w.mode===0){
  // Suspended interlaced harmonics, with a stable radial structure.
  for(let k=0;k<4;k++){
   const layer=new T.Group();layer.position.y=7.7+k*.65;group.add(layer);
   const pts=[];
   for(let j=0;j<18;j++){const phase=j*TAU/18;
    curve(pts,t=>{let a=t*TAU;let r=4.1+k*.78+1.3*Math.cos(5*a+phase);
     return [r*Math.cos(a+phase),1.35*Math.sin(3*a+phase+k*.4),r*Math.sin(a+phase)]},144);
   }
   lines(layer,pts,p[k],.82);animated.push({object:layer,axis:'y',rate:(k%2?-1:1)*(.025+k*.006),base:0});
  }
  const ribs=[];for(let j=0;j<24;j++){const a=j*TAU/24;curve(ribs,t=>{const r=10.5*Math.sin(t*Math.PI/2);return [r*Math.cos(a),12-7*t,r*Math.sin(a)]},32)}
  lines(group,ribs,p[0],.43);
 }else if(w.mode===1){
  // Quasiperiodic peripheral structures: all above or outside visitor reach.
  for(let k=0;k<4;k++){
   const pts=[];
   for(let j=0;j<8;j++){
    const a=(j+k/4)*TAU/8,rx=10.65*Math.cos(a),rz=10.65*Math.sin(a);
    for(let m=0;m<5;m++)curve(pts,t=>{const q=t*TAU*2+m*TAU/5,r=.22+1.05*Math.sin(Math.PI*t)**2;
     return [rx+r*Math.cos(q),3.25+8*t,rz+r*Math.sin(q)]},55);
   }
   lines(group,pts,p[k],.84);
   const layer=new T.Group();layer.position.y=8.5+k*.45;group.add(layer);
   const stars=[];for(let j=0;j<12;j++){
    const a=j*TAU/12+k*.12;curve(stars,t=>{const b=t*TAU;const r=5.5+2.25*Math.cos(5*b);
     return [r*Math.cos(b+a),.75*Math.sin(5*b),r*Math.sin(b+a)]},100);
   }
   lines(layer,stars,p[k],.62);animated.push({object:layer,axis:'y',rate:(k%2?-1:1)*.018,base:0});
  }
 }else{
  // Slow layered wave canopies, suspended safely over the stationary floor.
  for(let k=0;k<4;k++){
   const layer=new T.Group();layer.position.y=7.6+k*.65;group.add(layer);const pts=[];
   for(let j=0;j<19;j++){const z=-9+j;
    curve(pts,t=>{const x=-10+20*t;return [x,1.4*Math.sin(.55*x+k*.6)*Math.cos(.43*z+k*.7)+.38*Math.cos(.94*x+.45*z),z]},84);
   }
   lines(layer,pts,p[k],.68);animated.push({object:layer,axis:'bob',rate:.18+k*.035,base:layer.position.y});
  }
  const halos=[];for(let j=0;j<6;j++)curve(halos,t=>{const a=t*TAU,r=4.6+j*.82;return [r*Math.cos(a),11.9,r*Math.sin(a)]},96);
  lines(group,halos,p[2],.45);
 }
 const life=buildLife(group,w);
 let time=0;
 return {floor,layout,background:w.background,atmosphere,landscape,life,update(dt,level){
  atmosphere.update(dt,level);life.update(dt,level);
  if(!level)return;time+=Math.max(0,Math.min(.05,dt));
  for(const a of animated){if(a.axis==='bob')a.object.position.y=a.base+.35*Math.sin(time*a.rate);else a.object.rotation.y=time*a.rate;}
 }};
}
