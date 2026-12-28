// Optional source-guide hair module; independent from character identity morph controller.
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
export function attachVitruvianDenseHair(T,actor,data){
 let source=null;const originals=[];
 actor.traverse(o=>{if(o.isSkinnedMesh&&o.material?.name==='Vitruvian skin 1001'&&o.geometry?.attributes?.position?.count===5924)source=o;if(o.isSkinnedMesh&&/^Native.*hair$/i.test(o.name.replace(/_/g,' ')))originals.push(o)});
 if(!source||source.skeleton.bones.length!==52||!data||!['male','female'].includes(data.sex))throw new Error('Unexpected Vitruvian source topology for hair');
 const head=source.skeleton.bones.findIndex(x=>x.name.replace(/[^a-z]/gi,'').toLowerCase()==='mixamorighead');
 if(head<0)throw new Error('Missing source head joint');
 const before=originals.map(o=>o.visible);let disposed=false;
 const mat=new T.MeshStandardMaterial({name:'Native dense source guide hair',color:0x2c1e17,roughness:.78,metalness:0});
 const all=[];
 function meshPart(d,name){
  const pos=new Float32Array(bytes(d.positions)),idx=new Uint32Array(bytes(d.indices));
  if(pos.length!==d.vertexCount*3||idx.length!==d.triangleCount*3||d.vertexCount>400000)throw new Error('Invalid dense source hair geometry');
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();
  const joints=new Uint16Array(d.vertexCount*4),weights=new Float32Array(d.vertexCount*4);
  for(let i=0;i<d.vertexCount;i++){joints[i*4]=head;weights[i*4]=1;}
  g.setAttribute('skinIndex',new T.BufferAttribute(joints,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
  const mesh=new T.SkinnedMesh(g,mat);mesh.name=name;mesh.position.copy(source.position);mesh.quaternion.copy(source.quaternion);mesh.scale.copy(source.scale);source.parent.add(mesh);mesh.updateMatrixWorld(true);mesh.bind(source.skeleton,source.bindMatrix);mesh.frustumCulled=false;all.push(mesh);return mesh;
 }
 try{if(data.scalpCap)meshPart(data.scalpCap,'Dense hair source root cap');meshPart(data,'Dense source '+data.name+' groom');for(const o of originals)o.visible=false;}catch(e){for(const m of all){m.removeFromParent();m.geometry.dispose()}mat.dispose();throw e;}
 return {meshes:all,setVisible(visible){for(const o of all)o.visible=!!visible;},setColor(color){mat.color.set(color)},dispose(){if(disposed)return;disposed=true;for(const o of all){o.removeFromParent();o.geometry.dispose();}mat.dispose();originals.forEach((o,i)=>o.visible=before[i]);}};
}
