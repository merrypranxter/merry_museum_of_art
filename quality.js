// Adaptive artwork detail. Only the focused exhibit owns a live target.
export const LEVELS=[
 {
  "fps": 0,
  "edge": 0,
  "label": "posters"
 },
 {
  "fps": 15,
  "edge": 512,
  "label": "economy"
 },
 {
  "fps": 20,
  "edge": 1024,
  "label": "balanced"
 },
 {
  "fps": 24,
  "edge": 1536,
  "label": "detail"
 }
];
// Hysteresis prevents reallocating GPU textures as the visitor sways.
export function distanceBand(distance,previous=null){
 const boundaries=[5.5,3,1.8],margin=.3;
 let band=previous===null?boundaries.filter(b=>distance<=b).length:previous;
 while(band<3&&distance<boundaries[band]-margin)band++;
 while(band>0&&distance>boundaries[band-1]+margin)band--;
 return band;
}
export function artworkSize(level,aspect,distance,options={}){
 const q=LEVELS[Math.max(0,Math.min(3,level))];
 if(!q.edge)return [0,0];
 const band=options.band??distanceBand(distance);
 const table=options.staticOnly?[256,512,1024,2048]:[256,384,768,1536];
 const staticCap=options.staticOnly&&level===3?2048:q.edge;
 const edge=Math.min(table[band],staticCap,options.maxEdge??Infinity);
 const a=Number.isFinite(aspect)&&aspect>0?aspect:1;
 const round=v=>Math.max(16,Math.min(edge,Math.round(v/16)*16));
 return a>=1?[edge,round(edge/a)]:[round(edge*a),edge];
}
export function createGovernor(start=2){
 let level=start,bad=0,good=0;
 return {
  get level(){return level},
  reset(value=2){level=value;bad=good=0},
  sample(fps,target,elapsed=1.5){
   if(!Number.isFinite(fps)||!Number.isFinite(target)||target<=0||elapsed<=0)return level;
   if(fps<target*.86){bad+=elapsed;good=0;}
   else if(fps>=target*.97){good+=elapsed;bad=0;}
   else{bad=good=0;}
   if(bad>=2.5&&level>0){level--;bad=good=0;}
   else if(good>=8&&level<3){level++;bad=good=0;}
   return level;
  }
 }
}

// Imported image size budget; never upscale source pixels.
export function mediaSize(width,height,edge){
 if(![width,height,edge].every(v=>Number.isFinite(v)&&v>0))return null;
 const scale=Math.min(1,edge/Math.max(width,height));
 return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
export function mediaEdge(level,band){return level>=3&&band>=3?2048:level>=2&&band>=2?1024:512}
