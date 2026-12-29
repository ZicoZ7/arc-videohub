import * as T from 'three';
import {planCamera,sampleCamera} from './camera-direction.mjs';
export {planCamera,sampleCamera,classifyShot} from './camera-direction.mjs';
import {preparePBR,pbrStats} from './environment-materials.mjs';
import {createCinema,proLights,qualityPresets} from './cinema.mjs';
import {createProActor,cast,expressions,rigDimensions} from './rig.mjs';
import {worlds} from './world.mjs';
import {storyWorlds} from './story-worlds.mjs';
import {storyCasts,resolveStoryCharacter} from './story-cast.mjs';
export {storyCasts,resolveStoryCharacter};
import {createStoryEffects} from './story-effects.mjs';
import {emotionAtmosphere} from './emotion-direction.mjs';
export {emotionAtmosphere};
import {proBoxing,proFootball,proFantasy,proSilence} from './starter.mjs';
import {nativeUI} from './ui.mjs';
import {ease,clamp,lerp,disposeScene} from './materials.mjs';
export {qualityPresets,cast,expressions,rigDimensions,proSilence};
export {proEyeGeometry,fitFamily,profileRadius} from './rig.mjs';
const FPS=30;
const pulse=(t,a,b,c,d)=>t<a||t>d?0:t<b?ease((t-a)/(b-a)):t<c?1:1-ease((t-c)/(d-c));
const casts=(id)=>{const study={study:'cast-'+id,label:cast[id].name+' - material and performance',fps:30,duration:30,durationInFrames:900,shots:[
 {name:'360 cast silhouette',world:'studio',seconds:6,frames:180,orbit:true,actors:[{id,p:[0,0,0],action:'idle',expression:'neutral',guard:false}],focus:[0,1.4,0],aperture:5},
 {name:'Face and hair',world:'studio',seconds:6,frames:180,eye:[[.9,2.25,3.15],[.42,2.24,2.9]],aim:[[0,2.09,0],[0,2.09,0]],fov:35,actors:[{id,p:[0,0,0],action:'idle',expression:'focused',guard:false}],focus:[0,2.13,.15],aperture:9},
 {name:'Movement',world:'studio',seconds:6,frames:180,eye:[[1.8,2.4,7.5],[1.4,2.35,8.1]],aim:[[0,1.4,0],[0,1.4,1]],fov:40,actors:[{id,p:[0,0,-.5],vel:[0,0,.35],action:'walk',expression:'neutral',guard:false}],focus:[0,1.4,.5],aperture:4},
 {name:'Wardrobe and hands',world:'studio',seconds:6,frames:180,eye:[[1.3,2.1,4.9],[.8,2.0,4.7]],aim:[[0,1.65,0],[0,1.65,0]],fov:43,actors:[{id,p:[0,0,0],action:cast[id].outfit.startsWith('box-')?'guard':'talk',expression:'determined',guard:cast[id].outfit.startsWith('box-')}],focus:[0,1.7,.2],aperture:7},
 {name:'Expression and gesture',world:'studio',seconds:6,frames:180,eye:[[.6,2.1,6.1],[.4,2.05,5.9]],aim:[[0,1.4,0],[0,1.4,0]],fov:43,actors:[{id,p:[0,0,0],action:'wave',expression:'happy',guard:false}],focus:[0,1.6,0],aperture:6}
]};const extra=(cast[id].body?.legLength??1)-1;if(extra){const y=extra*.84;for(const shot of study.shots){const head=shot.name==='Face and hair',offset=head?y:y*.5;for(const a of [...(shot.eye??[]),...(shot.aim??[])])a[1]+=offset;if(shot.focus)shot.focus[1]+=offset;if(shot.orbit)shot.orbitCenter=1.37+y*.5;}}return study;};
export const proStudies=Object.freeze({boxing:proBoxing,football:proFootball,fantasy:proFantasy,...Object.fromEntries(Object.keys(cast).map(id=>['cast-'+id,casts(id)]))});
function qualityOf(w,h){return Math.min(w,h)>=2160?'uhd':Math.min(w,h)>=1080?'fhd':'preview';}
function makeRenderer(w,h){const web=document.createElement('canvas'),renderer=new T.WebGLRenderer({canvas:web,antialias:true,powerPreference:'high-performance',alpha:false});renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;return {web,renderer};}
function aimContact(left,right,attack,t){const z=attack==='counter'?-.32:.32,sideL=z>0?-1:1,sideR=-sideL;const envelope=attack==='tap'?pulse(t,.18,.75,1.50,2.72):attack==='slow'?pulse(t,.10,1.0,1.62,2.72):pulse(t,.25,.94,1.11,1.77)+pulse(t,1.88,2.31,2.45,2.91);
 const a=left.arms.find(x=>x.sign===sideL),b=right.arms.find(x=>x.sign===sideR),ca=a.center.getWorldPosition(new T.Vector3()),cb=b.center.getWorldPosition(new T.Vector3()),L=new T.Vector3(-.31,2.04,z),R=new T.Vector3(.31,2.04,z),p=clamp(envelope);
 if(attack==='counter'){left.handWorld(sideL,ca.lerp(L,ease(p*.85+.15)).toArray());right.handWorld(sideR,cb.lerp(R,p).toArray());}
 else if(attack==='tap'||attack==='slow'){left.handWorld(sideL,ca.lerp(L,p).toArray());right.handWorld(sideR,cb.lerp(R,p).toArray());}
 else {right.handWorld(sideR,cb.lerp(R,ease(p*.85+.15)).toArray());left.handWorld(sideL,ca.lerp(L,p).toArray());}
 return {intended:p,sideL,sideR,gap:left.handCenter(sideL).distanceTo(right.handCenter(sideR))};
}
// Sport contact is against the opponent's actual head volume; the defender recoils,
// and the glove never needs to pass through the face or teleport across the ring.
function bodyStrike(attacker,defender,t,d,hitTime){
 const u=t/d,at=hitTime/d,env=pulse(u,Math.max(.02,at-.22),Math.max(.03,at-.025),Math.min(.98,at+.016),Math.min(1,at+.14));
 const side=attacker.root.position.x<defender.root.position.x?-1:1,arm=attacker.arms.find(a=>a.sign===side),from=arm.center.getWorldPosition(new T.Vector3()),head=defender.head.getWorldPosition(new T.Vector3());
 const direction=new T.Vector3().subVectors(head,arm.sh.getWorldPosition(new T.Vector3()));direction.y=0;direction.normalize();
 const target=head.clone().addScaledVector(direction,-.566);target.y-=.060;target.z+=side*.015;
 attacker.handWorld(side,from.lerp(target,env).toArray());const distance=attacker.handCenter(side).distanceTo(head);return {intended:env,gap:distance,side,kind:'head-surface'};
}
function bagContact(w,actor,t){const p1=pulse(t,.26,.81,.88,1.31),p2=pulse(t,1.44,1.98,2.07,2.70),p=Math.max(p1,p2),side=p1>=p2?-1:1,arm=actor.arms.find(a=>a.sign===side),from=arm.center.getWorldPosition(new T.Vector3()),center=w.bag.getWorldPosition(new T.Vector3()),tx=side===-1?.21:-.21,target=new T.Vector3(center.x+tx,center.y+.13,center.z+.59);actor.handWorld(side,from.lerp(target,p).toArray());return {intended:p,gap:actor.handCenter(side).distanceTo(center),side};}
export function createRobloxProScene(canvas,settings={}){
 const cfg=proStudies[settings.study]??proBoxing,w=settings.width??canvas.width??720,h=settings.height??canvas.height??1280;canvas.width=w;canvas.height=h;const scale=settings.preloadStory&&Math.min(w,h)>=720?.82:1,rw=Math.round(w*scale),rh=Math.round(h*scale);const ctx=canvas.getContext('2d'),{web,renderer}=makeRenderer(rw,rh),cinema=createCinema(renderer,rw,rh),camera=new T.PerspectiveCamera(42,w/h,.05,115),all=new Map();let disposed=false,lastFrame=0,lastAudit={violations:[]};const shots=(settings.shots?.length?settings.shots:cfg.shots).map(s=>({...s}));let total=0;for(let s of shots){s.t0=total;total+=s.frames??Math.round((s.seconds??3)*FPS);s.t1=total;}
 const cameraPlans=new Map(),transitionFrames=new Map();const specOf=cue=>resolveStoryCharacter(cast,cfg.study,cue.id,settings.cast??{},cue);
 const keyOf=cue=>cue.id+'|'+(cue.outfit??'original')+'|'+(cue.catalogId??'')+'|'+(cue.character?JSON.stringify(cue.character):'');
 const lightKind={home:'home',locker:'locker',memorial:'memorial',town:'town',clinic:'clinic',picnic:'fantasy',valley:'fantasy',palace:'palace'};
 function instance(s){if(all.has(s.world))return all.get(s.world);let scene=new T.Scene(),light=proLights(scene,lightKind[s.world]??s.world,qualityOf(w,h)),world=(storyWorlds[s.world]??worlds[s.world]??worlds.studio)(scene),actors=new Map();cinema.apply(scene,s.world);for(const shot of shots.filter(x=>x.world===s.world))for(const cue of shot.actors??[]){const key=keyOf(cue);if(!actors.has(key)){let a=createProActor(cue.id,cue.outfit,resolveStoryCharacter(cast,cfg.study,cue.id,settings.cast??{},cue));actors.set(key,a);scene.add(a.root);}}let entry={scene,light,world,actors,effects:createStoryEffects(scene),active:new Map()};all.set(s.world,entry);return entry;}
 function movement(cue,t){let p=cue.p.map((n,i)=>n+(cue.vel?.[i]??0)*t),yaw=cue.facing??0,roll=cue.roll??0;if(cue.path?.length){const path=cue.path;let k=0;while(k<path.length-2&&t>=path[k+1][0])k++;const A=path[k],B=path[Math.min(k+1,path.length-1)],u=ease(clamp((t-A[0])/Math.max(.001,B[0]-A[0])));p=[1,2,3].map(i=>lerp(A[i],B[i],u));yaw=lerp(A[4]??yaw,B[4]??yaw,u);roll=lerp(A[5]??roll,B[5]??roll,u);}return {p,yaw,roll};}
 function drawFrame(frame,render=true,withTransition=true){if(disposed)return;lastFrame=clamp(Math.floor(frame),0,total-1);let s=shots.find(a=>lastFrame<a.t1)??shots.at(-1),t=(lastFrame-s.t0)/FPS,d=(s.t1-s.t0)/FPS,g=lastFrame/FPS,q=clamp(t/d),q0=s.camera?ease(q*.82+.18*q*q):ease(q),world=instance(s),state={score:s.score,magic:s.magic??0,ball:s.ball??[0,.265,-2.0],cloth:s.cloth??0,army:s.army??0,cheer:s.burst==='confetti'||s.score==='WINNER'?1:.05},audit={shot:s.name,violations:[],contact:null,actors:[]};let previous=null;const cutDuration=s.transition==='memory'?.20:s.transition==='match'?.12:0;
 if(render&&withTransition&&cutDuration&&t<cutDuration&&s.t0>0){
  if(!transitionFrames.has(s.t0)){const c=document.createElement('canvas');c.width=w;c.height=h;drawFrame(s.t0-1,true,false);c.getContext('2d').drawImage(canvas,0,0);transitionFrames.set(s.t0,c);}
  previous=transitionFrames.get(s.t0);lastFrame=clamp(Math.floor(frame),0,total-1);
 }
 for(let a of world.actors.values())a.root.visible=false;world.active.clear();
 const normal=t*3/d,impact=s.impact??0,hit=s.impact===undefined?0:Math.exp(-Math.max(0,t-impact)*16)*(t>=impact?1:0);
 if(s.action==='bag'){const swing=(time,at)=>time>at?.11*Math.sin((time-at)*4.6)*Math.exp(-(time-at)*1.9):0;state.bagSwing=swing(normal,.81)+swing(normal,1.98);}
 if(s.action==='dribble'){const lead=s.actors?.find(c=>c.id==='rio');const p=lead?movement(lead,t).p:[0,0,t];const phase=(t*2.25)%1;state.ball=[p[0]+.12*Math.sin(phase*6.28),.265+.045*Math.sin(phase*3.14),p[2]+.49+.21*ease(phase)];}
 if(s.action==='kick'){const k=pulse(normal,.65,1.58,1.74,2.20),flight=Math.max(0,normal-1.64);state.ball=[.18*(1-clamp(flight*.9)),.265+Math.sin(clamp(flight/1.7)*Math.PI)*.6,-5.65-flight*4.1];state.kick=k;}
 if(s.action==='goal'){state.ball=[0,.265+.43*Math.sin(Math.min(1,t/d)*Math.PI),-10.9-3.5*ease(t/d)];}
 if(s.action==='magic')state.magic=ease(t/d);
 if(s.action==='cloth')state.cloth=lerp(s.clothFrom??0,s.cloth??1,ease(t/d));
 if(s.action==='clothBack')state.cloth=(s.cloth??1)*(1-ease(t/d));
 world.world.animate?.(g,state);
 for(const cue of s.actors??[]){let a=world.actors.get(keyOf(cue));if(!a)continue;world.active.set(cue.id,a);a.root.visible=true;const {p,yaw,roll}=movement(cue,t),scale=cue.scale??1;a.root.scale.set(a.spec.build*scale,a.spec.height*scale,a.spec.build*scale);a.root.position.set(p[0],p[1]+(world.world.floor??0),p[2]);a.root.rotation.set(0,yaw,roll,'YXZ');let blink=(g+cue.id.length*.33)%2.95;let expression=cue.expression??'neutral';for(const beat of cue.expressions??[])if(t>=beat[0])expression=beat[1];const action=cue.action==='march'?'walk':cue.action??'idle',effort=cue.effort??0;let mouth=['talk','shout','argue','count'].includes(action)||expression==='shout'?(.35+.55*Math.abs(Math.sin(t*11))):['tired','hurt'].includes(expression)?(.15+.30*Math.abs(Math.sin(t*7))):0;
 a.pose(t,{action,expression,blink:blink>2.78&&blink<2.91?1:0,mouth,look:cue.look??(action==='talk'?.12*Math.sin(t*4):0),guard:cue.guard??a.spec.outfit.startsWith('box-'),kick:state.kick??0,lean:cue.lean??0,sweat:cue.sweat??0,tear:cue.tear??0,recoil:(cue.recoil??0)*(s.impact===undefined?Math.exp(-t*3):t>impact+.048?Math.exp(-(t-impact-.048)*11):0),effort,headTilt:cue.headTilt??0,headNod:cue.headNod??0,drop:cue.drop??0,seatOffset:cue.seatOffset??0,armTargets:cue.armTargets??null});audit.actors.push({id:cue.id,expression,action,sweat:cue.sweat??0,tear:cue.tear??0,roll});}
 if(['jab','counter','tap','slow'].includes(s.action)){const L=world.active.get('leon'),R=world.active.get('ivan');if(L?.root.visible&&R?.root.visible){audit.contact=s.strike?bodyStrike(s.strike==='leon'?L:R,s.strike==='leon'?R:L,t,d,s.impact??.45):aimContact(L,R,s.action,normal);if(audit.contact.intended>.98&&(audit.contact.gap<.49||audit.contact.gap>.76))audit.violations.push('glove target distance '+audit.contact.gap.toFixed(3));}}
 if(s.action==='winner'){const L=world.active.get('leon'),C=world.active.get('coach');if(L&&C){const glove=L.handCenter(1),target=glove.clone().add(new T.Vector3(.02,-.26,.01));C.handWorld(-1,target.toArray());audit.contact={kind:'winner-wrist',gap:C.handCenter(-1).distanceTo(glove),intended:1};}}
 if(s.action==='bag'){audit.contact=bagContact(world.world,world.active.get('leon'),normal);if(audit.contact.intended>.98&&(audit.contact.gap<.54||audit.contact.gap>.79))audit.violations.push('bag target distance '+audit.contact.gap.toFixed(3));}
 if(s.action==='dribble'){const actor=world.active.get('rio');if(actor&&world.world.ball){const direction=new T.Vector3(Math.sin(actor.root.rotation.y),0,Math.cos(actor.root.rotation.y)),origin=actor.root.position.clone(),feet=actor.legs.map(l=>l.foot.getWorldPosition(new T.Vector3()).sub(origin).dot(direction)),lead=Math.max(...feet)+.56*(actor.root.scale.x/actor.spec.build);const ahead=Math.max(lead,.70)+.025+.16*Math.sin(t*8)**2;const point=origin.clone().addScaledVector(direction,ahead);point.x+=.06*Math.sin(t*7);point.y=.265+(world.world.floor??0);state.ball=point.toArray();world.world.ball.position.copy(point);world.world.ball.rotation.x=t*5.2;}}
 const active=[...world.active.values()];const gloves=active.flatMap(a=>a.arms.filter(arm=>arm.glove).map(arm=>({a,p:arm.center.getWorldPosition(new T.Vector3())})));for(let i=0;i<gloves.length;i++)for(let j=i+1;j<gloves.length;j++)if(gloves[i].p.distanceTo(gloves[j].p)<.44)audit.violations.push('glove overlap');lastAudit=audit;
 if(!render)return audit;
 const origin=s.burst==='confetti'?[.0,3.8+(world.world.floor??0),.0]:s.burst==='magic'?[0,1.20,1.2]:s.burst==='dust'?[0,.55+(world.world.floor??0),0]:(active[0]?.head.getWorldPosition(new T.Vector3()).toArray()??[0,2,0]);world.effects.draw(s.burst,t-(s.burst==='confetti'||s.burst==='magic'?0:impact),origin);
 camera.aspect=w/h;let plan=cameraPlans.get(s.t0);if(!plan){plan=planCamera(s,d,w/h,movement,specOf,world.world.floor??0);cameraPlans.set(s.t0,plan);}
 const aim=sampleCamera(camera,s,plan,t,d,hit);audit.framing={policy:plan.policy,rect:plan.audit.map(a=>a.rect),fov:plan.fov};
 const focus=(s.focus&&['insert','reaction','establish'].includes(plan.policy))?-new T.Vector3(...s.focus).applyMatrix4(camera.matrixWorldInverse).z:-aim.clone().applyMatrix4(camera.matrixWorldInverse).z;
 renderer.toneMappingExposure=world.light.exposure;const emotion=emotionAtmosphere(s.emotionEffect,t,d),baseGrade=s.grade??(s.world==='arena'?[1.035,1.0,.96]:[1.015,1,.99]);cinema.draw(world.scene,camera,{focus,aperture:Math.min(s.aperture??5,s.actors?.length>1?7:11),bloom:s.world==='arena'?.17:.12,vignette:(s.world==='arena'?.20:.13)+emotion.vignette,grade:baseGrade.map((v,i)=>v*emotion.grade[i]),time:g,motion:Math.max(hit*.42,emotion.motion)});ctx.clearRect(0,0,w,h);ctx.drawImage(web,0,0,w,h);
 if(previous){ctx.globalAlpha=1-ease(t/cutDuration);ctx.drawImage(previous,0,0,w,h);ctx.globalAlpha=1;}
 if(withTransition&&settings.showHUD!==false)nativeUI(ctx,w,h,s,t,d,cfg.study,g);
 }
 const ready=preparePBR().then(async()=>{if(disposed)return;if(settings.preloadStory){const seen=new Set();for(const s of shots){if(disposed)break;if(seen.has(s.world))continue;if(seen.size>=2)break;seen.add(s.world);drawFrame(s.t0,false);const entry=instance(s);camera.position.set(...(s.eye?.[0]??[1,2,6]));camera.lookAt(...(s.aim?.[0]??[0,1.4,0]));camera.updateMatrixWorld(true);renderer.compile(entry.scene,camera);await new Promise(r=>setTimeout(r,0));}}drawFrame(0);});return {ready,drawFrame,inspectFrame(frame){return drawFrame(frame,false)},inspect(){return {study:cfg.study,frame:lastFrame,width:w,height:h,quality:qualityOf(w,h),renderSize:[rw,rh],contact:lastAudit,renderer:cinema.stats,pbr:pbrStats(),shots:shots.map(s=>({name:s.name,t0:s.t0,t1:s.t1,world:s.world})),loadedWorlds:all.size,currentActors:lastAudit.actors}},dispose(){if(disposed)return;disposed=true;for(const w of all.values())disposeScene(w.scene);all.clear();transitionFrames.clear();cameraPlans.clear();cinema.dispose();renderer.dispose();renderer.forceContextLoss()}};
}
export function createProCastInspector(canvas,id,outfit='original'){const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,{web,renderer}=makeRenderer(w,h),cinema=createCinema(renderer,w,h),scene=new T.Scene(),world=worlds.studio(scene),actor=createProActor(id,outfit==='original'?undefined:outfit);scene.add(actor.root);cinema.apply(scene);let preset=proLights(scene,'studio'),lighting='studio',disposed=false;const camera=new T.PerspectiveCamera(40,w/h,.05,100);
 function draw({angle=0,zoom=1,seconds=0,action='idle',expression='neutral',focus='body',light='studio'}={}){if(disposed)return;const next=light==='night'?'arena':light==='bright'?'stadium':light==='autumn'?'fantasy':'studio';if(next!==lighting){for(const o of scene.children.slice())if(o.isLight||o.type==='Object3D'){o.shadow?.map?.dispose();scene.remove(o)}preset=proLights(scene,next);lighting=next;}actor.pose(seconds,{action:action==='orbit'?'idle':action,expression,mouth:action==='talk'?Math.abs(Math.sin(seconds*6))*.65:0,blink:seconds%4.3>4.11?1:0,guard:action==='guard'||(actor.spec.outfit.startsWith('box-')&&action==='idle')});const extra=(actor.spec.body?.legLength??1)-1,dy=extra*.84,school=actor.spec.outfit.startsWith('school-'),scaleY=actor.spec.body?.legLength?(actor.spec.height??1):1,y=focus==='face'?(2.17+dy+(school?.13:0))*scaleY:focus==='torso'?(1.62+dy)*scaleY:(1.30+dy*.5)*scaleY,dist=(focus==='face'?(school?1.97:1.75):focus==='torso'?3.05:5.15+extra*.85)/Math.max(.75,zoom);camera.position.set(Math.sin(angle)*dist,y+.30,Math.cos(angle)*dist);camera.lookAt(0,y,0);camera.updateMatrixWorld(true);renderer.toneMappingExposure=preset.exposure;cinema.draw(scene,camera,{focus:dist,aperture:4,vignette:.08,time:seconds});ctx.clearRect(0,0,w,h);ctx.drawImage(web,0,0,w,h);}
 draw();return {draw,dispose(){if(disposed)return;disposed=true;disposeScene(scene);cinema.dispose();renderer.dispose();renderer.forceContextLoss()}};
}

export {createProCastInspector as createBlockCastInspector};
