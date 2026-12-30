import * as T from 'three';
import {createStoryWardrobeActor} from './tailored-story-actor.mjs';

// An independent optional family; never substitute it for the existing Pro rigs.
export const cast=Object.freeze({
 'cinematic-traveler':Object.freeze({name:'Traveler · broad build',role:'traveler',outfit:'Olive knit, scarf and cord trousers',silhouette:'cinematic-anatomy'}),
 'cinematic-baker':Object.freeze({name:'Baker · lean build',role:'baker',outfit:'Woven apron, knit cap and work trousers',silhouette:'cinematic-anatomy'})
});
export const expressions=['neutral','sly','happy','surprised'];
export function createCinematicAnatomyActor(id){const profile=cast[id];if(!profile)throw Error('Unknown cinematic anatomy character: '+id);return createStoryWardrobeActor(profile.role);}
const TAU=2*Math.PI;
export function anatomyPreviewPose(actor,seconds=0,action='idle',expression='neutral'){
 const t=Math.max(0,seconds),p=t*TAU,hero=actor.spec.role==='traveler',relax=hero?.48:.38,restY=hero?-.23:-.18,stance=hero?.26:.23;
 const pose={expression,blink:t%4.3>4.13?1:0,hipOffset:[0,.005*Math.sin(t*2),0],headYaw:.025*Math.sin(t*1.3),footTargets:{left:[-stance,0,0,0,0],right:[stance,0,0,0,0]},armTargets:{left:[-relax,restY,.075],right:[relax,restY,.075]}};
 if(action==='walk'||action==='run'){
  const speed=action==='run'?2.0:1.15,cycle=t*speed,stride=action==='run'?.48:.35,lift=action==='run'?.20:.13;
  pose.footTargets={};for(const [k,sign,offset] of [['left',-1,0],['right',1,.5]]){const phase=(cycle+offset)%1,swing=phase>.59,u=Math.max(0,(phase-.59)/.41),z=swing?-stride+2*stride*(u*u*(3-2*u)):stride-2*stride*phase/.59;pose.footTargets[k]=[sign*stance,lift*(swing?Math.sin(Math.PI*u):0),z,0,0];pose.armTargets[k]=[sign*relax,-.08,-.12+Math.cos((cycle+offset)*TAU)*.23];}
  pose.hipOffset=[.022*Math.sin(cycle*TAU),.018*Math.cos(cycle*TAU*2),0];pose.torsoYaw=.06*Math.sin(cycle*TAU);pose.sideLean=.025*Math.sin(cycle*TAU);
 }else if(action==='pockets'&&hero){pose.armTargets={left:[-.32,.20,.34],right:[.32,.20,.34]};pose.handModes={left:'pocket',right:'pocket'};}
 else if(action==='wave'){pose.armTargets.right=[relax+.12,.83,.30+.10*Math.sin(p*1.7)];pose.expression='happy';}
 else if(action==='hold'||action==='inspect'){pose.armTargets.left=[-.18,.38,.40];pose.armTargets.right=[.18,.38,.40];pose.handModes={left:'hold',right:'hold'};pose.headNod=.15;}
 else if(action==='talk'){pose.mouth=.25+.26*Math.abs(Math.sin(p*2.1));pose.armTargets.right=[relax-.12,.16+.08*Math.sin(p),.32];}
 else if(action==='startled'){pose.expression='surprised';pose.armTargets.left=[-relax,.57,.35];pose.armTargets.right=[relax,.57,.35];pose.headNod=-.11;}
 return pose;
}
export function createBlockCastInspector(canvas,id){
 const actor=createCinematicAnatomyActor(id),w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),web=document.createElement('canvas');
 const renderer=new T.WebGLRenderer({canvas:web,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,w/h,.035,60);scene.add(actor.root);
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:'#b4bac0',roughness:.99}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const hemi=new T.HemisphereLight('#edf2ff','#766a5e',2.1),key=new T.DirectionalLight('#fff0db',3.25),rim=new T.DirectionalLight('#d2e6ff',1.8);key.position.set(-3.7,5,4);rim.position.set(3,4,-4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-3,right:3,top:4,bottom:-3,near:.1,far:15});key.shadow.normalBias=.026;scene.add(hemi,key,rim);
 let disposed=false;
 function draw({angle=0,zoom=1,seconds=0,action='idle',expression='neutral',focus='body',light='studio'}={}){if(disposed)return;
  const night=light==='night',sunset=light==='autumn',bright=light==='bright';scene.background=new T.Color(night?'#303a51':sunset?'#cfb6a2':'#d4d8dc');floor.material.color.set(night?'#41495b':sunset?'#b4a28e':'#b4bac0');hemi.intensity=night?1.0:bright?2.7:2.1;key.color.set(night?'#9fc3ff':sunset?'#ffc385':'#fff0db');key.intensity=night?1.6:3.25;rim.color.set(night?'#eac2a2':'#d2e6ff');
  actor.pose(seconds,anatomyPreviewPose(actor,seconds,action,expression));const head=actor.head.getWorldPosition(new T.Vector3());const center=focus==='face'?head.y+.10:focus==='torso'?1.87:1.37,dist=(focus==='face'?1.42:focus==='torso'?2.80:5.12)/Math.max(.75,zoom);camera.position.set(Math.sin(angle)*dist,center+(focus==='face'?.03:.14),Math.cos(angle)*dist);camera.lookAt(0,center,0);renderer.render(scene,camera);ctx.clearRect(0,0,w,h);ctx.drawImage(web,0,0,w,h);
 }
 draw();return {draw,dispose(){if(disposed)return;disposed=true;scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});key.shadow.map?.dispose();renderer.dispose();renderer.forceContextLoss();}};
}
