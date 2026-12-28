// Separate modern wardrobe for the original 62-joint Quaternius Classic male rig.
// Source body/legs/feet are optional modular replacements, not a new actor.
export function attachClassicModernWardrobe(T,actor,donor,options={}){
  const original=[],head=[];let reference=null;const arc=options.arc===true;const canonical=n=>arc?n.replace(/\.([LR])$/,'$1'):n;
  actor.traverse(o=>{
    if(!o.isSkinnedMesh){if(arc&&o.isMesh&&o.name==='Arc_modeled_hexagonal_head')head.push(o);return;}
    if(o.skeleton?.bones?.length!==62)return;
    if(/(?:^|_)head(?:_|$)/i.test(o.name)||/(?:^|_)head(?:_|$)/i.test(o.parent?.name??'')){head.push(o);return;}
    original.push(o);if(!reference)reference=o;
  });
  if(!reference||!head.length||original.length<2)throw Error('Original Classic male modular actor expected.');
  const boneMap=new Map(reference.skeleton.bones.map((bone,i)=>[canonical(bone.name),i]));
  const meshes=[];donor.traverse(o=>{if(o.isSkinnedMesh&&/^Classic_modern_/.test(o.name))meshes.push(o)});
  if(meshes.length<4)throw Error('Missing modular garment geometry.');
  const created=[],oldVisibility=original.map(o=>o.visible),materialPairs=[];
  const grad=new T.DataTexture(new Uint8Array([96,145,178,216,255]),5,1,T.RedFormat);
  grad.magFilter=T.NearestFilter;grad.minFilter=T.NearestFilter;grad.generateMipmaps=false;grad.needsUpdate=true;
  const setLook=(mode='arc-illustrated')=>{const illustrated=mode!=='arc-natural';for(const p of materialPairs)p.mesh.material=illustrated?p.ink:p.natural;};
  const dispose=()=>{for(const mesh of created){mesh.removeFromParent();mesh.geometry.dispose();}for(const p of materialPairs){p.ink.dispose();if(p.owned)p.natural.dispose();}grad.dispose();original.forEach((mesh,i)=>mesh.visible=oldVisibility[i]);created.length=0;materialPairs.length=0;};
  try{
    for(const m of meshes){
      if(m.skeleton.bones.length!==62)throw Error('Classic garment rig mismatch.');
      const mapping=m.skeleton.bones.map(b=>boneMap.get(canonical(b.name)));
      if(mapping.some(i=>i===undefined))throw Error('Classic garment bone names mismatch.');
      for(let k=0;k<m.skeleton.bones.length;k++){const a=m.skeleton.boneInverses[k].elements,b=reference.skeleton.boneInverses[mapping[k]].elements;if(a.some((x,j)=>Math.abs(x-b[j])>1e-5))throw Error('Classic inverse bind mismatch.');}
      const g=m.geometry.clone(),indices=g.attributes.skinIndex;
      for(let i=0;i<indices.array.length;i++)indices.array[i]=mapping[indices.array[i]];indices.needsUpdate=true;
      const white=arc&&/native exposed skin/i.test(m.material.name);const source=white?m.material.clone():m.material;if(white){source.color.set('#f5f5f5');source.vertexColors=false;source.toneMapped=false;}
      const props={color:source.color.clone(),map:source.map??null,vertexColors:source.vertexColors,side:source.side,alphaTest:source.alphaTest,transparent:source.transparent,depthWrite:source.depthWrite,toneMapped:false};const ink=/print/i.test(source.name)?new T.MeshBasicMaterial(props):new T.MeshToonMaterial({...props,gradientMap:grad});
      ink.name='Classic modern illustrated '+source.name;
      const mesh=new T.SkinnedMesh(g,source);mesh.name='Attached '+m.name;mesh.position.copy(reference.position);mesh.quaternion.copy(reference.quaternion);mesh.scale.copy(reference.scale);
      reference.parent.add(mesh);mesh.updateMatrixWorld(true);mesh.bind(reference.skeleton,reference.bindMatrix.clone());mesh.frustumCulled=false;
      created.push(mesh);materialPairs.push({mesh,natural:source,ink,owned:white});
    }
    original.forEach(o=>o.visible=false);setLook(options.look??'arc-illustrated');
  }catch(e){dispose();throw e;}
  return {meshes:created,dispose,setLook,head,hiddenOriginal:original,materialPairs};
}
