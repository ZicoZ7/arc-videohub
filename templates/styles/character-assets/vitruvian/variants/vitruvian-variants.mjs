// Source-backed CC0 Vitruvian identity morphs. The source GLBs remain unchanged.
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const floats = s => new Float32Array(bytes(s));
const u16 = s => new Uint16Array(bytes(s));
const u32 = s => new Uint32Array(bytes(s));
function meshByMaterial(actor, name, count) {
 const found=[];
 actor.traverse(o=>{if(o.isSkinnedMesh && o.material?.name===name && o.geometry?.attributes?.position?.count===count)found.push(o)});
 if(found.length!==1)throw new Error(`Expected one verified Vitruvian primitive ${name} (${count}), found ${found.length}`);
 return found[0];
}
/**
 * Runtime use: controller = createVitruvianVariants(THREE, gltf.scene, data);
 * controller.apply('male-angular') (or default); call controller.dispose() before disposing the actor.
 * Data: generated source position/normal deltas; existing expression target arrays and weights are untouched.
 */
export function createVitruvianVariants(T,actor,data){
 if(data?.schemaVersion!==1||!['male','female'].includes(data.sex)||!Array.isArray(data.primitives)||data.primitives.length!==9)throw new Error('Invalid Vitruvian source variant data');
 const base=new Map();
 for(const spec of data.primitives){
  const mesh=meshByMaterial(actor,spec.material,spec.count),g=mesh.geometry;
  if(!g.attributes.normal || g.attributes.normal.count!==spec.count)throw new Error('Invalid Vitruvian normal topology');
  base.set(spec.material,{mesh,positions:g.attributes.position.array.slice(),normals:g.attributes.normal.array.slice()});
 }
 const source=base.get('Vitruvian skin 1001').mesh;
 const head=source.skeleton.bones.findIndex(x=>x.name.replace(/[^A-Za-z]/g,'').toLowerCase()==='mixamorighead');
 if(head<0)throw new Error('Verified 52-bone Vitruvian head rig is not present');
 if(source.skeleton.bones.length!==52)throw new Error('Unexpected source rig joint count');
 const presets=data.presets.map(({id,name})=>({id,name}));const ids=presets.map(p=>p.id);
 let brow=null,selected='default';
 const browMat=new T.MeshStandardMaterial({color:0x271a13,roughness:.88,metalness:0,name:'Native source eyebrow strands'});
 const removeBrow=()=>{if(brow){brow.removeFromParent();brow.geometry.dispose();brow=null;}};
 function makeBrow(preset){
  if(!preset.eyebrows)return;
  const b=preset.eyebrows,pts=floats(b.positions),inds=u32(b.indices);
  if(pts.length!==b.vertexCount*3 || inds.length!==b.triangleCount*3)throw new Error('Invalid native eyebrow geometry');
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pts,3));g.setIndex(new T.BufferAttribute(inds,1));g.computeVertexNormals();
  const joints=new Uint16Array(b.vertexCount*4),weights=new Float32Array(b.vertexCount*4);
  for(let i=0;i<b.vertexCount;i++){joints[i*4]=head;weights[i*4]=1;}
  g.setAttribute('skinIndex',new T.BufferAttribute(joints,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
  brow=new T.SkinnedMesh(g,browMat);brow.name='Native Vitruvian eyebrow groom';brow.position.copy(source.position);brow.quaternion.copy(source.quaternion);brow.scale.copy(source.scale);
  source.parent.add(brow);brow.updateMatrixWorld(true);brow.bind(source.skeleton,source.bindMatrix);brow.frustumCulled=false;
 }
 function resetGeometry(){for(const {mesh,positions,normals} of base.values()){mesh.geometry.attributes.position.array.set(positions);mesh.geometry.attributes.normal.array.set(normals);}}
 function update(){for(const {mesh} of base.values()){const g=mesh.geometry;g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();}}
 function apply(id){
  const p=data.presets.find(x=>x.id===id);if(!p)throw new Error('Unknown Vitruvian variant');
  resetGeometry();
  for(const d of p.primitives){
   const s=base.get(d.material);if(!s||s.mesh.geometry.attributes.position.count!==d.count)throw new Error('Variant vertex topology mismatch');
   const ii=u16(d.indices),v=floats(d.positionDeltas),n=floats(d.normalDeltas);
   if(v.length!==ii.length*3||n.length!==v.length||ii.length!==d.changedVertices)throw new Error('Variant buffer mismatch');
   const a=s.mesh.geometry.attributes.position.array,b=s.mesh.geometry.attributes.normal.array;
   for(let i=0;i<ii.length;i++){if(ii[i]>=d.count)throw new Error('Variant vertex index exceeds source');const k=ii[i]*3;for(let q=0;q<3;q++){a[k+q]+=v[i*3+q];b[k+q]+=n[i*3+q];}}
  }
  removeBrow();makeBrow(p);update();selected=id;return selected;
 }
 function restore(){return apply('default');}
 function dispose(){removeBrow();browMat.dispose();resetGeometry();update();}
 restore();return {ids,presets,apply,restore,dispose,get selected(){return selected;}};
}
/**
 * TextureLoader supplied native source sclera-cornea alpha PNG.
 * Exact source alpha channel is sampled, not an approximated eye mask.
 * The alpha is non-color grayscale and only assigned to verified Sclera.
 */
export function applyVitruvianEyeAlpha(T,actor,texture){
 const mesh=meshByMaterial(actor,'Sclera',1092);
 texture.flipY=false;texture.colorSpace=T.NoColorSpace;texture.wrapS=T.ClampToEdgeWrapping;texture.wrapT=T.ClampToEdgeWrapping;texture.needsUpdate=true;
 mesh.material.alphaMap=texture;mesh.material.transparent=true;mesh.material.depthWrite=false;mesh.material.alphaTest=.002;mesh.material.needsUpdate=true;mesh.renderOrder=2;
 return mesh;
}
