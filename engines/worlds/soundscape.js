// Original slow harmonic installations. No downloads or microphone access.
export const SOUNDS=[
 {base:110,ratios:[1,1.5,2,2.75],wave:['sine','triangle','sine','sine'],rate:.072},
 {base:130.8128,ratios:[1,1.25,1.5,2.125],wave:['sine','sine','triangle','sine'],rate:.095},
 {base:98,ratios:[1,1.5,2,3],wave:['sine','sine','sine','sine'],rate:.049}
];
export function sourcePose(i,t,mode){
 const a=i*Math.PI/2+mode*.37+Math.sin(t*.027+i)*.21;
 return [Math.cos(a)*5.8,3.5+.4*Math.sin(t*.08+i),Math.sin(a)*5.8];
}
export function voiceAmplitude(i,t,mode){return .028*(.55+.45*Math.sin(t*SOUNDS[mode].rate+i*1.65)**2)}
function param(p,v,t,c=.08){p.setTargetAtTime(v,t,c)}
function position(node,p,t){
 if(node.positionX){param(node.positionX,p[0],t);param(node.positionY,p[1],t);param(node.positionZ,p[2],t)}
 else node.setPosition(...p);
}
export function createWorldAudio({makeContext=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)()}={}){
 let ctx=null,master=null,current=null,mode=null,enabled=true,hidden=false,failed=false,elapsed=0;
 function masterLevel(){if(ctx&&master)param(master.gain,enabled&&!hidden?.6:0,ctx.currentTime,.12)}
 function stop(){
  if(!current)return;const old=current;current=null;const t=ctx.currentTime;
  old.bus.gain.cancelScheduledValues(t);param(old.bus.gain,0,t,.10);
  let left=old.voices.length;
  for(const v of old.voices){
   v.osc.onended=()=>{v.osc.disconnect();v.gain.disconnect();v.pan.disconnect();if(--left===0)old.bus.disconnect()};
   try{v.osc.stop(t+.65)}catch{v.osc.onended()}
  }
 }
 function start(){
  if(!ctx||ctx.state!=='running'||mode===null||current||!enabled||hidden||failed)return;
  const def=SOUNDS[mode],t=ctx.currentTime,bus=ctx.createGain();bus.gain.value=0;bus.connect(master);
  const voices=[];current={bus,voices,mode,time:0};
  try{
   for(let i=0;i<4;i++){
    const osc=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createPanner();
    osc.type=def.wave[i];osc.frequency.value=def.base*def.ratios[i];gain.gain.value=voiceAmplitude(i,0,mode);
    pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=3;pan.maxDistance=40;pan.rolloffFactor=.7;
    position(pan,sourcePose(i,0,mode),t);osc.connect(gain);gain.connect(pan);pan.connect(bus);voices.push({osc,gain,pan});osc.start(t);
   }
   param(bus.gain,1,t,.32);
  }catch(e){stop();if(!voices.length)bus.disconnect();failed=true;console.warn('Installation audio unavailable',e)}
 }
 return {
  async unlock(){
   if(failed)return false;
   try{if(!ctx){ctx=makeContext();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)}
    if(ctx.state!=='running')await ctx.resume();masterLevel();start();return ctx.state==='running';
   }catch(e){console.warn('Audio unlock unavailable',e);return false}
  },
  setMode(v){const next=Number.isInteger(v)&&SOUNDS[v]?v:null;if(next===mode)return;stop();mode=next;elapsed=0;start()},
  setEnabled(v){enabled=!!v;masterLevel();if(!enabled)stop();else start()},
  setHidden(v){hidden=!!v;masterLevel();if(hidden)stop();else start()},
  get enabled(){return enabled},
  update(dt,p,forward,up){
   if(!ctx||ctx.state!=='running'||!enabled||hidden||!current)return;
   const step=Math.max(0,Math.min(.05,dt));current.time+=step;elapsed+=step;if(elapsed<.08)return;elapsed=0;
   const t=ctx.currentTime,l=ctx.listener;position(l,p,t);
   if(l.forwardX){for(const [k,v] of [['forwardX',forward[0]],['forwardY',forward[1]],['forwardZ',forward[2]],['upX',up[0]],['upY',up[1]],['upZ',up[2]]])param(l[k],v,t)}
   else l.setOrientation(...forward,...up);
   for(let i=0;i<current.voices.length;i++){const v=current.voices[i];position(v.pan,sourcePose(i,current.time,current.mode),t);param(v.gain.gain,voiceAmplitude(i,current.time,current.mode),t,.3)}
  }
 };
}
