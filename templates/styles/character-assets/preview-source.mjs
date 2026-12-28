import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createDiagramAssetActor} from './diagram/actor.mjs';
import {diagramFaces} from '../diagram-motion/characters.mjs';
import {createVitruvianVariants,applyVitruvianEyeAlpha} from './vitruvian/variants/vitruvian-variants.mjs';
import {attachVitruvianDenseHair} from './vitruvian/variants/vitruvian-dense-hair.mjs';
import {attachVitruvianCardHair,disposeVitruvianHairScene} from './vitruvian/hair/vitruvian-card-hair.mjs';
import {createVitruvianBodyPresets} from './vitruvian/variants/vitruvian-body-presets.mjs';
import {attachVitruvianWardrobe} from './vitruvian/wardrobe.mjs';
import {attachQuaterniusFantasyWardrobe} from './quaternius/fantasy-wardrobe/attach.mjs';
import {createPajamaDonor,stylePajamas} from './quaternius-classic/modern-wardrobe/story-pajamas.mjs';
import {attachClassicModernWardrobe} from './quaternius-classic/modern-wardrobe/attach.mjs';
import {attachQuaterniusStreetwear} from './quaternius/streetwear/attach.mjs';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
// Explicit mappings to the actual licensed armatures, not guessed mesh deformation.
const armNames={
 quaternius:[['upperarm_l','lowerarm_l','hand_l'],['upperarm_r','lowerarm_r','hand_r']],
 classic:[['UpperArm.L','LowerArm.L','Wrist.L'],['UpperArm.R','LowerArm.R','Wrist.R']],
 ps2:[['Bip01 L UpperArm','Bip01 L Forearm','Bip01 L Hand'],['Bip01 R UpperArm','Bip01 R Forearm','Bip01 R Hand']],
 vitruvian:[['mixamorig:LeftArm','mixamorig:LeftForeArm','mixamorig:LeftHand'],['mixamorig:RightArm','mixamorig:RightForeArm','mixamorig:RightHand']],
};
export function bindSharedCharacterRig(object,source,{arc=false}={}){
 const names=armNames[source];if(!names)return null;
 const limbs=names.map(row=>row.map(name=>object.getObjectByName(name)??object.getObjectByName(T.PropertyBinding.sanitizeNodeName(name))));
 if(limbs.flat().some(b=>!b?.isBone))return null;
 const [left,right]=limbs,rest=new Map();object.traverse(o=>{if(o.isBone)rest.set(o,o.quaternion.clone())});
 const v=new T.Vector3(),w=new T.Vector3(),parentQ=new T.Quaternion(),worldQ=new T.Quaternion(),delta=new T.Quaternion();
 const bones=limbs.flat();
 function reset(){for(const [b,q] of rest)b.quaternion.copy(q);object.updateMatrixWorld(true);}
 function aim(b,child,target,weight){
   object.updateMatrixWorld(true);b.getWorldPosition(v);child.getWorldPosition(w);
   const d=w.sub(v).normalize();delta.setFromUnitVectors(d,target.clone().normalize());
   if(weight!==1)delta.slerp(new T.Quaternion(),1-weight);
   b.getWorldQuaternion(worldQ);b.parent.getWorldQuaternion(parentQ);
   b.quaternion.copy(parentQ.invert().multiply(delta).multiply(worldQ));object.updateMatrixWorld(true);
 }
 // Arc uses the actual Quaternius hand chain. Choose the palm bend axis in
 // source rest space and transform it with the wrist; no duplicated/fake fingers.
 const getBone=n=>object.getObjectByName(n)??object.getObjectByName(T.PropertyBinding.sanitizeNodeName(n));
 const palmLocal=new Map();
 if(arc&&source==='quaternius'){
   object.updateMatrixWorld(true);
   for(const side of ['l','r']){
     const hand=getBone('hand_'+side),middle=getBone('middle_01_'+side),index=getBone('index_01_'+side),pinky=getBone('pinky_01_'+side);
     if(!hand||!middle||!index||!pinky)continue;
     const h=hand.getWorldPosition(new T.Vector3()),m=middle.getWorldPosition(new T.Vector3()).sub(h),cross=index.getWorldPosition(new T.Vector3()).sub(pinky.getWorldPosition(new T.Vector3()));
     const n=new T.Vector3().crossVectors(m,cross).normalize();if(n.y>0)n.negate();
     palmLocal.set(side,n.applyQuaternion(hand.getWorldQuaternion(new T.Quaternion()).invert()));
   }
 }
 function arcFingers(side,amount){
   const hand=getBone('hand_'+side),local=palmLocal.get(side);if(!hand||!local)return;
   const normal=local.clone().applyQuaternion(hand.getWorldQuaternion(new T.Quaternion())).normalize();
   for(const finger of ['index','middle','ring','pinky'])for(let k=1;k<=3;k++){
     const a=getBone(finger+'_0'+k+'_'+side),child=getBone(k===3?finger+'_04_leaf_'+side:finger+'_0'+(k+1)+'_'+side);if(!a||!child)continue;
     object.updateMatrixWorld(true);const d=child.getWorldPosition(new T.Vector3()).sub(a.getWorldPosition(new T.Vector3())).normalize();
     const f=amount*(k===1?.17:k===2?.22:.14);aim(a,child,d.clone().multiplyScalar(1-f).addScaledVector(normal,f),1);
   }
 }
 function arcStance(){
   if(!arc||source!=='quaternius')return;
   for(const label of ['l','r']){
     const thigh=getBone('thigh_'+label),calf=getBone('calf_'+label),foot=getBone('foot_'+label);if(!thigh||!calf||!foot)continue;
     const side=thigh.getWorldPosition(new T.Vector3()).x>=0?1:-1;
     const toeOrientation=foot.getWorldQuaternion(new T.Quaternion());
     aim(thigh,calf,new T.Vector3(side*.09,-1,0),1);aim(calf,foot,new T.Vector3(side*.035,-1,0),1);
     foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(toeOrientation));object.updateMatrixWorld(true);
   }
 }
 function pose(id,t=0){
   reset();if(id==='')return;arcStance();
   const phase=((t%2.8)+2.8)%2.8/2.8, envelope=Math.sin(Math.PI*phase)**2;
   for(let i=0;i<limbs.length;i++){
     const [upper,fore,hand]=limbs[i];upper.getWorldPosition(v);const side=v.x>=0?1:-1;
     if(arc){
       // Native joints: a stable relaxed pose, then a single-arm gesture. Aim each
       // actual upper/forearm axis in world space to avoid twisting skinned hands.
       const raised=i===1&&(id==='@arc-wave'||id==='@arc-present'),k=raised?envelope:0;
       const wave=id==='@arc-wave';
       const upperDir=new T.Vector3(side*.16,-1,.03).lerp(new T.Vector3(side*(wave?.80:.44),wave?-.35:-.62,wave?.13:.63),k);
       const foreDir=new T.Vector3(side*.05,-1,.07).lerp(new T.Vector3(side*(wave?.17+.13*Math.sin(phase*8*Math.PI):.18),wave?.97:.25,wave?.12:.94),k);
       aim(upper,fore,upperDir,1);aim(fore,hand,foreDir,1);if(source==='quaternius')arcFingers(i===0?'l':'r',1-.8*k);
     }else{
       const flex=id==='@flex'?(0.5-0.5*Math.cos(t*Math.PI)):0;
       aim(upper,fore,new T.Vector3(side*(.17+.75*flex),-1+1.0*flex,.09),1);
       aim(fore,hand,new T.Vector3(side*.08,-1+1.65*flex,.13+.18*flex),1);
     }
   }
 }
 const clips=arc?[{id:'@relaxed',name:'Relaxed stance',seconds:2.8},{id:'@arc-present',name:'Present (one arm)',seconds:2.8},{id:'@arc-wave',name:'Wave (one arm)',seconds:2.8}]:[{id:'@relaxed',name:'Relaxed arms',seconds:2},{id:'@flex',name:'Biceps flex · authored pose',seconds:2}];
 return {bones,reset,pose,clips};
}
export async function loadCharacterAsset(url){
  const gltf=await loader.loadAsync(url);
  return {object:gltf.scene,clips:gltf.animations};
}
function disposeTree(root){
  const geometries=new Set(),materials=new Set(),textures=new Set();
  root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}if(o.skeleton?.boneTexture)textures.add(o.skeleton.boneTexture)});
  for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();
}
export function createCharacterInspector(canvas){
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true});
 r.setPixelRatio(1);r.setSize(640,560,false);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
 const scene=new T.Scene();scene.background=new T.Color('#d4d8dc');
 const camera=new T.PerspectiveCamera(34,640/560,.01,50);
 const hemi=new T.HemisphereLight(0xf8f3ed,0x48546b,2.2);scene.add(hemi);
 const key=new T.DirectionalLight(0xfff1df,3.0);key.position.set(-3,5,4);scene.add(key);
 const rim=new T.DirectionalLight(0xc5dcff,1.5);rim.position.set(3,3,-4);scene.add(rim);
 const fill=new T.DirectionalLight(0xe1e8ff,0);fill.position.set(3,1.8,3);scene.add(fill);
 key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.5,right:1.5,top:2,bottom:-1.5,near:.1,far:12});key.shadow.bias=-.0002;key.shadow.normalBias=.015;key.shadow.radius=3;
 r.shadowMap.type=T.PCFSoftShadowMap;
 const floor=new T.Mesh(new T.CircleGeometry(2.8,64),new T.MeshStandardMaterial({color:0xbac1ca,roughness:.92}));floor.rotation.x=-Math.PI/2;floor.position.y=-.006;floor.receiveShadow=true;scene.add(floor);
 let arcAccessories=[],arcAccessory="none",bodyController=null,bodyBuild="athletic",wardrobeAttachment=null,wardrobeDonor=null,wardrobeColorMap=null,wardrobeVersion=0,wardrobeOptions=[];let arcLook=false,arcMaterialPairs=[],arcOutlines=[],arcGeneratedMaterials=new Set(),arcGradient=null,identityController=null,denseHair=null,denseHairUrl=null,cardHair=null,cardHairOptions=[],denseHairVersion=0,nativeHair=[],qualityMode='optimized',lighting='studio',skinNormals=[];
 function clearArcLook(){
   for(const {object,original} of arcMaterialPairs)object.material=original;
   for(const m of arcGeneratedMaterials)m.dispose();arcGeneratedMaterials.clear();arcMaterialPairs=[];arcOutlines=[];arcGradient?.dispose();arcGradient=null;arcLook=false;
 }
 function setupArcLook(root){
   arcLook=true;arcGradient=new T.DataTexture(new Uint8Array([96,145,178,216,255]),5,1,T.RedFormat);arcGradient.magFilter=T.NearestFilter;arcGradient.minFilter=T.NearestFilter;arcGradient.generateMipmaps=false;arcGradient.needsUpdate=true;
   const materials=new Map(),ink=new T.MeshBasicMaterial({color:'#16171c',side:T.BackSide,toneMapped:false});arcGeneratedMaterials.add(ink);
   const renderMaterial=m=>{if(materials.has(m))return materials.get(m);if(!m)return m;let a;
     const isLogo=/\b(print|logo|emblem|ink|pupil|porcelain white|sport glasses|sport_glasses|lens|visor)\b/i.test(m.name);
     const props={color:m.color?.clone()??new T.Color('#ffffff'),map:m.map??null,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,depthWrite:m.depthWrite,vertexColors:m.vertexColors,toneMapped:false};
     if(isLogo){a=new T.MeshBasicMaterial(props);}else{a=new T.MeshToonMaterial({...props,gradientMap:arcGradient,normalMap:m.normalMap??null,normalScale:m.normalScale?.clone()??new T.Vector2(1,1)});}
     a.name='Arc illustration · '+m.name;materials.set(m,a);arcGeneratedMaterials.add(a);return a;
   };
   const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o)});
   for(const mesh of meshes){const original=mesh.material,illustrated=Array.isArray(original)?original.map(renderMaterial):renderMaterial(original);arcMaterialPairs.push({object:mesh,original,illustrated});
     // Head already includes an authored ink contour; use one thin true hull only
     // for primary garment/hand surfaces, never logo planes, seams or eyes.
     if(!mesh.isSkinnedMesh||!/genuine tailored|puffed tracksuit|pants leg|tailored sleeve|shoe upper/i.test(mesh.name)||!mesh.geometry.attributes.normal)continue;
     const g=mesh.geometry.clone(),pos=g.attributes.position,nrm=g.attributes.normal;
     for(let i=0;i<pos.count;i++){pos.setXYZ(i,pos.getX(i)+nrm.getX(i)*.0014,pos.getY(i)+nrm.getY(i)*.0014,pos.getZ(i)+nrm.getZ(i)*.0014);}pos.needsUpdate=true;g.computeBoundingSphere();
     const outline=new T.SkinnedMesh(g,ink);outline.name='Arc primary silhouette ink';outline.position.copy(mesh.position);outline.quaternion.copy(mesh.quaternion);outline.scale.copy(mesh.scale);mesh.parent.add(outline);outline.updateMatrixWorld(true);outline.bind(mesh.skeleton,mesh.bindMatrix.clone());outline.frustumCulled=false;outline.renderOrder=-1;arcOutlines.push(outline);
   }
 }
 function setLook(mode){
   if(arcLook){const illustrated=mode!=='arc-natural';lighting=illustrated?'arc-illustrated':'arc-natural';for(const p of arcMaterialPairs)p.object.material=illustrated?p.illustrated:p.original;for(const o of arcOutlines)o.visible=illustrated;wardrobeAttachment?.setLook?.(lighting);scene.background.set(illustrated?'#d8dde2':'#d4d8dc');floor.material.color.set(illustrated?'#c6cdd2':'#bac1ca');hemi.intensity=illustrated?1.12:2.2;key.intensity=illustrated?2.2:3;key.position.set(-3,4.5,3.5);rim.intensity=illustrated?.70:1.5;fill.intensity=illustrated?.62:0;r.toneMappingExposure=1.08;r.shadowMap.enabled=false;key.castShadow=false;draw();return;}lighting=mode==='cinematic'?'cinematic':'studio';const cinematic=lighting==='cinematic';
   scene.background.set(cinematic?'#26313b':'#d4d8dc');floor.material.color.set(cinematic?'#27323b':'#bac1ca');
   hemi.intensity=cinematic?.65:2.2;key.intensity=cinematic?3.4:3;key.position.set(cinematic?-2.8:-3,cinematic?3.7:5,cinematic?2.8:4);rim.intensity=cinematic?2.35:1.5;fill.intensity=cinematic?.95:0;
   r.toneMappingExposure=cinematic?1.00:1.08;r.shadowMap.enabled=cinematic;key.castShadow=cinematic;
   actor?.traverse(o=>{if(o.isMesh){o.castShadow=cinematic;o.receiveShadow=cinematic;}});
   for(const [material,original] of skinNormals)material.normalScale.copy(original).multiplyScalar(cinematic?1.5:1);
   draw();
 }
 let container=null,actor=null,mixer=null,rig=null,expressions=[],clips=[],modelId='',bodyBones=null,bodyMaterial=null,bodyTexture=null,skinAlt=null,hairGroup=null,hairTone=null,browMaterials=[],hairVersion=0,skinVersion=0,diagramActor=null,diagramExpression='calm',look=0,zoom=1,focusMode='body',activeClip='',clock=0,request=0;
 function releaseWardrobe(){wardrobeAttachment?.dispose();wardrobeAttachment=null;if(wardrobeDonor){disposeTree(wardrobeDonor);wardrobeDonor=null;}wardrobeColorMap?.dispose();wardrobeColorMap=null;}
 function clear(){
   ++request;++hairVersion;++skinVersion;++wardrobeVersion;releaseWardrobe();wardrobeOptions=[];++denseHairVersion;clearArcLook();arcAccessories=[];arcAccessory="none";cardHair?.dispose();cardHair=null;cardHairOptions=[];denseHair?.dispose();denseHair=null;denseHairUrl=null;bodyController?.dispose();bodyController=null;bodyBuild="athletic";identityController?.dispose();identityController=null;
   if(bodyMaterial&&bodyTexture){bodyMaterial.map=bodyTexture;bodyMaterial.needsUpdate=true;}
   skinAlt?.dispose();skinAlt=null;bodyTexture=null;bodyMaterial=null;bodyBones=null;hairGroup=null;hairTone=null;browMaterials=[];modelId='';diagramActor=null;diagramExpression='calm';
   if(mixer&&actor)mixer.uncacheRoot(actor);if(container){scene.remove(container);disposeTree(container);}
   container=actor=mixer=rig=null;nativeHair=[];skinNormals=[];expressions=[];clips=[];activeClip='';clock=0;
 }
 function draw({angle=look,scale=zoom,seconds=clock,focus=focusMode}={}){
   look=angle;zoom=scale;clock=seconds;focusMode=focus;const host=canvas.getBoundingClientRect();if(host.width>1&&host.height>1){const aspect=host.width/host.height,baseH=(qualityMode==="4k"||arcLook)?1344:Math.max(560,Math.min(900,Math.round(host.height*devicePixelRatio)));const h=Math.min(baseH,Math.round(2560/aspect)),w=Math.max(1,Math.round(h*aspect));if(canvas.width!==w||canvas.height!==h){r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}}
   if(diagramActor){diagramActor.pose({expression:diagramExpression,reach:activeClip==='@diagram-gesture'?(0.5-0.5*Math.cos(clock*Math.PI)):0});}else if(activeClip.startsWith('@'))rig?.pose(activeClip,clock);else if(mixer&&activeClip)mixer.setTime(clock);
   const face=focusMode==='face',torso=focusMode==='torso',classic=modelId.startsWith('qclassic-')||modelId==='arc3d-classic',head=classic&&actor?.getObjectByName('Head');actor?.updateMatrixWorld(true);const faceTarget=head?head.getWorldPosition(new T.Vector3()).y+.110*(container?.scale.y??1):1.64;const distance=(face?(classic?.70:.60):torso?1.50:(classic||modelId==='arc3d-classic'||modelId==='arc3d-ps2'||modelId==='arc3d-vitruvian'?3.82:3.5))/zoom,target=face?faceTarget:torso?1.27:1.03;camera.position.set(Math.sin(look)*distance,target+(face?.015:torso?.055:.08+distance*.10),Math.cos(look)*distance);camera.lookAt(0,target,0);r.render(scene,camera);
 }
 async function select(item){
   clear();const ticket=request;let result;
   if(item.mode==='diagram3d'){
     const d=createDiagramAssetActor(T,item.character);d.pose({});result={object:d.root,clips:[],diagram:d};
      }else if(item.mode==='gym-basic'){
      const g=await import('/style-previews/gym-basic-character.js');result=g.loadGymBasic(item.character);
   }else result=await loadCharacterAsset(item.url);
   if(ticket!==request){disposeTree(result.object);return null;}
   let identityData=null,eyeAlpha=null;
   if(item.identityUrl){try{[identityData,eyeAlpha]=await Promise.all([fetch(item.identityUrl).then(r=>{if(!r.ok)throw Error('Identity geometry unavailable');return r.json();}),new T.TextureLoader().loadAsync('/api/studio/character-assets/vitruvian/eye-alpha/'+(item.quality==='4k'?'4k':'1k'))]);}catch(e){disposeTree(result.object);eyeAlpha?.dispose();throw e;}}
   else if(item.wardrobeFor){eyeAlpha=await new T.TextureLoader().loadAsync('/api/studio/character-assets/vitruvian/eye-alpha/'+(item.quality==='4k'?'4k':'1k')).catch(()=>null);}
   if(ticket!==request){disposeTree(result.object);eyeAlpha?.dispose();return null;}
   if(eyeAlpha){try{applyVitruvianEyeAlpha(T,result.object,eyeAlpha);}catch(e){eyeAlpha.dispose();if(identityData){disposeTree(result.object);throw e;}}}
   if(identityData){try{identityController=createVitruvianVariants(T,result.object,identityData);}catch(e){disposeTree(result.object);throw e;}}
   if(item.bodyPresetUrl&&identityController){try{const data=await fetch(item.bodyPresetUrl).then(r=>{if(!r.ok)throw Error('Body preset geometry unavailable');return r.json()});if(ticket!==request){disposeTree(result.object);return null;}bodyController=createVitruvianBodyPresets(T,result.object,data);}catch(e){identityController?.dispose();identityController=null;disposeTree(result.object);throw e;}}
   actor=result.object;clips=result.clips;diagramActor=result.diagram??null;modelId=item.id??'';if(item.arcHumanoid)actor.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean))if(/^(Porcelain white|Ink)$/i.test(m.name)){m.toneMapped=false;m.needsUpdate=true;}});qualityMode=item.quality==='4k'?'4k':'optimized';denseHairUrl=item.denseHairUrl??null;cardHairOptions=item.cardHairs??[];wardrobeOptions=item.outfits??[];r.setSize(qualityMode==='4k'||item.arcHumanoid?1536:640,qualityMode==='4k'||item.arcHumanoid?1344:560,false);const seen=new Set();if(modelId.startsWith('vitruvian-'))actor.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){if(!seen.has(m)&&/^Vitruvian skin/i.test(m.name)&&m.normalScale){seen.add(m);skinNormals.push([m,m.normalScale.clone()]);}}});
   if(modelId.startsWith('quaternius-')){
          bodyBones=new Map();actor.traverse(o=>{
       if(o.isBone)bodyBones.set(o.name,o);
       const materials=(Array.isArray(o.material)?o.material:[o.material]).filter(Boolean);
       for(const m of materials)if(/^MI_Superhero_(Male|Female)$/i.test(m.name)){bodyMaterial=m;bodyTexture=m.map;}
       if(/^eyebrows$/i.test(o.name)&&o.geometry){
         // Native source uses constant COLOR_1 as its authored hair tint. Standard glTF PBR
         // only applies COLOR_0 (white). Restore the source tint on brow/hair materials.
         const a=o.geometry.getAttribute('color_1')??o.geometry.getAttribute('_color_1');
         if(a?.count&&a.itemSize>=3){
           hairTone=new T.Color().setRGB(a.getX(0),a.getY(0),a.getZ(0));
           for(const m of materials){m.color.copy(hairTone);browMaterials.push(m);}
         }
       }
     });
   }
   if(modelId.startsWith('vitruvian-')){actor.traverse(o=>{if(/nativeslickedbackhair|nativebobhair/i.test(o.name.replace(/[^a-z]/gi,'')))nativeHair.push(o);});}
   actor.updateMatrixWorld(true);
   const b=new T.Box3().setFromObject(actor),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
   if(!Number.isFinite(size.y)||size.y<.00001){disposeTree(actor);actor=null;throw Error('No usable character geometry.');}
   container=new T.Group();const unit=1.8/size.y;
   container.add(actor);container.scale.setScalar(unit);container.position.set(-center.x*unit,-b.min.y*unit,-center.z*unit);scene.add(container);
   if(item.arcHumanoid){arcAccessories=[];actor.traverse(o=>{if(o.isMesh&&/^Arc[_ ]sport[_ ]glasses/i.test(o.name))arcAccessories.push(o);});for(const mesh of arcAccessories)mesh.visible=false;}
   if(item.arcHumanoid||modelId.startsWith("qclassic-"))setupArcLook(actor);mixer=new T.AnimationMixer(actor);rig=bindSharedCharacterRig(actor,item.rigSource??item.id?.split('-')[0],{arc:!!item.arcHumanoid});let bones=0,skinned=0;actor.traverse(o=>{if(o.isBone)bones++;if(o.isSkinnedMesh)skinned++});
   expressions=diagramActor?Object.keys(diagramFaces):item.id?.startsWith('vitruvian-')?[...new Set((()=>{const names=[];actor.traverse(o=>{if(o.morphTargetDictionary)names.push(...Object.keys(o.morphTargetDictionary))});return names})())]:[];
   look=0;zoom=1;focusMode='body';setLook(item.look??((item.arcHumanoid||modelId.startsWith('qclassic-'))?'arc-illustrated':qualityMode==='4k'?'cinematic':'studio'));return {bones,skinned,expressions,identities:identityController?.presets??[],bodyPresets:bodyController?.presets??[],arcAccessories:arcAccessories.length?[{id:"blueSport",name:"Blue sport glasses"}]:[],denseHair:!!denseHairUrl,cardHairs:cardHairOptions,outfits:wardrobeOptions,nativeHair:nativeHair.length>0,hairTone:hairTone?'#'+hairTone.getHexString():null,clips:[...clips.map((clip,index)=>({id:String(index),name:clip.name||'Animation '+(index+1),seconds:clip.duration})),...(rig?.clips??[]),...(diagramActor?[{id:'@diagram-gesture',name:'Reach gesture',seconds:2}]:[])]};
 }
 function setClip(id){if(!mixer)return;mixer.stopAllAction();activeClip=id;rig?.reset();if(id!==''&&!id.startsWith('@')){mixer.clipAction(clips[Number(id)]).reset().play();}clock=0;draw();}
 const attachmentBase='/api/studio/character-assets/quaternius/attachment/';
 async function setHair(style,beard=false){
   if(!actor||!bodyBones)return;const own=++hairVersion,actorTicket=request;
   const male=modelId==='quaternius-male',options=male?['','buzzed','simpleParted']:['','buns','buzzedFemale','long'];
   if(!options.includes(style))throw Error('Hairstyle is not fitted to this body.');
   const wanted=[...(style?[style]:[]),...(male&&beard?['beard']:[])];
   const loaded=await Promise.all(wanted.map(async id=>{const source=await loader.loadAsync(attachmentBase+id);return source.scene;}));
   if(own!==hairVersion||actorTicket!==request){for(const h of loaded)disposeTree(h);return;}
   const group=new T.Group();group.name='Quaternius source hair and beard';
   try{
     for(const h of loaded){
       h.updateMatrixWorld(true);
       h.traverse(mesh=>{
         if(!mesh.isSkinnedMesh)return;
         const original=mesh.skeleton,bones=original.bones.map(b=>bodyBones.get(b.name));
         if(bones.some(b=>!b))throw Error('Hair rig does not match this character.');
         mesh.bind(new T.Skeleton(bones,original.boneInverses.map(m=>m.clone())),mesh.bindMatrix.clone());
         mesh.frustumCulled=false;
       });
       group.add(h);if(hairTone)h.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean))if(/^MI_Hair_/i.test(m.name))m.color.copy(hairTone);});
     }
   }catch(e){for(const h of loaded)disposeTree(h);throw e;}
   if(hairGroup){actor.remove(hairGroup);disposeTree(hairGroup);}
   hairGroup=group;actor.add(group);draw();
 }
 function setHairTone(hex){
   if(!bodyBones||!/^#[a-f0-9]{6}$/i.test(hex))return;
   hairTone=new T.Color(hex);for(const m of browMaterials)m.color.copy(hairTone);
   hairGroup?.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean))if(/^MI_Hair_/i.test(m.name))m.color.copy(hairTone);});
   draw();
 }
 async function setSkinTone(tone){
   if(!actor||!bodyMaterial||!bodyTexture)return;
   if(!['original','light'].includes(tone))throw Error('Unknown official tone.');
   const own=++skinVersion,actorTicket=request;
   if(tone==='original'){bodyMaterial.map=bodyTexture;bodyMaterial.needsUpdate=true;wardrobeAttachment?.setSkinMap?.(bodyTexture);skinAlt?.dispose();skinAlt=null;draw();return;}
   const tex=await new T.TextureLoader().loadAsync(attachmentBase+(modelId==='quaternius-male'?'maleLight':'femaleLight'));
   if(own!==skinVersion||actorTicket!==request){tex.dispose();return;}
   tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;bodyMaterial.map=tex;bodyMaterial.needsUpdate=true;skinAlt?.dispose();skinAlt=tex;wardrobeAttachment?.setSkinMap?.(tex);draw();
 }
 function setExpression(name){if(!actor)return;if(diagramActor){diagramExpression=diagramFaces[name]?name:'calm';draw();return;}actor.traverse(o=>{if(o.morphTargetDictionary&&o.morphTargetInfluences)for(const key of expressions){const index=o.morphTargetDictionary[key];if(index!==undefined)o.morphTargetInfluences[index]=key===name?1:0;}});draw();}
  async function setWardrobe(id){
   const ticket=++wardrobeVersion,own=request;
   if(id==='original'){releaseWardrobe();draw();return;}
   const spec=wardrobeOptions.find(o=>o.id===id);if(!spec||!actor)throw Error('Fitted outfit is unavailable.');
   const loaded=await Promise.all([spec.url,...(spec.partUrls??[])].map(url=>loader.loadAsync(url)));const group=new T.Group();for(const item of loaded)group.add(item.scene);const gltf={scene:group};if(ticket!==wardrobeVersion||own!==request){disposeTree(gltf.scene);return;}
   let coverage=null,colorMap=null;if(spec.applyMask&&spec.coverageUrl)coverage=await fetch(spec.coverageUrl).then(z=>{if(!z.ok)throw Error('Wardrobe coverage unavailable');return z.json()});if(spec.colorUrl){colorMap=await new T.TextureLoader().loadAsync(spec.colorUrl);colorMap.colorSpace=T.SRGBColorSpace;colorMap.flipY=false;}
   if(ticket!==wardrobeVersion||own!==request){disposeTree(gltf.scene);colorMap?.dispose();return;}
   releaseWardrobe();try{const donor=spec.storyVariant==='pajamas'?createPajamaDonor(loaded[1],loaded[0]):gltf.scene;wardrobeAttachment=spec.family==='classic-modern'?attachClassicModernWardrobe(T,actor,donor,{...spec,look:lighting}):spec.family==='quaternius-streetwear'?attachQuaterniusStreetwear(T,actor,gltf.scene,spec):spec.family==='quaternius-fantasy'?attachQuaterniusFantasyWardrobe(T,actor,gltf.scene,{...spec,colorMap}):attachVitruvianWardrobe(T,actor,gltf.scene,coverage,{...spec,bodyBuild});if(spec.storyVariant)stylePajamas(wardrobeAttachment,spec.storyVariant==='bathrobe');wardrobeDonor=gltf.scene;wardrobeColorMap=colorMap;}catch(e){disposeTree(gltf.scene);colorMap?.dispose();throw e;};setLook(lighting);
 }
 const viewportObserver=new ResizeObserver(()=>{if(actor&&!canvas.hidden)draw()});viewportObserver.observe(canvas.parentElement); return {select,draw,setLook,setWardrobe,setArcAccessory(id){arcAccessory=id;for(const mesh of arcAccessories)mesh.visible=id==="blueSport";draw();},setIdentity(id){identityController?.apply(id);bodyController?.apply(bodyBuild,{afterIdentityReset:true});draw();},setBodyBuild(id){if(!bodyController)return;identityController?.apply(identityController.selected??"default");bodyBuild=bodyController.apply(id,{afterIdentityReset:true});wardrobeAttachment?.setBodyBuild?.(bodyBuild);draw();},setClip,setExpression,setHair,setSkinTone,setHairTone,setNativeHair(visible){++denseHairVersion;cardHair?.dispose();cardHair=null;denseHair?.dispose();denseHair=null;for(const o of nativeHair)o.visible=!!visible;draw();},
 async setHairVariant(style){
   const ticket=++denseHairVersion,own=request;
   const release=()=>{cardHair?.dispose();cardHair=null;denseHair?.dispose();denseHair=null;};
   const option=cardHairOptions.find(h=>h.id===style);
   if(option){
     const gltf=await loader.loadAsync(option.url);
     if(ticket!==denseHairVersion||own!==request){disposeVitruvianHairScene(gltf.scene);return;}
     release();for(const o of nativeHair)o.visible=true;
     try{cardHair=attachVitruvianCardHair(T,actor,gltf.scene,style);}catch(e){disposeVitruvianHairScene(gltf.scene);throw e;}
     draw();return;
   }
   if(style!=='dense-bob'){release();for(const o of nativeHair)o.visible=style==='1';draw();return;}
   if(!denseHairUrl||!actor)throw Error('Dense source hair unavailable for this body.');
   const data=await fetch(denseHairUrl).then(r=>{if(!r.ok)throw Error('Hair geometry unavailable');return r.json()});
   if(ticket!==denseHairVersion||own!==request)return;release();for(const o of nativeHair)o.visible=true;
   denseHair=attachVitruvianDenseHair(T,actor,data);draw();
 },clear,dispose(){viewportObserver.disconnect();clear();floor.geometry.dispose();floor.material.dispose();r.dispose();}};
}
