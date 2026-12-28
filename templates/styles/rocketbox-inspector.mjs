import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createHuman,rocketboxCast} from './3d-film-pro/rocketbox.mjs';
const ps2={
 Business_Male_02:'Navy suit',Business_Male_03:'Charcoal suit',Male_Adult_01:'Cream polo · shorts',
 Male_Adult_02:'Knit top · trousers',Male_Adult_07:'Dark jacket · jeans',Male_Adult_09:'T-shirt · jeans',
 Male_Adult_11:'Dark short-sleeve shirt · jeans',Male_Adult_17:'Blue jacket · jeans',Female_Adult_01:'Headscarf · coat',
 Female_Adult_02:'Cream knit · skirt',Female_Adult_06:'Pink top · jeans',Sports_Male_04:'Sleeveless top · shorts',
};
export const roster={ps2,'3d-film-pro':Object.fromEntries(Object.entries(rocketboxCast).map(([id,m])=>[id,m.label]))};
export const actions={
 Idle:['idle','idle_breathe','idle_look_around','yawn'],
 Walk:['walk','stroll','walk_start','walk_stop','turn_left_90','turn_right_90'],
 Sit:['sit_down_chair','sit_chair_idle','stand_up_chair','sit_down_table','sit_table_idle','stand_up_table'],
 Gesture:['talk','listen','wave'],
 Action:['phone_talk','phone_text','drink','newspaper','knock_door','work_table'],
};
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),files=new Map();
const shared=(url)=>{
 if(!files.has(url))files.set(url,loader.loadAsync(url).catch(e=>{files.delete(url);throw e;}));
 return files.get(url);
};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const skin=(style)=>style==='ps2'?'low':'mid';
const words=(id)=>id.replaceAll('_',' ');
const tone=(style)=>style==='ps2'?[0x38302d,0x655349,0xf8c28d,0xe0ba9a,0x6d5660]:[0x555e66,0x788088,0xffeee0,0xd0deed,0x606a77];
function toRetro(m){
 if(!m)return m;
 const n=new T.MeshLambertMaterial({map:m.map,color:m.color,side:m.side,alphaTest:m.transparent||m.alphaTest>.05?.28:0,transparent:false});
 return n;
}
export function createInspector(canvas){
 const off=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:off,antialias:true,preserveDrawingBuffer:true});
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.outputColorSpace=T.SRGBColorSpace;
 r.toneMapping=T.ACESFilmicToneMapping;r.setSize(canvas.width,canvas.height,false);
 const s=new T.Scene(),camera=new T.PerspectiveCamera(37,canvas.width/canvas.height,.04,35);
 const hemi=new T.HemisphereLight(0xe0ba9a,0x6d5660,1.38);s.add(hemi);
 const key=new T.DirectionalLight(0xffc795,2.43);key.position.set(-3.1,4.7,3.09);s.add(key);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00015;key.shadow.normalBias=.017;
 Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:13});key.shadow.camera.updateProjectionMatrix();
 const rim=new T.DirectionalLight(0xb5b8c3,.55);rim.position.set(2.8,2.2,-1.4);s.add(rim);
 const ground=new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshLambertMaterial({color:0x655349}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;s.add(ground);
 const ctx=canvas.getContext('2d',{alpha:false});
 let index=0,actor=null,head=null,meta=null,modelStyle='ps2',recolored=[];
 async function select(style,id){
  if(!Object.hasOwn(roster[style]??{},id))throw Error('Character is not installed for '+style);
  const stamp=++index,level=skin(style),group=style==='ps2'?'ps2-cast':'3d-film-pro-cast',base='/style-previews/'+group+'/';
  const gender=id.includes('Female')?'female':'male';
  const [model,motion]=await Promise.all([shared(base+id+'.'+level+'.glb'),shared(base+'rocketbox-anims-'+gender+'.glb')]);
  if(stamp!==index)return null;
  actor?.dispose();for(const m of recolored)m.dispose();recolored=[];
  actor=createHuman(s,id,{model,motion},'original');
  actor.root.traverse(o=>{
   if(style==='ps2'&&o.isSkinnedMesh){
    const old=o.material;
    if(Array.isArray(old)){o.material=old.map(toRetro);recolored.push(...o.material);}
    else{o.material=toRetro(old);recolored.push(o.material);}
   }
  });
  modelStyle=style;head=null;actor.root.traverse(o=>{if(o.isBone&&/bip01.*head$/i.test(o.name))head=o});
  const [sky,floor,light,top,bottom]=tone(style);
  s.background=new T.Color(sky);ground.material.color.setHex(floor);key.color.setHex(light);
  hemi.color.setHex(top);hemi.groundColor.setHex(bottom);
  r.toneMappingExposure=style==='ps2'?1.05:1.21;
  const stats=globalThis.rocketboxProAudit[id];
  const clips=Object.fromEntries(motion.animations.map(c=>[c.name,{seconds:c.duration}]));
  return meta={id,level,gender,label:roster[style][id],bones:stats.bones,fingers:stats.fingers,faceShapes:stats.faceShapes,clips};
 }
 function draw(time,o={}){
  if(!actor||!meta)return;
  const face={};
  if(o.mouth==='ah'){face.JawOpen=.51;face.AA_VI_10_aa=.45;}
  if(o.mouth==='ee'){face.JawOpen=.15;face.AA_VI_11_E=.62;}
  if(o.mouth==='oo'){face.JawOpen=.23;face.AA_VI_13_O=.68;}
  if(o.mouth==='closed'){face.AA_VI_01_PP=.74;face.JawOpen=0;}
  if(o.mouth==='talk'){
   face.JawOpen=.48*(.25+.75*Math.pow(Math.sin(time*13.9),2));
   face.AA_VI_11_E=.30*Math.pow(Math.sin(time*8.2),2);
   face.AA_VI_13_O=.32*Math.pow(Math.cos(time*9.9),2);
  }
  const moving=time%3.25;
  const blink=o.blink?Math.max(0,1-Math.abs(moving-1.30)/.13):0;
  const g=Number(o.gaze||0);
  if(g){face[g>0?'EyeLookOutLeft':'EyeLookInLeft']=.34;face[g>0?'EyeLookInRight':'EyeLookOutRight']=.34;}
  actor.pose(time,{action:o.action??'idle',expression:o.expression??'calm',rootMotion:!o.inPlace,loop:false,face,blink});
  if(g&&head){
   const pw=head.parent.getWorldQuaternion(new T.Quaternion());
   const w=head.getWorldQuaternion(new T.Quaternion()),q=new T.Quaternion().setFromAxisAngle(V(0,1,0),g*.36);
   head.quaternion.copy(pw.invert().multiply(q).multiply(w));actor.root.updateMatrixWorld(true);
  }
  const near=o.angle==='face',deg=near?17:Number(o.angle??0),a=deg*Math.PI/180;
  const actorPosition=actor.root.position;
  const center=near&&head?head.getWorldPosition(V(0,0,0)):V(actorPosition.x,.92,actorPosition.z);
  camera.fov=near?32:37;
  camera.position.set(center.x+Math.sin(a)*(near?1.05:3.52),center.y+(near?.052:.25),center.z+Math.cos(a)*(near?1.05:3.52));
  camera.lookAt(center.x,center.y+(near?.019:0),center.z);camera.updateProjectionMatrix();
  r.render(s,camera);ctx.imageSmoothingEnabled=modelStyle!=='ps2'||near;ctx.drawImage(off,0,0,canvas.width,canvas.height);
 }
 return {select,draw,save:()=>canvas.toDataURL('image/png'),dispose(){index++;actor?.dispose();recolored.forEach(x=>x.dispose());ground.geometry.dispose();ground.material.dispose();r.dispose();r.forceContextLoss();}};
}

