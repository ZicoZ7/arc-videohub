/** Native hood-up Arc Classic cutout renderer. Uses existing authored 62-bone
 * model and fitted clothes, no new character mesh or 2D impersonation. */
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {attachClassicModernWardrobe} from '../styles/character-assets/quaternius-classic/modern-wardrobe/attach.mjs';
import {createClassicArcFacePerformance} from '../styles/character-assets/arc-3d-variants/face-performance.mjs';
import {createClassicHands} from '../styles/character-assets/arc-3d-variants/classic-exercise-hands.mjs';
export async function createArc3DPresenter(T,{rendererWidth=640,rendererHeight=464,modelUrl=new URL('../styles/character-assets/arc-3d-variants/classic.glb',import.meta.url),wardrobeUrl=new URL('../styles/character-assets/quaternius-classic/modern-wardrobe/arc-blue-hood.glb',import.meta.url)}={}){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),wp=b=>b.getWorldPosition(V()),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
 const loader=new GLTFLoader(),[model,donor]=await Promise.all([loader.loadAsync(modelUrl.href??String(modelUrl)),loader.loadAsync(wardrobeUrl.href??String(wardrobeUrl))]);
 const scene=new T.Scene(),actor=clone(model.scene);scene.add(actor);
 const ward=attachClassicModernWardrobe(T,actor,donor.scene,{arc:true,look:'arc-illustrated'});
 ward.meshes[0].skeleton.pose();actor.updateMatrixWorld(true);
 const gradient=new T.DataTexture(new Uint8Array([96,145,178,216,255]),5,1,T.RedFormat);gradient.minFilter=gradient.magFilter=T.NearestFilter;gradient.generateMipmaps=false;gradient.needsUpdate=true;
 const materialList=[];actor.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;if(/^Arc[_ ]sport[_ ]glasses/i.test(o.name))o.visible=true;if(o.isSkinnedMesh)return;let m=o.material;if(Array.isArray(m))return;let p={color:m.color?.clone()??new T.Color('#fff'),map:m.map??null,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,depthWrite:m.depthWrite,toneMapped:false};o.material=/ink|porcelain|sport.glasses|lens|visor/i.test(m.name)?new T.MeshBasicMaterial(p):new T.MeshToonMaterial({...p,gradientMap:gradient});o.material.name=m.name;materialList.push(o.material);});
 const face=createClassicArcFacePerformance(T,actor,{expressions:['default','sly','smirk','wideEyed','annoyed','unimpressed','pleased'],expressiveSpeech:true});
 const bones=new Map(),rest=new Map(),hands=createClassicHands(T);actor.traverse(o=>{if(o.isBone){bones.set(o.name.replace(/\./g,''),o);rest.set(o,[o.position.clone(),o.quaternion.clone()]);}});
 const bn=n=>bones.get(n),sides=['L','R'].map(s=>{const a={s,upper:bn('UpperArm'+s),lower:bn('LowerArm'+s),hand:bn('Wrist'+s)};a.sign=Math.sign(wp(a.hand).x)||1;a.digits=['Index','Middle','Ring','Pinky'].map(d=>Array.from({length:4},(_,i)=>bn(d+(i+1)+s)));a.thumb=Array.from({length:3},(_,i)=>bn('Thumb'+(i+1)+s));a.fingers=[...a.digits.flat(),...a.thumb];hands.calibrate(a);return a;});
 const R=new T.WebGLRenderer({canvas:document.createElement('canvas'),alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(rendererWidth,rendererHeight,false);R.setPixelRatio(1);R.outputColorSpace=T.SRGBColorSpace;R.setClearColor(0,0);
 const h=.94,w=h*rendererWidth/rendererHeight,camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.02,50);
 camera.position.set(0,1.425,5);camera.lookAt(0,1.425,0);
 scene.add(new T.HemisphereLight(0xfff4e7,0x9bafd0,1.8));let key=new T.DirectionalLight(0xfff9ee,2.2);key.position.set(-3,4,5);scene.add(key);let rim=new T.DirectionalLight(0xb2e2ff,.85);rim.position.set(3,1,-2);scene.add(rim);
 function orient(b,q){b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(q));b.updateWorldMatrix(false,true)}
 function turn(b,q){orient(b,q.clone().multiply(b.getWorldQuaternion(Q())))}
 function aim(b,child,target){let u=wp(child).sub(wp(b)),d=target.clone().sub(wp(b));if(u.lengthSq()>1e-9&&d.lengthSq()>1e-9)turn(b,Q().setFromUnitVectors(u.normalize(),d.normalize()));}
 function solve(a,to,pole){const p=wp(a.upper),l=p.distanceTo(wp(a.lower)),m=wp(a.lower).distanceTo(wp(a.hand)),d=to.clone().sub(p),r=cl(d.length(),Math.abs(l-m)+.001,l+m-.001);d.normalize();const v=pole.clone().sub(p);v.addScaledVector(d,-v.dot(d)).normalize();const along=(l*l+r*r-m*m)/(2*r);aim(a.upper,a.lower,p.clone().addScaledVector(d,along).addScaledVector(v,Math.sqrt(Math.max(0,l*l-along*along))));aim(a.lower,a.hand,p.clone().addScaledVector(d,r));return wp(a.hand).distanceTo(to);}
 function target(a,gesture){const s=a.sign;
  if(gesture==='point-left'&&s<0||gesture==='point-right'&&s>0)return {p:V(s*.32,1.59,.23),d:V(s*.40,.90,.12),n:V(0,0,1),point:true};
  if(gesture==='count'&&s<0)return {p:V(s*.26,1.58,.25),d:V(0,.97,.16),n:V(0,0,1),point:true,count:3};
  if(gesture==='think'&&s>0)return {p:V(.18,1.48,.28),d:V(-.4,.85,.08),n:V(0,0,1)};
  if(gesture==='explain')return {p:V(s*.29,1.24,.22),d:V(s*.38,.35,.85),n:V(0,1,-.25)};
  if(gesture==='emphasis')return {p:V(s*.25,1.42,.25),d:V(s*.16,.83,.48),n:V(0,0,1)};
  return {p:V(s*.23,1.07,.15),d:V(0,-1,.12),n:V(-s,0,.1)};
 }
 function pose(s){for(const [b,[p,q]] of rest){b.position.copy(p);b.quaternion.copy(q);}actor.rotation.y=(s.cue.yaw??0);actor.updateMatrixWorld(true);const errs=[];
  const blend=(k,def=0)=>T.MathUtils.lerp(s.prevDelivery[k]??s.cue[k]??def,s.delivery[k]??s.cue[k]??def,s.deliveryMix);
  const head=bn('Head');const tilt=blend('headRoll')+(s.gesture==='think'?.07:0)*s.gestureMix,headPitch=blend('headPitch'),headYaw=blend('headYaw');
  turn(head,Q().setFromEuler(new T.Euler(headPitch,headYaw,tilt,'YXZ')));
  for(const a of sides){let p=target(a,s.previousGesture),q=target(a,s.gesture),u=s.gestureMix,point=p.p.clone().lerp(q.p,u),dir=p.d.clone().lerp(q.d,u).normalize(),normal=p.n.clone().lerp(q.n,u).normalize();
   const emphasis=Math.max(0,...s.accents.filter(x=>x.side==='both'||x.side===(a.sign<0?'left':'right')).map(x=>x.strength));
   point.y+=.035*emphasis;point.z+=.022*emphasis;errs.push(solve(a,point,V(a.sign*.47,1.21,.10)));hands.relax(a,dir,normal,.18);if(q.point&&u>.8){let ax=dir.clone().cross(normal).normalize();for(const d of a.digits.slice(q.count??1)){turn(d[1],Q().setFromAxisAngle(ax,.72*u));turn(d[2],Q().setFromAxisAngle(ax,.70*u));}}
  }
  face.apply({expression:s.expression,gazeX:s.delivery.gazeX??(s.gesture==='point-left'?-.66:s.gesture==='point-right'?.66:0),gazeY:s.delivery.gazeY??(s.gesture.startsWith('point')?-.25:0),blink:s.speech.blink,mouth:s.speech.mouth,round:s.speech.round,wide:s.speech.wide});return errs;}
 let lastErrors=[];return {draw(ctx,s){lastErrors=pose(s);R.render(scene,camera);ctx.drawImage(R.domElement,s.rect.x,s.rect.y,s.rect.w,s.rect.h);},state(){return {errors:lastErrors,face:face.state(),bones:bones.size,wardrobe:ward.meshes.map(x=>x.name),glasses:actor.getObjectByName('Arc_sport_glasses_visor_fill_7')?.visible};},dispose(){face.dispose();ward.dispose();gradient.dispose();for(const m of materialList)m.dispose();R.dispose();}};
}
