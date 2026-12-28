import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
// Opt-in, timed acting beats for Rocketbox; not an automatic idle or lip-sync loop.
export const rocketboxPerformanceFaces=Object.freeze({
 startled:Object.freeze({BrowInnerUp:.76,BrowOuterUpLeft:.49,BrowOuterUpRight:.43,EyeWideLeft:.71,EyeWideRight:.64,JawOpen:.44,MouthFunnel:.20}),
 doubtful:Object.freeze({BrowOuterUpLeft:.77,BrowDownRight:.51,EyeSquintRight:.43,MouthPressRight:.47,MouthPucker:.22}),
 insisting:Object.freeze({BrowDownLeft:.65,BrowDownRight:.56,BrowInnerUp:.22,EyeSquintLeft:.26,EyeSquintRight:.23,MouthPressLeft:.29,MouthPressRight:.29,JawOpen:.21}),
 realizing:Object.freeze({BrowInnerUp:.67,BrowOuterUpLeft:.24,EyeWideLeft:.56,EyeWideRight:.63,JawOpen:.31,MouthFunnel:.37}),
 relieved:Object.freeze({BrowInnerUp:.28,MouthSmileLeft:.68,MouthSmileRight:.56,CheekSquintLeft:.31,CheekSquintRight:.23,EyeSquintLeft:.12}),
 bracing:Object.freeze({BrowDownLeft:.58,BrowDownRight:.55,EyeSquintLeft:.34,EyeSquintRight:.31,MouthPressLeft:.46,MouthPressRight:.48}),
});
// Each key: progress, trunk pitch, head pitch, head turn, head tilt, wrist-contact mix.
// Contact coordinates are real caller-authored world points; no invented prop position.
export const rocketboxPerformanceActions=Object.freeze(Object.fromEntries(Object.entries({
 shoulderInterrupt:[[0,0,0,0,0,0],[.2,.32,.12,-.08,.03,.5],[.38,.57,.19,-.14,.04,1],[.54,.49,.14,-.1,.02,1],[.77,.42,.08,.05,0,0],[1,.28,.06,.07,0,0]],
 recoilPalms:[[0,.02,-.04,0,0,0],[.19,-.23,-.24,-.08,-.09,.75],[.42,-.17,-.14,.16,-.07,1],[.64,-.09,-.02,.2,-.06,.6],[1,.03,.01,.22,-.05,0]],
 palmBrace:[[0,.10,.04,0,0,0],[.26,.34,.09,-.1,.05,.77],[.51,.50,.18,-.17,.04,1],[.81,.49,.16,-.15,.02,1],[1,.34,.08,-.11,.02,0]],
 inspectOffer:[[0,.03,.02,0,0,0],[.24,.16,.18,-.07,.03,.42],[.46,.31,.26,-.11,.04,1],[.64,.25,.18,-.04,0,1],[.83,.13,.01,.10,-.02,.5],[1,.04,-.04,.13,0,0]],
 takeAndLift:[[0,.02,.06,0,0,0],[.22,.13,.14,.05,.02,.45],[.43,.24,.24,.08,.02,1],[.68,.18,.17,.07,-.02,1],[.84,.06,.02,.02,-.04,.85],[1,.02,-.05,.04,-.03,.68]],
 turnAndCheck:[[0,0,0,0,0,0],[.23,.13,.13,-.16,.01,.28],[.51,.27,.25,-.28,.02,1],[.79,.25,.19,-.18,.01,1],[1,.09,.05,.07,.02,0]],
}).map(([name,track])=>[name,Object.freeze(track.map(k=>Object.freeze(k)))])));
const beatClamp=(x)=>Math.max(0,Math.min(1,x));
const beatSmooth=(x)=>{const n=beatClamp(x);return n*n*(3-2*n);};
const beatMix=(a,b,u)=>a+(b-a)*u;
export function sampleRocketboxPerformance(seconds,beat){
 if(!beat||!Number.isFinite(seconds))return null;
 const {start=0,land=start+.18,release=land+.38,end=release+.24,face,body,faceGain=1,bodyGain=1,contacts={},speaking=false}=beat;
 if(![start,land,release,end,faceGain,bodyGain].every(Number.isFinite)||start>land||land>release||release>end)throw Error('Invalid acting beat timing');
 if(seconds<start||seconds>end)return null;
 if(face&&!Object.hasOwn(rocketboxPerformanceFaces,face))throw Error('Unknown Rocketbox acting face '+face);
 if(body&&!Object.hasOwn(rocketboxPerformanceActions,body))throw Error('Unknown Rocketbox acting action '+body);
 const fade=seconds<land?beatSmooth((seconds-start)/Math.max(.001,land-start)):seconds>release?beatSmooth((end-seconds)/Math.max(.001,end-release)):1;
 const morphs={};
 for(const [name,weight] of Object.entries(rocketboxPerformanceFaces[face]??{}))if(!(speaking&&(name==='JawOpen'||name==='MouthFunnel')))morphs[name]=beatClamp(weight*faceGain*fade);
 const u=beatClamp((seconds-start)/Math.max(.001,end-start));
 const track=rocketboxPerformanceActions[body];let motion=[0,0,0,0,0];
 if(track){const i=Math.max(1,track.findIndex(k=>k[0]>=u));const p=track[i-1],q=track[i];const m=beatSmooth((u-p[0])/(q[0]-p[0]));motion=p.slice(1).map((x,j)=>beatMix(x,q[j+1],m)*(j===4?1:bodyGain));}
 const weight=beatClamp(motion[4]*bodyGain),anchors={};
 for(const side of ['left','right']){
  const source=contacts[side],vec=typeof source==='function'?source(seconds,u):source;
  if(vec!==undefined&&(!Array.isArray(vec)||vec.length!==3||!vec.every(Number.isFinite)))throw Error('Invalid '+side+' wrist contact');
  if(vec&&weight>0)anchors[side]={target:vec.slice(),weight};
 }
 return {morphs,lean:motion[0],headPitch:motion[1],headYaw:motion[2],headRoll:motion[3],contacts:anchors,faceWeight:fade};
}

function applyRocketboxPerformance(root,bones,acting){
 if(!acting)return;
 const v=()=>new T.Vector3(),q=()=>new T.Quaternion();
 const bone=(name)=>bones.get(key('Bip01 '+name));
 const at=(b)=>b.getWorldPosition(v());
 const worldRotate=(b,delta)=>{
  const p=b.parent?.getWorldQuaternion(q())??q();
  b.quaternion.premultiply(p.clone().invert().multiply(delta).multiply(p));
  b.updateWorldMatrix(false,true);
 };
 root.updateMatrixWorld(true);
 const frame=root.getWorldQuaternion(q());
 for(const [name,pitch,yaw,roll] of [['Spine2',acting.lean,0,0],['Head',acting.headPitch,acting.headYaw,acting.headRoll]]){
  const b=bone(name);if(!b||Math.abs(pitch)+Math.abs(yaw)+Math.abs(roll)<.0001)continue;
  const local=q().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
  worldRotate(b,frame.clone().multiply(local).multiply(frame.clone().invert()));
 }
 const aim=(b,next,goal)=>{
  const here=at(b),a=at(next).sub(here).normalize(),d=goal.clone().sub(here).normalize();
  if(a.lengthSq()>.5&&d.lengthSq()>.5)worldRotate(b,q().setFromUnitVectors(a,d));
 };
 for(const [side,c] of Object.entries(acting.contacts)){
  const prefix=side==='left'?'L':'R',u=bone(prefix+' UpperArm'),e=bone(prefix+' Forearm'),h=bone(prefix+' Hand');
  if(!u||!e||!h)continue;
  const a=at(u),b=at(e),w=at(h),target=w.clone().lerp(v().fromArray(c.target),c.weight),dir=target.clone().sub(a);
  if(dir.lengthSq()<1e-8)continue;
  const l1=a.distanceTo(b),l2=b.distanceTo(w);if(l1<.025||l2<.025)continue;
  const d=T.MathUtils.clamp(dir.length(),Math.abs(l1-l2)+.006,l1+l2-.006);
  dir.normalize();const end=a.clone().addScaledVector(dir,d),p=b.clone().sub(a);
  p.addScaledVector(dir,-p.dot(dir));
  if(p.lengthSq()<1e-6){p.set(side==='left'?.25:-.25,-1,0).applyQuaternion(frame);p.addScaledVector(dir,-p.dot(dir));}
  if(p.lengthSq()<1e-6)continue;
  p.normalize();const x=(l1*l1+d*d-l2*l2)/(2*d),bend=a.clone().addScaledVector(dir,x).addScaledVector(p,Math.sqrt(Math.max(0,l1*l1-x*x)));
  const keep=h.getWorldQuaternion(q());
  aim(u,e,bend);aim(e,h,end);
  h.quaternion.copy(h.parent.getWorldQuaternion(q()).invert().multiply(keep));
 }
 root.updateMatrixWorld(true);
}

export const rocketboxCast=Object.freeze(Object.fromEntries([
 ['Business_Male_02','Navy suit'],['Business_Male_03','Charcoal suit'],['Business_Male_06','Office shirt and tie'],
 ['Business_Female_01','Business attire 01'],['Business_Female_03','Business attire 03'],
 ['Male_Adult_01','Casual polo and shorts'],['Male_Adult_09','Casual T-shirt and jeans'],['Male_Adult_17','Casual jacket and jeans'],
 ['Female_Adult_07','Casual everyday outfit'],['Sports_Male_04','Sleeveless athletic outfit'],['Sports_Female_01','Athletic outfit'],
].map(([id,label])=>[id,{label,bank:id.includes('Female')?'female':'male'}])));
export const leadActor='Business_Male_02';
export const rocketboxActions=Object.freeze(['idle','idle_breathe','idle_look_around','yawn','walk','stroll','walk_start','walk_stop','turn_left_90','turn_right_90','sit_down_chair','sit_chair_idle','stand_up_chair','sit_down_table','sit_table_idle','stand_up_table','talk','listen','wave','phone_talk','phone_text','drink','newspaper','knock_door','work_table']);
const repeating=new Set(['idle','idle_breathe','walk','stroll','sit_chair_idle','sit_table_idle','talk','listen','phone_talk','phone_text','newspaper','work_table']);
const walking=new Set(['walk','stroll','walk_start','walk_stop']);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const files=new Map();
const key=(v)=>String(v).toLowerCase().replace(/[^a-z0-9]/g,'');
export function humanFile(actor=leadActor){
 if(!Object.hasOwn(rocketboxCast,actor))throw Error('3D Film Pro requires a Rocketbox cast ID: '+actor);
 return actor;
}
function load(filename,base){
 const full=new URL(filename,base).href;
 if(!files.has(full))files.set(full,loader.loadAsync(full).catch(error=>{files.delete(full);throw error;}));
 return files.get(full);
}
export async function loadHuman(actor,base){
 const [model,motion]=await Promise.all([load(actor+'.mid.glb',base),load('rocketbox-anims-'+rocketboxCast[actor].bank+'.glb',base)]);
 return {model,motion};
}
const facial={
 calm:{},attentive:{BrowInnerUp:.19,EyeWideLeft:.12,EyeWideRight:.12},
 concerned:{BrowInnerUp:.34,BrowDownLeft:.21,BrowDownRight:.21,MouthFrownLeft:.16,MouthFrownRight:.16},
 surprised:{BrowInnerUp:.43,EyeWideLeft:.32,EyeWideRight:.32,JawOpen:.19},
 pleased:{MouthSmileLeft:.39,MouthSmileRight:.33,CheekSquintLeft:.11,CheekSquintRight:.11},
 skeptical:{BrowOuterUpLeft:.33,MouthSmileLeft:.19},
};
export function createHuman(world,actor,{model,motion},wardrobe,config={}){
 if(wardrobe!==0&&wardrobe!=='original'&&wardrobe!==undefined)throw Error('Rocketbox wardrobe is authored into each model; choose an outfit-bearing cast ID.');
 if(config.bodyType||config.height)throw Error('3D Film Pro keeps the native Rocketbox body proportions; choose an appropriate cast ID.');
 actor=actor??leadActor;
 const root=clone(model.scene),byName=new Map(),shapeMeshes=[],rest=[];
 root.traverse(o=>{
  if(o.isBone){byName.set(key(o.name),o);rest.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);}
  if(o.isSkinnedMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}
  if(o.morphTargetDictionary)shapeMeshes.push(o);
 });
 world.add(root);
 const span=new T.Box3().setFromObject(root),height=(span.max.y-span.min.y)/1.70,travel=new T.Vector3(),up=new T.Vector3(0,1,0);
 const actionMap=new Map(motion.animations.map(clip=>{
  const tracks=clip.tracks.map(track=>{
   const at=track.name.lastIndexOf('.');
   return [byName.get(key(track.name.slice(0,at))),track.name.slice(at+1),track.createInterpolant()];
  }).filter(([b,prop])=>b&&['position','quaternion'].includes(prop));
  const trans=tracks.find(([,prop])=>prop==='position')?.[2];
  const init=trans?Array.from(trans.evaluate(0)):[0,0,0],end=trans?Array.from(trans.evaluate(clip.duration-1e-5)):init;
  return [clip.name,{duration:clip.duration,tracks,init,delta:[end[0]-init[0],0,end[2]-init[2]]}];
 }));
 if(config.action&&!actionMap.has(config.action))throw Error('No Rocketbox action named '+config.action+' on '+actor);
 function pose(seconds,settings={}){
  const acting=sampleRocketboxPerformance(seconds,settings.performance&&Number.isFinite(settings.mouth)?{...settings.performance,speaking:true}:settings.performance);
  const name=settings.action??settings.pose??'idle_breathe',clip=actionMap.get(name);
  if(!clip)throw Error('Unknown Rocketbox action '+name+' for '+actor);
  const t=Math.max(0,(seconds+(settings.phase??0))*(settings.rate??1)),loop=settings.loop??repeating.has(name);
  const lap=loop?Math.floor(t/clip.duration):0,local=loop?t%clip.duration:Math.min(t,clip.duration-1e-6);
  for(const [o,p,q,s] of rest){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);}
  travel.set(0,0,0);
  const authoredRoot=settings.rootMotion!==false;
  for(const [o,prop,it] of clip.tracks){
   const current=it.evaluate(local);
   if(prop==='quaternion'){o.quaternion.fromArray(current).normalize();continue;}
   if(authoredRoot){o.position.fromArray(current);travel.x=lap*clip.delta[0];travel.z=lap*clip.delta[2];}
   else o.position.set(clip.init[0],current[1],clip.init[2]);
  }
  const angle=settings.facing??0;root.rotation.set(0,angle,0);
  if(!authoredRoot&&walking.has(name)&&Number.isFinite(settings.speed))travel.z=t*settings.speed;
  root.position.fromArray(settings.position??[0,0,0]).add(travel.applyAxisAngle(up,angle));
  for(const o of shapeMeshes){
   const {morphTargetDictionary:d,morphTargetInfluences:weights}=o;
   weights.fill(0);
   const shape={...facial[settings.expression??settings.mood??'calm'],...acting?.morphs,...settings.face};
   if(Number.isFinite(settings.blink)){shape.EyeBlinkLeft=settings.blink;shape.EyeBlinkRight=settings.blink;}
   if(Number.isFinite(settings.mouth))shape.JawOpen=settings.mouth;
   for(const [k,i] of Object.entries(d)){
    const w=shape[k]??shape[k.replace(/^AK_\d+_/,'')];
    if(Number.isFinite(w))weights[i]=T.MathUtils.clamp(w,0,1);
   }
  }
  applyRocketboxPerformance(root,byName,acting);
  root.updateMatrixWorld(true);
 }
 globalThis.rocketboxProAudit??={};
 globalThis.rocketboxProAudit[actor]={bones:byName.size,fingers:rest.filter(([o])=>/finger/i.test(o.name)).length,faceShapes:Object.keys(shapeMeshes[0]?.morphTargetDictionary??{}).length,nativeActions:actionMap.size,matchedTracks:Object.fromEntries([...actionMap].map(([name,q])=>[name,q.tracks.length]))};
 return {root,height,pose,dispose(){root.removeFromParent();}};
}

