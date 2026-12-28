// Pocketed hands for the approved Classic Arc rig and fitted pocketed jacket.
// The cuffs/wrists are solved at actual lower jacket-pocket openings. The exposed skin
// submeshes split by side so the concealed hand is occluded by the pocket,
// never left resting outside the clothing. Only opt in for a story beat.
export function createClassicArcPocketPerformance(T,actor,skin){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
 const pos=b=>b.getWorldPosition(V());
 const ids=skin.geometry.index?.array??Uint32Array.from({length:skin.geometry.attributes.position.count},(_,i)=>i),p=skin.geometry.attributes.position;
 const by={L:[],R:[]};
 for(let i=0;i<ids.length;i+=3){
   const a=ids[i],b=ids[i+1],c=ids[i+2],x=(p.getX(a)+p.getX(b)+p.getX(c))/3;
   by[x>=0?'L':'R'].push(a,b,c);
 }
 if(!by.L.length||!by.R.length)throw Error('Expected left/right Classic exposed hand geometry');
 const meshes={};for(const side of ['L','R']){
   const o=skin.clone();o.geometry=skin.geometry.clone();o.geometry.setIndex(by[side]);o.geometry.clearGroups();o.name='Arc pocket '+side+' exposed hand';o.visible=false;o.castShadow=true;o.receiveShadow=true;skin.parent.add(o);meshes[side]=o;
 }skin.visible=false;
 const state={};
 function align(b,child,target){
  actor.root.updateMatrixWorld(true);const dir=pos(child).sub(pos(b)).normalize(),wanted=target.clone().sub(pos(b)).normalize(),rot=Q().setFromUnitVectors(dir,wanted);
  b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(rot).multiply(b.getWorldQuaternion(Q())));actor.root.updateMatrixWorld(true);
 }
 function solvePocket(side){
  const bones=actor.bones,u=bones['UpperArm'+side],l=bones['LowerArm'+side],w=bones['Wrist'+side],tip=bones['Middle3'+side];
  actor.root.updateMatrixWorld(true);const hip=actor.root.worldToLocal(pos(bones.Hips)),sign=side==='L'?1:-1;
  // Blue-camo jacket has diagonal lower-front pockets: mouth at y≈1.08, z≈.17.
  // Hip-relative anchor follows walks and small breathing moves.
  const wantedLocal=hip.clone().add(V(sign*.106,.225,.107)),target=actor.root.localToWorld(wantedLocal.clone());
  const A=pos(u),B0=pos(l),C0=pos(w),a=A.distanceTo(B0),b=B0.distanceTo(C0),delta=target.clone().sub(A),d=delta.length(),n=delta.clone().normalize();
  const r=Math.min(a+b-.003,Math.max(Math.abs(a-b)+.003,d)),x=(a*a-b*b+r*r)/(2*r),h=Math.sqrt(Math.max(0,a*a-x*x)),actual=A.clone().addScaledVector(n,r);
  let pole=V(sign*.82,-.08,-.55).applyQuaternion(actor.root.quaternion);pole.addScaledVector(n,-pole.dot(n)).normalize();
  const elbow=A.clone().addScaledVector(n,x).addScaledVector(pole,h);align(u,l,elbow);align(l,w,actual);
  // Sink palm/fingers down and slightly inward, not dangling alongside the hip.
  if(tip){const aim=pos(w).add(V(-sign*.21,-.87,-.45).applyQuaternion(actor.root.quaternion).multiplyScalar(.19));align(w,tip,aim);}
  return {target:wantedLocal.toArray(),error:pos(w).distanceTo(target),wrist:actor.root.worldToLocal(pos(w)).toArray()};
 }
 function apply(side,amount,reveal){
  amount=Math.max(0,Math.min(1,amount));const keys=['UpperArm','LowerArm','Wrist'].map(n=>actor.bones[n+side]);const starting=keys.map(b=>b.quaternion.clone());
  const fit=solvePocket(side),pocket=keys.map(b=>b.quaternion.clone());
  if(amount>0){
    keys.forEach((b,i)=>b.quaternion.copy(starting[i]));actor.root.updateMatrixWorld(true);reveal?.();
    const out=keys.map(b=>b.quaternion.clone());keys.forEach((b,i)=>b.quaternion.copy(pocket[i]).slerp(out[i],amount));actor.root.updateMatrixWorld(true);
  }
  // The mesh is deliberately not drawn while fully inside the pocket.
  // During withdrawal/insertion the sleeve remains in its physical position.
  meshes[side].visible=amount>.24;state[side]={amount,concealed:!meshes[side].visible,target:fit.target,fitError:fit.error,wrist:actor.root.worldToLocal(pos(keys[2])).toArray()};
 }
 return {apply,state:()=>JSON.parse(JSON.stringify(state)),meshes};
}
