// Native Quaternius Fantasy Legacy garments (CC0), official rig-bound parts.
// Creator's own instructions require keeping only the base head under clothing.
// Reversible body index mask; the original actor, facial features and hair remain.
export function attachQuaterniusFantasyWardrobe(T,actor,donor,spec={}){
 const clean=s=>String(s??'').replace(/[^a-z0-9]/ig,'').toLowerCase();
 let ref=null;actor.traverse(o=>{if(o.isSkinnedMesh&&/^MI_Superhero_(Male|Female)$/i.test(o.material?.name??''))ref=o;});
 if(!ref||ref.skeleton.bones.length!==65)throw Error('Expected the original 65-bone Quaternius Superhero actor');
 const meshList=[],created=[],materials=[],baseIndex=ref.geometry.index;
 donor.traverse(o=>{if(o.isSkinnedMesh&&!/headhood/i.test(clean(o.name)))meshList.push(o)});
 if(!meshList.length||!baseIndex)throw Error('Native outfit body parts unavailable');
 const baseBones=new Map(ref.skeleton.bones.map(b=>[clean(b.name),b]));const female=/female/i.test(ref.material.name);
 const collar=female?(spec.id?.includes('ranger')?1.474:1.461):(spec.id?.includes('ranger')?1.513:1.510);
 const pos=ref.geometry.attributes.position;const arr=[];
 // Restrict cutoff to head/neck cross-section; all torso and duplicated hands/legs remain masked.
 for(let i=0;i<baseIndex.count;i+=3){const tri=[baseIndex.getX(i),baseIndex.getX(i+1),baseIndex.getX(i+2)];if(tri.every(j=>{const y=pos.getY(j),z=pos.getZ(j),x=Math.abs(pos.getX(j));if(female)return y>=collar&&x<.132;const back=Math.max(0,Math.min(1,(-z-.015)/.055));const trim=spec.id?.includes('ranger')?.058:.044;return y>=collar+back*trim&&x<(y<1.571?.093:.132);} ))arr.push(...tri);}
 if(!arr.length)throw Error('Head mask did not retain the source identity');
 const dispose=()=>{ref.geometry.setIndex(baseIndex);for(const m of created){m.removeFromParent();m.geometry.dispose();m.material.dispose();}created.length=0;};
 try{
  for(const o of meshList){
   const bones=o.skeleton.bones.map(b=>baseBones.get(clean(b.name)));if(bones.some(b=>!b))throw Error('Mismatching official clothing rig '+o.name);
   const geom=o.geometry.clone(),mat=o.material.clone();const a=new T.SkinnedMesh(geom,mat);a.name='Native fantasy '+o.name;a.frustumCulled=false;
   a.position.copy(ref.position);a.quaternion.copy(ref.quaternion);a.scale.copy(ref.scale);ref.parent.add(a);a.updateMatrixWorld(true);
   // Original donor inverse binds are intentional: they map the source regular garment rest
   // into the current Superhero armature and preserve native skinning, including male proportions.
   a.bind(new T.Skeleton(bones,o.skeleton.boneInverses.map(m=>m.clone())),ref.bindMatrix.clone());
   if(/^MI_Regular_/i.test(mat.name)){mat.map=ref.material.map;mat.needsUpdate=true;materials.push(mat);}
   if(spec.colorMap&&/^MI_(Peasant|Ranger)$/i.test(mat.name)){mat.map=spec.colorMap;mat.needsUpdate=true;}
   created.push(a);
  }
  ref.geometry.setIndex(new T.BufferAttribute(new baseIndex.array.constructor(arr),1));
 }catch(e){dispose();throw e;}
 return {meshes:created,skinMaterials:materials,retainedHeadTriangles:arr.length/3,sourceBodyTriangles:baseIndex.count/3,setSkinMap(map){for(const m of materials){m.map=map;m.needsUpdate=true;}},dispose};
}

