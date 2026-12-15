// A pair of independently oriented fields, evaluated in the warped coordinate system.
// All wave values are bounded; coefficients are prepared once per render.
const TAU=2*Math.PI, SQ3=Math.sqrt(3);
const pent=Array.from({length:5},(_,i)=>[Math.cos(i*TAU/5),Math.sin(i*TAU/5)]);
function wave(type,x,y,f,phase){
  switch(type){
    case 1:return Math.cos(f*Math.hypot(x,y)+phase);
    case 2:return Math.cos(f*Math.hypot(x,y)+5*Math.atan2(y,x)+phase);
    case 3:return .5*(Math.cos(f*x+phase)+Math.cos(f*y+phase));
    case 4:return (Math.cos(f*x+phase)+Math.cos(f*(-.5*x+SQ3*.5*y)+phase)+Math.cos(f*(-.5*x-SQ3*.5*y)+phase))/3;
    case 5:return Math.cos(f*(x*x-y*y)+phase);
    case 6:{let sum=0;for(const [c,s] of pent)sum+=Math.cos(f*(x*c+y*s)+phase);return sum/5;}
    default:return Math.cos(f*x+phase);
  }
}
export function prepareCollision(c){
  if(c.collisionStrength===0)return null;
  const a=c.collisionAngle*Math.PI/180,b=(c.collisionAngle+c.collisionDetune)*Math.PI/180;
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const f=TAU*c.collisionFrequency,fb=f*c.collisionRatio;
  return (x,y,p)=>{
    const u=wave(c.fieldA,x*ca+y*sa,-x*sa+y*ca,f,c.collisionPhaseA);
    const bx=x-c.collisionX,by=y-c.collisionY;
    const v=wave(c.fieldB,bx*cb+by*sb,-bx*sb+by*cb,fb,c.collisionPhaseB);
    let g;
    switch(c.collisionBlend){
      case 1:g=(u+v)*.5;break;
      case 2:g=(u-v)*.5;break;
      case 3:g=Math.abs(u-v)-1;break;
      case 4:g=Math.max(u,v);break;
      case 5:g=Math.min(u,v);break;
      case 6:g=Math.sin(Math.PI*(u+v));break;
      default:g=u*v;
    }
    return p*(1-c.collisionStrength*c.collisionMix)+c.collisionStrength*c.collisionDepth*g;
  };
}
