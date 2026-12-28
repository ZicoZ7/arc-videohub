// Native source CC0 Vitruvian full-body soft-tissue presets, exact source topology.
// Compose with character face identity: identity.apply(faceId) FIRST, then body.apply(bodyId,{afterIdentityReset:true}).
// Never load duplicate body GLBs. Original skin/rig/face shape targets and hair are preserved.
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const floats=s=>new Float32Array(bytes(s));
const u16=s=>new Uint16Array(bytes(s));
function find(actor,d){
 const found=[];actor.traverse(o=>{if(o.isSkinnedMesh&&o.material?.name===d.material&&o.geometry?.attributes?.position?.count===d.count)found.push(o)});
 if(found.length!==1)throw Error(`Unexpected Vitruvian primitive ${d.material} (${d.count}): ${found.length}`);
 const mesh=found[0];if(mesh.skeleton.bones.length!==52||mesh.geometry.attributes.normal?.count!==d.count)throw Error('Body preset rig/topology mismatch');
 return mesh;
}
function decode(d){
 const indices=u16(d.indices),positions=floats(d.positionDeltas),normals=floats(d.normalDeltas);
 if(indices.length!==d.changedVertices||positions.length!==indices.length*3||normals.length!==positions.length)throw Error('Invalid native body delta arrays');
 for(const i of indices)if(i>=d.count)throw Error('Body source vertex out of bounds');
 return {indices,positions,normals};
}
function capture(mesh){return {positions:mesh.geometry.attributes.position.array.slice(),normals:mesh.geometry.attributes.normal.array.slice()}}
function reset(mesh,snapshot){
 mesh.geometry.attributes.position.array.set(snapshot.positions);
 mesh.geometry.attributes.normal.array.set(snapshot.normals);
}
function update(mesh){
 const g=mesh.geometry;g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();g.computeBoundingBox();
}
function add(mesh,entry){
 const pos=mesh.geometry.attributes.position.array,nor=mesh.geometry.attributes.normal.array,d=decode(entry);
 for(let i=0;i<d.indices.length;i++){
  const index=d.indices[i]*3,source=i*3;
  for(let q=0;q<3;q++){pos[index+q]+=d.positions[source+q];nor[index+q]+=d.normals[source+q];}
  const length=Math.hypot(nor[index],nor[index+1],nor[index+2]);if(length>1e-8)for(let q=0;q<3;q++)nor[index+q]/=length;
 }
}
export function createVitruvianBodyPresets(T,actor,data){
 if(data?.schemaVersion!==1||!['male','female'].includes(data.sex)||data.primitives?.length!==9)throw Error('Invalid Vitruvian full-body preset catalog');
 const presets=data.presets.map(({id,name,description,metrics})=>({id,name,description,metrics}));const ids=presets.map(p=>p.id);
 if(ids.join(',')!=='athletic,lean,average,fuller')throw Error('Unexpected body preset IDs');
 const body=new Map(),clothes=new Map();for(const d of data.primitives){const m=find(actor,d);body.set(d.material,{mesh:m,before:capture(m)});}
 for(const p of data.presets)for(const d of p.garments||[])if(!clothes.has(d.material)){
  const m=find(actor,d);clothes.set(d.material,{mesh:m,original:capture(m)});
 }
 let selected='athletic',hasApplied=false;
 function apply(id,{afterIdentityReset=false}={}){
  const p=data.presets.find(x=>x.id===id);if(!p)throw Error('Unknown body preset');
  // afterIdentityReset=true only if caller just ran face identity apply() which
  // resets all body geometry to source + selected identity. Capture that state.
  for(const x of body.values()){
   if(afterIdentityReset||!hasApplied)x.before=capture(x.mesh);else reset(x.mesh,x.before);
  }
  for(const x of clothes.values())reset(x.mesh,x.original);
  for(const d of p.primitives){const x=body.get(d.material);if(!x)throw Error('Missing native body primitive');add(x.mesh,d);}
  for(const d of p.garments){const x=clothes.get(d.material);if(!x)throw Error('Missing source clothing primitive');add(x.mesh,d);}
  for(const x of body.values())update(x.mesh);for(const x of clothes.values())update(x.mesh);
  hasApplied=true;selected=id;return selected;
 }
 function restore(options){return apply('athletic',options);}
 function dispose(){
  if(hasApplied)for(const x of body.values()){reset(x.mesh,x.before);update(x.mesh);}
  for(const x of clothes.values()){reset(x.mesh,x.original);update(x.mesh);}
  hasApplied=false;selected='athletic';
 }
 // No geometry changes during initialization; root owns the actor and dispose order.
 return {ids,presets,apply,restore,dispose,get selected(){return selected;}};
}
