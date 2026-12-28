// Official MakeHuman CC0 alpha texture hair cards, fitted offline to native Vitruvian.
// Ownership: pass a fresh GLTFLoader scene (not cached/shared). This consumes its one mesh.
// The original Vitruvian actor/base GLB, skin, expression geometry and rig stay unchanged.
const allowed=new Set(['male-short01','male-short02','female-ponytail01','female-bob02']);
export function disposeVitruvianHairScene(scene){
 if(!scene)return;
 const geometries=new Set(),materials=new Set(),textures=new Set();
 scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});
 for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();
}
export function attachVitruvianCardHair(T,actor,loadedGltfScene,id){
 if(!allowed.has(id)||!loadedGltfScene)throw new Error('Unknown verified Vitruvian hair-card asset');
 let target=null;const original=[];
 actor.traverse(o=>{
  if(o.isSkinnedMesh&&o.material?.name==='Vitruvian skin 1001'&&o.geometry?.attributes?.position?.count===5924)target=o;
  if(o.isSkinnedMesh&&/^Native.*hair$/i.test(o.name.replace(/_/g,' '))&&!/eyebrow/i.test(o.name))original.push(o);
 });
 if(!target||target.skeleton.bones.length!==52)throw Error('Source Vitruvian rig mismatch');
 const head=target.skeleton.bones.findIndex(b=>b.name.replace(/[^a-z]/gi,'').toLowerCase()==='mixamorighead');
 if(head<0)throw Error('Source Vitruvian head joint not found');
 const candidates=[];loadedGltfScene.traverse(o=>{if(o.isMesh)candidates.push(o)});
 if(candidates.length!==1)throw Error('Verified hair GLB must contain exactly one mesh');
 const hair=candidates[0];if(Array.isArray(hair.material)||!hair.material?.map||!hair.geometry.attributes?.uv||!hair.geometry.attributes?.position||!hair.material.name.startsWith('CC0 MakeHuman '))throw Error('Hair file lacks native texture/UV/material');
 const match=id.split('-')[1];if(!hair.material.name.includes(match))throw Error('Hair asset label mismatch');
 const g=hair.geometry,mat=hair.material,count=g.attributes.position.count;
 if(count<500||count>40000)throw Error('Unexpected source hair topology');
 loadedGltfScene.updateMatrixWorld(true);g.applyMatrix4(hair.matrixWorld);
 const joints=new Uint16Array(count*4),weights=new Float32Array(count*4);
 for(let i=0;i<count;i++){joints[i*4]=head;weights[i*4]=1;}
 g.setAttribute('skinIndex',new T.BufferAttribute(joints,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
 mat.transparent=false;mat.alphaTest=.22;mat.alphaToCoverage=true;mat.depthWrite=true;mat.side=T.DoubleSide;mat.roughness=.82;mat.needsUpdate=true;
 hair.removeFromParent();const previous=original.map(o=>o.visible);
 const attachment=new T.SkinnedMesh(g,mat);attachment.name='Vitruvian card hair '+id;attachment.position.copy(target.position);attachment.quaternion.copy(target.quaternion);attachment.scale.copy(target.scale);
 target.parent.add(attachment);attachment.updateMatrixWorld(true);attachment.bind(target.skeleton,target.bindMatrix);attachment.frustumCulled=false;
 original.forEach(o=>o.visible=false);
 let disposed=false;
 return {mesh:attachment,id,setVisible(visible){attachment.visible=!!visible;},setColor(color){mat.color.set(color);},dispose(){
   if(disposed)return;disposed=true;attachment.removeFromParent();const textures=new Set();for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);
   for(const t of textures)t.dispose();mat.dispose();g.dispose();original.forEach((o,i)=>o.visible=previous[i]);
 }};
}
