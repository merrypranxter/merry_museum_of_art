// Wang edge sockets: N,E,S,W in bits 0..3. All 16 combinations exist.
export const laws=["inheritance","quantum","territories","predation","cannibal","mosaic"];
const FULL=65535,opp=[2,3,0,1],bits=[1,2,4,8];
const counts=new Uint8Array(65536);
for(let i=1;i<65536;i++)counts[i]=counts[i>>1]+(i&1);
const socket=Array.from({length:4},(_,d)=>[0,1].map(v=>{let m=0;for(let g=0;g<16;g++)if(((g>>d)&1)===v)m|=1<<g;return m}));
export function compatible(a,b,d){return ((a>>d)&1)===((b>>opp[d])&1)}
export function neighbors(n,k){let x=k%n,y=(k/n)|0;return [y>0?k-n:-1,x<n-1?k+1:-1,y<n-1?k+n:-1,x>0?k-1:-1]}
export class Garden{
 constructor(world){this.w=world;let n=world.n,l=n*n;this.adj=new Int32Array(l*4);for(let k=0;k<l;k++)this.adj.set(neighbors(n,k),k*4);this.species=new Uint8Array(l);this.nextSpecies=new Uint8Array(l);this.domains=new Uint16Array(l);this.entropy=new Float32Array(l);this.age=new Uint16Array(l);this.nutrient=new Float32Array(l);this.nextFood=new Float32Array(l);this.nextGene=new Uint8Array(l);this.open=[];this.failures=0;this.collapses=0;this.invasions=0;this.population=new Uint32Array(4);for(let k=0;k<l;k++){let x=k%n,y=k/n|0;this.species[k]=(x>=n/2?1:0)+(y>=n/2?2:0);this.nutrient[k]=.4+world.rand()*.5;this.domains[k]=1<<world.genes[k]}this.measure()}
 measure(){this.population.fill(0);for(let s of this.species)this.population[s]++}
 region(k){let n=this.w.n,x=k%n,y=k/n|0;return (x>=n/2?1:0)+(y>=n/2?2:0)}
 law(k){let local=this.w.fractures?.law(k);if(local&&local!=="global")return local;return this.w.s.law==="mosaic"?["quantum","territories","predation","cannibal"][this.region(k)]:this.w.s.law}
 // Local WFC: reopen a connected patch, constrain against its fixed exterior,
 // propagate domains to arc consistency, then collapse minimum entropy cells.
 // A failed attempt restores every original tile (including fossils).
 solve(cx,cy,radius){
  let w=this.w,n=w.n,s=w.s,patch=[],inside=new Set();w.hybrid?.prepare();radius=Math.min(6,Math.max(1,radius));let region=w.fractures?.id(cy*n+cx)||0;
  for(let y=Math.max(0,cy-radius);y<=Math.min(n-1,cy+radius);y++)for(let x=Math.max(0,cx-radius);x<=Math.min(n-1,cx+radius);x++){let k=y*n+x;if(Math.abs(x-cx)+Math.abs(y-cy)<=radius&&!w.locked[k]&&(!w.s.regionEnabled||(w.fractures?.id(k)||0)===region)){patch.push(k);inside.add(k)}}
  if(!patch.length)return false;
  let dom=new Map(),queue=[],queued=new Set();
  const push=k=>{if(!queued.has(k)){queue.push(k);queued.add(k)}};
  for(let k of patch){let m=FULL;for(let d=0;d<4;d++){let q=this.adj[k*4+d];if(q>=0&&!inside.has(q))m&=socket[d][(w.genes[q]>>opp[d])&1]}dom.set(k,m);push(k)}
  const propagate=()=>{while(queue.length){let k=queue.pop();queued.delete(k);let m=dom.get(k);if(!m)return false;for(let d=0;d<4;d++){let q=this.adj[k*4+d];if(!inside.has(q))continue;let allowed=0;if(m&socket[d][0])allowed|=socket[opp[d]][0];if(m&socket[d][1])allowed|=socket[opp[d]][1];let old=dom.get(q),next=old&allowed;if(next!==old){if(!next)return false;dom.set(q,next);push(q)}}}return true};
  if(!propagate()){this.failures++;return false}
  while(true){let best=-1,min=17,ties=0;for(let k of patch){let c=counts[dom.get(k)];if(c<=1)continue;if(c<min){best=k;min=c;ties=1}else if(c===min&&w.rand()<1/(++ties))best=k}if(best<0)break;
   let mask=dom.get(best),weights=[],sum=0,preferred=this.species[best];for(let g=0;g<16;g++)if(mask&(1<<g)){let weight=1+s.bias*(g%4===preferred?4:0)+s.coupling*(g===w.genes[best]?2:0);weight*=w.hybrid?.weight(best,g)??1;sum+=weight;weights.push([g,weight])}let u=w.rand()*sum,pick=weights.at(-1)[0];for(let [g,weight] of weights){u-=weight;if(u<=0){pick=g;break}}dom.set(best,1<<pick);push(best);if(!propagate()){this.failures++;return false}
  }
  for(let k of patch){let m=dom.get(k),g=31-Math.clz32(m);if(w.genes[k]!==g){this.entropy[k]=1;w.memory[k]=Math.max(w.memory[k],.65)}w.genes[k]=g;this.domains[k]=m}
  this.collapses+=patch.length;return true;
 }
 seedQuantum(){let w=this.w,n=w.n; // Shared horizontal/vertical edge arrays create a globally consistent initial Wang field.
  let horizontal=new Uint8Array((n+1)*n),vertical=new Uint8Array(n*(n+1));for(let i=0;i<horizontal.length;i++)horizontal[i]=w.rand()<.5?1:0;for(let i=0;i<vertical.length;i++)vertical[i]=w.rand()<.5?1:0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let k=y*n+x;w.genes[k]=horizontal[y*n+x]|(vertical[y*(n+1)+x+1]<<1)|(horizontal[(y+1)*n+x]<<2)|(vertical[y*(n+1)+x]<<3);this.domains[k]=1<<w.genes[k]}
 }
 brush(x,y,mode){let w=this.w,k=y*w.n+x;if(mode==="collapse")this.solve(x,y,w.s.patch);if(mode==="colonize"||mode==="starve"){let r=w.s.radius;for(let j=Math.max(0,y-r);j<=Math.min(w.n-1,y+r);j++)for(let i=Math.max(0,x-r);i<=Math.min(w.n-1,x+r);i++){if(Math.hypot(i-x,j-y)>r)continue;let q=j*w.n+i;if(w.locked[q])continue;if(mode==="colonize"){this.species[q]=w.s.species;this.nutrient[q]=1;this.entropy[q]=1}else this.nutrient[q]=0}this.measure()}}
 step(){
  let w=this.w,s=w.s,l=w.energy.length;this.nextSpecies.set(this.species);this.nextGene.set(w.genes);let food=this.nutrient,next=this.nextFood;this.invasions=0;
  for(let k=0;k<l;k++){let law=this.law(k),species=this.species[k],sum=0,c=0;for(let d=0;d<4;d++){let q=this.adj[k*4+d];if(q>=0){sum+=food[q];c++}}next[k]=Math.max(0,Math.min(1,food[k]+s.regrowth*.035+(sum/c-food[k])*.12-w.energy[k]*.0015));this.entropy[k]*=.94;this.age[k]=Math.min(65535,this.age[k]+1);if(w.locked[k]||law==="inheritance"||law==="quantum")continue;
   let q=this.adj[k*4+Math.floor(w.rand()*4)];if(q<0||this.species[q]===species)continue;let rival=this.species[q],beats=(rival+1)%4===species;let advantage=food[q]-food[k]+(w.memory[q]-w.memory[k])*.35;
   let chance=law==="territories"?s.aggression*(.025+Math.max(0,advantage)*.24):law==="predation"?(beats?s.aggression*.32:0):s.aggression*(.025+Math.max(0,advantage)*.17+Math.min(w.energy[q]/10,1)*.12);
   if(w.rand()<chance){this.nextSpecies[k]=rival;this.nextGene[k]=law==="cannibal"?(w.genes[q]^w.genes[k]):w.genes[q];next[k]*=.48;this.age[k]=0;this.entropy[k]=1;w.memory[k]=Math.min(1,w.memory[k]+.45);this.invasions++}
  }
  this.species.set(this.nextSpecies);this.nutrient.set(next);w.genes.set(this.nextGene);
  if(s.law==="quantum"||s.law==="mosaic"||s.regionEnabled){for(let i=0;i<s.collapseRate;i++){let k=Math.floor(w.rand()*l);if(this.law(k)==="quantum"&&(w.energy[k]>=3||w.rand()<.20))this.solve(k%w.n,k/w.n|0,s.patch)}}
  this.measure();
 }
}
