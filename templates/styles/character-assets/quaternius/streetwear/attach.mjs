// Reversible wardrobe on the existing male Superhero, source skeleton unchanged.
export function attachQuaterniusStreetwear(T,actor,donor,spec={}) {
 let ref;actor.traverse(o=>{if(o.isSkinnedMesh&&/^MI_Superhero_Male$/i.test(o.material?.name??''))ref=o;});
 if(!ref||ref.skeleton.bones.length!==65)throw Error('Expected existing male Quaternius Superhero');
 const id=String(spec.id??''),gym=id.includes('gym'),base=ref.geometry.index,arr=[],p=ref.geometry.attributes.position,created=[];
 const clean=s=>String(s??'').replace(/[^a-z0-9]/ig,'').toLowerCase(),map=new Map(ref.skeleton.bones.map(b=>[clean(b.name),b]));
 const keep=j=>{const x=Math.abs(p.getX(j)),y=p.getY(j),z=p.getZ(j);
  if(!gym){const head=y>=1.568&&x<(y<1.59?.097:.132);return head||x>=.700;}
  // tank and shorts cover torso and hips only; preserve real arms/legs/head.
  const limit=.188-.021*Math.exp(-Math.pow((y-1.405)/.075,2)),collar=1.437+.119*(1-Math.sqrt(Math.max(0,1-Math.pow(Math.min(1,x/.10),2))))+(z<-.03?.028:0);const tank=y>=1.026&&y<=1.559&&x<limit-.006&&y<collar-.006;
  const shorts=y>=.637&&y<=1.04&&x<.24;
  return !tank&&!shorts&&y>.251;
 };
 for(let i=0;i<base.count;i+=3){const a=base.getX(i),b=base.getX(i+1),c=base.getX(i+2);if(gym?(keep(a)||keep(b)||keep(c)):((keep(a)&&keep(b)&&keep(c))||[a,b,c].some(i=>Math.abs(p.getX(i))>=.701)))arr.push(a,b,c);}
 try {donor.traverse(o=>{if(!o.isSkinnedMesh)return;const bones=o.skeleton.bones.map(b=>map.get(clean(b.name)));if(bones.some(b=>!b))throw Error('Native garment skeleton mismatch');const geo=o.geometry.clone(),mat=o.material.clone(),a=new T.SkinnedMesh(geo,mat);a.name='Streetwear '+o.name;ref.parent.add(a);a.position.copy(ref.position);a.quaternion.copy(ref.quaternion);a.scale.copy(ref.scale);a.updateMatrixWorld(true);a.bind(new T.Skeleton(bones,o.skeleton.boneInverses.map(v=>v.clone())),ref.bindMatrix.clone());a.frustumCulled=false;created.push(a);});if(!created.length)throw Error('No native garment mesh');ref.geometry.setIndex(new T.BufferAttribute(new base.array.constructor(arr),1));}catch(e){for(const o of created){o.removeFromParent();o.geometry.dispose();o.material.dispose();}throw e;}
 return {meshes:created,retainedTriangles:arr.length/3,sourceBodyTriangles:base.count/3,setSkinMap(){},dispose(){ref.geometry.setIndex(base);for(const o of created){o.removeFromParent();o.geometry.dispose();o.material.dispose();}created.length=0;}};
}






