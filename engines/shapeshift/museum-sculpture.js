import * as T from 'three';
import {defaults,makeGeometry} from './geometry.js';
// Exhibition geometry is built from the original source, not a billboard.
// A compact procedural color skin is intentionally independent of Noise Candy.
export function makeSculpture(def){
 const recipe=def.recipe,params={...defaults,...recipe.shape};
 const g=makeGeometry(params);
 try{
  g.computeBoundingBox();const size=g.boundingBox.getSize(new T.Vector3());
  const span=Math.max(size.x,size.y,size.z);
  const triangles=(g.index?.count||g.attributes.position.count)/3;
  if(!Number.isFinite(span)||span<.0001||triangles>45000)throw Error('Sculpture exceeds gallery geometry budget');
  g.scale(2.35/span,2.35/span,2.35/span);g.computeBoundingBox();g.computeBoundingSphere();
  const p=g.attributes.position;
  const palette=recipe.palette.map(c=>new T.Color(c));
  const colors=new Float32Array(p.count*3);
  const c=new T.Color();
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const f=.5+.5*Math.sin(3.6*x+2.8*y+2.3*z+1.4*Math.sin(5*z-3*y)+.7*Math.cos(7*x+2*y));
   const t=f*(palette.length-1),j=Math.min(palette.length-2,Math.floor(t));
   c.copy(palette[j]).lerp(palette[j+1],t-j);
   colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:40,specular:0x777777});
  return {mesh:new T.Mesh(g,material),triangles};
 }catch(error){g.dispose();throw error}
}
