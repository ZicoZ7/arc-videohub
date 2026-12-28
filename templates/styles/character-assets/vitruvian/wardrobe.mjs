// Optional genuine garment meshes: all joints must map to the source skeleton.
export function attachVitruvianWardrobe(T,actor,donor,coverage,options={}) {
 const body=[],old=[];let reference=null;const clean=s=>String(s??'').replace(/[^a-zA-Z0-9]/g,'').toLowerCase();const oldNames=new Set((options.replace??['Athletic shorts']).map(clean));
 actor.traverse(o=>{if(o.isSkinnedMesh&&/^Vitruvian skin /.test(o.material?.name??'')){body.push(o);if(o.material.name==='Vitruvian skin 1001')reference=o;}if(o.isSkinnedMesh&&(oldNames.has(clean(o.name))||oldNames.has(clean(o.material?.name))))old.push(o)});
 if(!reference||reference.skeleton.bones.length!==52)throw Error('Expected original Vitruvian skeleton.');
 const remap=new Map(reference.skeleton.bones.map((b,i)=>[b.name.replace(/[^a-zA-Z0-9]/g,''),i]));
 const meshes=[];donor.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});if(!meshes.length)throw Error('Missing fitted garment geometry.');
 const oldVisibility=old.map(o=>o.visible), masks=[],created=[];const dispose=()=>{for(const {mesh,index} of masks)mesh.geometry.setIndex(index);old.forEach((o,i)=>o.visible=oldVisibility[i]);for(const a of created){a.removeFromParent();a.geometry.dispose();}created.length=0;};
 try{
  if(options.applyMask&&coverage?.primitives){for(const b of body){const spec=coverage.primitives[b.material.name];if(!spec)continue;const idx=b.geometry.index;if(!idx||idx.count!==spec.triangleCount*3)throw Error('Body coverage topology mismatch.');const masked=new Set(spec.maskedTriangles), arr=[];for(let i=0;i<spec.triangleCount;i++){if(!masked.has(i))arr.push(idx.getX(i*3),idx.getX(i*3+1),idx.getX(i*3+2));}masks.push({mesh:b,index:idx});b.geometry.setIndex(new T.BufferAttribute(new idx.array.constructor(arr),1));}}
  for(const m of meshes){const g=m.geometry.clone(), idx=g.attributes.skinIndex;if(!idx||!g.attributes.skinWeight)throw Error('Garment has no skin weights.');const mapping=m.skeleton.bones.map(b=>remap.get(b.name.replace(/[^a-zA-Z0-9]/g,'')));if(mapping.some(i=>i===undefined))throw Error('Garment skeleton mismatch.');const list=idx.array;for(let i=0;i<list.length;i++)list[i]=mapping[list[i]];idx.needsUpdate=true;const garment=new T.SkinnedMesh(g,m.material);if(m.morphTargetDictionary&&m.morphTargetInfluences){garment.morphTargetDictionary={...m.morphTargetDictionary};garment.morphTargetInfluences=[...m.morphTargetInfluences];}garment.name='Attached '+m.name;garment.position.copy(reference.position);garment.quaternion.copy(reference.quaternion);garment.scale.copy(reference.scale);reference.parent.add(garment);garment.updateMatrixWorld(true);garment.bind(reference.skeleton,reference.bindMatrix);garment.frustumCulled=false;created.push(garment);}
  if(!old.length)throw Error('Original outfit was not located.');old.forEach(o=>o.visible=false);
 }catch(e){dispose();throw e;}
 const setBodyBuild=id=>{if(!['athletic','lean','average','fuller'].includes(id))return;for(const garment of created){const dict=garment.morphTargetDictionary,weights=garment.morphTargetInfluences;if(!dict||!weights)continue;for(const key of ['lean','average','fuller'])if(dict[key]!==undefined)weights[dict[key]]=key===id?1:0;}};
 setBodyBuild(options.bodyBuild??'athletic');
 return {meshes:created,dispose,setBodyBuild};
}
