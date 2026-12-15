import * as T from 'three';
export function buttonAt(x,y,w=.34,h=.30){
 const u=x/w+.5,v=.5-y/h;
 if(u<.035||u>.965||v<.25||v>.96)return -1;
 const col=u<.5?0:1,row=Math.min(5,Math.floor((v-.25)/.118));
 if(Math.abs(u-(col?.75:.25))>.215||Math.abs(v-(.25+(row+.5)*.118))>.050)return -1;
 return row*2+col;
}
export function tapStep(armed,z,index,visible=true){
 if(!visible)return {armed:false,fire:false};
 if(z>.035)return {armed:true,fire:false};
 if(armed&&z<=.012&&z>=-.055&&index>=0)return {armed:false,fire:true};
 return {armed:z<=.012?false:armed,fire:false};
}
export function createWristMenu(rig,{getState,onAction,onContact}){
 const W=.34,H=.30,canvas=document.createElement('canvas');canvas.width=1024;canvas.height=904;
 const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:tex,depthTest:false,depthWrite:false,toneMapped:false}));panel.renderOrder=900;panel.visible=false;rig.add(panel);
 const tip=new T.Mesh(new T.SphereGeometry(.008,10,8),new T.MeshBasicMaterial({color:0x7844d7,depthTest:false,depthWrite:false}));tip.renderOrder=901;tip.visible=false;rig.add(tip);
 const anchor=new T.Vector3(),normal=new T.Vector3(),up=new T.Vector3(),right=new T.Vector3(),local=new T.Vector3(),origin=new T.Vector3(),dir=new T.Vector3(),inverse=new T.Quaternion(),q=new T.Quaternion(),basis=new T.Matrix4();
 const pointerOffset=new T.Vector3(0,0,-.075),wristOffset=new T.Vector3(0,0,.055);
 let mode='auto',clickHeld=false,raised=false,armed=false,hover=-1,flash=-1,flashUntil=0,lastDraw='',rightSource=null,near=false;
 function pose(frame,ref,space){try{return space&&frame?.getPose(space,ref)?.transform}catch{return null}}
 function pos(out,p){return out.set(p.position.x,p.position.y,p.position.z)}
 function quat(out,p){return out.set(p.orientation.x,p.orientation.y,p.orientation.z,p.orientation.w)}
 function hide(){panel.visible=tip.visible=false;armed=near=false;hover=-1;rightSource=null;}
 function reset(){hide();mode='auto';clickHeld=raised=false;flash=-1;lastDraw=''}
 function render(ms){
  const state=getState(),buttons=state.buttons,active=ms<flashUntil?flash:-1;
  const key=JSON.stringify([state.title,buttons.map(b=>[b.label,b.disabled]),hover,active,mode]);if(key===lastDraw)return;lastDraw=key;
  const w=canvas.width,h=canvas.height;
  ctx.fillStyle='#22202b';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#d1c5e6';ctx.lineWidth=9;ctx.strokeRect(5,5,w-10,h-10);
  ctx.fillStyle='#f4efe6';ctx.font='bold 34px Georgia';ctx.fillText('ASTRAL TRASH  /  MUSEUM',38,57);
  ctx.fillStyle='#cfb5ff';ctx.font='36px system-ui';ctx.fillText(state.title,38,111,948);
  ctx.fillStyle='#c1becb';ctx.font='25px system-ui';ctx.fillText('Tap with right-hand tip   ·   Left stick click: pin / hide',38,159,948);
  buttons.forEach((b,i)=>{
   const col=i%2,row=Math.floor(i/2),cx=(col?.75:.25)*w,cy=(.25+(row+.5)*.118)*h;
   ctx.fillStyle=b.disabled?'#35333b':i===active?'#cfef9d':i===hover?'#d0b6ff':'#f3efe6';
   ctx.fillRect(cx-.215*w,cy-.050*h,.43*w,.100*h);
   ctx.fillStyle=b.disabled?'#9995a2':'#201d29';ctx.font='bold 34px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.label,cx,cy,.40*w);
   ctx.textAlign='left';ctx.textBaseline='alphabetic';
  });tex.needsUpdate=true;
 }
 function activate(i,ms,source){
  const button=getState().buttons[i];if(i<0||!button||button.disabled)return;
  flash=i;flashUntil=ms+230;armed=false;onContact?.(source);onAction(i);
  try{source?.gamepad?.hapticActuators?.[0]?.pulse(.28,35)?.catch(()=>{})}catch{}
 }
 function toLocal(p){inverse.copy(panel.quaternion).invert();return local.copy(p).sub(panel.position).applyQuaternion(inverse)}
 function update(frame,ref,sources,head,ms){
  if(!frame||!ref||!head){hide();return}
  const left=Array.from(sources||[]).find(s=>s.handedness==='left'&&s.targetRayMode==='tracked-pointer');
  const r=Array.from(sources||[]).find(s=>s.handedness==='right'&&s.targetRayMode==='tracked-pointer');
  const lp=left&&pose(frame,ref,left.gripSpace||left.targetRaySpace);
  if(!lp){hide();return}
  pos(anchor,lp);quat(q,lp);anchor.add(local.copy(wristOffset).applyQuaternion(q));anchor.y+=.055;
  const distance=anchor.distanceTo(head.position),height=head.position.y-anchor.y;
  raised=raised?height<.61&&distance<1.0:height<.45&&distance<.83;
  const click=!!left.gamepad?.buttons[3]?.pressed;
  if(click&&!clickHeld){mode=mode==='pinned'?'hidden':mode==='hidden'?'pinned':panel.visible?'pinned':'pinned';}
  clickHeld=click;if(mode==='hidden'&&!raised)mode='auto';
  const show=(mode==='pinned'||(mode==='auto'&&raised))&&distance<1.3&&distance>.13;
  if(!show){hide();return}
  const wasVisible=panel.visible;panel.visible=true;
  normal.copy(head.position).sub(anchor).normalize();right.set(0,1,0).cross(normal);
  if(right.lengthSq()<.001)right.set(1,0,0);else right.normalize();up.crossVectors(normal,right).normalize();
  basis.makeBasis(right,up,normal);panel.quaternion.setFromRotationMatrix(basis);
  panel.position.copy(anchor).addScaledVector(normal,.075);panel.updateMatrixWorld(true);
  rightSource=r||null;const rp=r&&pose(frame,ref,r.targetRaySpace||r.gripSpace);
  if(!rp){tip.visible=false;near=false;armed=false;hover=-1;render(ms);return}
  pos(tip.position,rp).add(local.copy(pointerOffset).applyQuaternion(quat(q,rp)));tip.visible=true;
  const p=toLocal(tip.position);hover=buttonAt(p.x,p.y,W,H);near=Math.abs(p.x)<W*.57&&Math.abs(p.y)<H*.58&&Math.abs(p.z)<.10;
  if(!near)hover=-1;
  if(!wasVisible)armed=false;
  const next=tapStep(armed,p.z,hover);armed=next.armed;
  if(next.fire)activate(hover,ms,r);
  tip.material.color.setHex(hover>=0?0xb6ff75:0x7844d7);render(ms);
 }
 function consumeSelect(source,frame,ref,ms){
  if(!panel.visible||source?.handedness!=='right')return false;
  if(near&&source===rightSource)return true;
  const p=pose(frame,ref,source.targetRaySpace);if(!p)return false;
  pos(origin,p);dir.set(0,0,-1).applyQuaternion(quat(q,p));
  inverse.copy(panel.quaternion).invert();origin.sub(panel.position).applyQuaternion(inverse);dir.applyQuaternion(inverse);
  if(dir.z>=-.001||origin.z<0)return false;
  const t=-origin.z/dir.z;if(t<0||t>.8)return false;
  origin.addScaledVector(dir,t);
  if(Math.abs(origin.x)>W/2||Math.abs(origin.y)>H/2)return false;
  activate(buttonAt(origin.x,origin.y,W,H),ms,source);return true;
 }
 return {update,reset,hide,consumeSelect,isVisible:()=>panel.visible,owns:source=>panel.visible&&near&&source===rightSource};
}
