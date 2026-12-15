// Conservative defaults for a mobile XR headset; tune using real headset measurements.
export const LEVELS=[
 {fps:0,edge:0,label:'posters'},
 {fps:15,edge:256,label:'economy'},
 {fps:24,edge:384,label:'balanced'},
 {fps:30,edge:512,label:'detail'}
];
export function artworkSize(level,aspect,distance){
 const q=LEVELS[Math.max(0,Math.min(3,level))];
 if(!q.edge)return [0,0];
 const edge=Math.min(q.edge,distance>5.5?256:distance>3?384:512);
 const round=v=>Math.max(64,Math.round(v/16)*16);
 return aspect>=1?[edge,round(edge/aspect)]:[round(edge*aspect),edge];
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
