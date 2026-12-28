import {gymPageStage} from './stage-palette.mjs';
const stageColor=gymPageStage();
import {paperCue,paperCard,paperEnter,paperLeader,paperPane,paperTicks} from './paper-motion.mjs';
import {drawGym} from './gym-edges.mjs';
import * as T from 'three';
import {makeAthlete,setAthletePose,bindBones} from './rig.mjs';
import {gymEquipment} from './equipment.mjs';
const W=720,H=1280,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const S=new T.Scene();S.background=new T.Color(stageColor);
S.add(new T.HemisphereLight('#fffdf8','#878173',2.15));
const key=new T.DirectionalLight('#fff5e8',1.3);key.position.set(-4,6,4);key.castShadow=true;Object.assign(key.shadow.camera,{left:-3,right:3,top:4,bottom:-3,near:.1,far:14});key.shadow.mapSize.set(1024,1024); key.shadow.normalBias=.018; S.add(key);
const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.18}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,stencil:true});
gl.setSize(W,H,false);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.14;
const out=document.querySelector('canvas'),ctx=out.getContext('2d'),cam=new T.OrthographicCamera(-1,1,2,-2,.1,50);
const brandImg=new Image();brandImg.src='./arclogo.svg';await brandImg.decode();
const stamp=document.createElement('canvas');stamp.width=640;stamp.height=128;
const bs=stamp.getContext('2d');bs.fillStyle='#171719';bs.fillRect(0,0,640,128);
bs.drawImage(brandImg,18,14,100,100);bs.fillStyle='#ffffff';bs.font='bold 77px Arial';bs.textBaseline='middle';bs.fillText('arc LockIn',136,67);
const tex=new T.CanvasTexture(stamp);tex.colorSpace=T.SRGBColorSpace;
const {cableStation}=gymEquipment(T);
function station(ratio){
 const m=cableStation(ratio);S.add(m.group);
 const mark=new T.Mesh(new T.PlaneGeometry(.39,.078),new T.MeshBasicMaterial({map:tex}));
 mark.position.set(-.02,2.18,-.183);m.group.add(mark);
 const link=new T.Mesh(new T.CylinderGeometry(.011,.011,ratio===2?.224:.045,12),new T.MeshStandardMaterial({color:'#4b4d4c'}));m.group.add(link);
 const a=makeAthlete({outfit:'black',hands:'grip'});S.add(a.mesh);a.mesh.position.set(.37,-.018,.470);a.mesh.rotation.y=Math.PI;
 // Fixed cable-tower inputs in metres; grips at the exposed handle ends.
 return {a,m,ratio,link};
}
const variants=[station(1),station(2)];
const length=id=>bindBones.find(x=>x.id===id).r;
function elbowAt(a,w,side,l1,l2){
 const axis=w.clone().sub(a),d=axis.length();axis.multiplyScalar(1/d);
 const k=(l1*l1-l2*l2+d*d)/(2*d);
 const bend=V(side*.12,-1,-.3);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
 return a.clone().addScaledVector(axis,k).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-k*k)));
}
const sm=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x);};
function cycle(t,d){
 const p=((t%d)+d)%d/d;
 return p<.18?0:p<.53?sm((p-.18)/.35):p<.62?1:1-sm((p-.62)/.38);
}
const top=V(.37,2.093,-.15),high=V(.37,1.36,.167);
function update(s,q){
 const handle=V(.37,1.36-.339*q,.167-.039*q);
 const travel=top.distanceTo(handle)-top.distanceTo(high);s.m.setHandle(handle,travel);s.link.position.set(-.225,(s.ratio===2?.943:.853)+travel/s.ratio,s.ratio===2?-.102:-.115);
 const joints={}; s.a.mesh.updateMatrixWorld(true);
 const hipShift=-.025*q, lean=.012+.026*q;
 joints.trunk=[V(0,.87+hipShift,0),V(0,1.51+hipShift,lean)];
 joints.head=[V(0,1.52+hipShift,lean),V(0,1.82+hipShift,lean+.011)];
 for(const side of [-1,1]){
   const grip=s.a.mesh.worldToLocal(handle.clone().add(V(-side*.103,0,0)));
   const wrist=grip.clone().add(V(side*.025,.025,-.04));
   const sh=V(side*.205,1.48+hipShift,lean*.92);
   const e=elbowAt(sh,wrist,side,length('upper'+side),length('lower'+side));
   joints['upper'+side]=[sh,e];joints['lower'+side]=[e,wrist];joints['hand'+side]=[wrist,grip];
   const hp=V(side*.104,.947+hipShift,0),kn=V(side*.124,.515,.071+q*.015),ank=V(side*.134,.104,.002);
   joints['thigh'+side]=[hp,kn];joints['shin'+side]=[kn,ank];joints['shoe'+side]=[ank,V(side*.138,.069,.145)];
 }
 setAthletePose(s.a,joints);
}
const beats=[
 {t0:0,t1:6.17,name:'Paired stations',mode:'pair'},
 {t0:6.17,t1:8.08,name:'Stack selector insert',mode:'pin'},
 {t0:8.08,t1:10.10,name:'Fixed station demonstration',mode:'fixed'},
 {t0:10.10,t1:12.33,name:'Moving station demonstration',mode:'moving'},
 {t0:12.33,t1:19.43,name:'Follow the direct cable',mode:'fixed'},
 {t0:19.43,t1:27,name:'Trace two supporting strands',mode:'pulley'},
];
function project(s,wide,x,y,z,tx,ty,tz){
 variants.forEach(o=>{o.m.group.visible=o===s;o.a.mesh.visible=o===s;});
 cam.left=-wide*W/H/2;cam.right=-cam.left;cam.top=wide/2;cam.bottom=-cam.top;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);drawGym(gl,S,cam);
}
let paperAge=0;
function pill(x,y,label,bg='#171719',size=28){
 ctx.font='800 '+size+'px Arial';const w=Math.min(W-40,ctx.measureText(label).width+34),h=size+20;
 paperEnter(ctx,paperCue(paperAge,.07),()=>{
  paperCard(ctx,x-w/2,y-h/2,w,h,{fill:bg,edge:bg,stitch:'#e4cba2',unit:1.3});
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(label,x,y+1,w-21);
 },{x:7,y:11});
}
function draw(t){
 t=T.MathUtils.clamp(t,0,26.999);
 const shot=beats.find(b=>t<b.t1)||beats.at(-1),u=t-shot.t0;paperAge=u;
 const q1=cycle(u,2.70),q2=cycle(u+.1,2.03);
 update(variants[0],shot.mode==='pin'?0:q1);update(variants[1],q2);variants[0].m.setTrace(t>=15.4&&t<19.43);variants[1].m.setTrace(t>=21.5);
 ctx.clearRect(0,0,W,H);ctx.fillStyle=stageColor;ctx.fillRect(0,0,W,H);
 if(shot.mode==='pair'){
   ctx.save();ctx.beginPath();ctx.rect(0,0,360,H);ctx.clip();
   project(variants[0],5.30,5.8,1.70,1.15,.03,1.13,0);
   ctx.drawImage(gl.domElement,-180,0);ctx.restore();
   ctx.save();ctx.beginPath();ctx.rect(360,0,360,H);ctx.clip();
   project(variants[1],5.30,-5.8,1.68,1.15,.03,1.13,0);
   ctx.drawImage(gl.domElement,180,0);ctx.restore();
   ctx.fillStyle='#d5d2c4';ctx.fillRect(359,409,2,463);
   pill(180,865,'FIXED PULLEY','#171719',20);pill(540,865,'MOVING PULLEY','#b54425',20);
   pill(W/2,992,'SAME SETTING. DIFFERENT LOAD.');
 }else{
   const moving=shot.mode==='moving'||shot.mode==='pulley',n=moving?1:0;
   const close=shot.mode==='pin'||shot.mode==='pulley';
   if(close) project(variants[n],shot.mode==='pin'?1.42:2.38,moving?-2.0:1.6,1.45,5,-.24,shot.mode==='pin'?.64:1.13,-.16);
   else project(variants[n],3.35,moving?-5.7:5.7,1.70,.86,.065,1.15,.04);
   ctx.drawImage(gl.domElement,0,0);
   if(shot.mode==='pin')pill(W/2,994,'CHECK THE STACK SETTING');
   else if(shot.mode==='pulley')pill(W/2,994,'TWO STRANDS SUPPORT THE LOAD','#b54425');
   else {pill(W/2,960,moving?'2:1  •  HALF THE STACK TRAVEL':'1:1  •  SAME STACK TRAVEL',moving?'#b54425':'#171719');}
 }
}
window.VH_SCENES=beats.map(({name,t0,t1})=>({name,t0,t1}));window.renderOut=draw;draw(Number(new URLSearchParams(location.search).get("t"))||0);window.READY=true;




