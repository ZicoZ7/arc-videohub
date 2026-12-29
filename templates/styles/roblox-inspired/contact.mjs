import * as T from 'three';
import {OBB} from 'three/addons/math/OBB.js';
import {rigDimensions as D} from './rig.mjs';
// Real model geometry bounds; bevel tolerance is inside the rounded edge, never an external padding.
const tolerance=.017, cache=new WeakMap();
function localBounds(m){let b=cache.get(m.geometry);if(!b){m.geometry.computeBoundingBox();b=m.geometry.boundingBox.clone();cache.set(m.geometry,b)}return b;}
function shape(m,trim=tolerance){const local=localBounds(m);const center=local.getCenter(new T.Vector3()),half=local.getSize(new T.Vector3()).multiplyScalar(.5);
 half.x=Math.max(.003,half.x-trim);half.y=Math.max(.003,half.y-trim);half.z=Math.max(.003,half.z-trim);
 const obb=new OBB(new T.Vector3(),half).applyMatrix4(m.matrixWorld);obb.center.copy(center.applyMatrix4(m.matrixWorld));const bounds=local.clone().applyMatrix4(m.matrixWorld);return {obb,bounds,mesh:m};
}
const intersects=(a,b)=>a.bounds.intersectsBox(b.bounds)&&a.obb.intersectsOBB(b.obb,1e-6);
export function staticContacts(world){world.updateMatrixWorld(true);const out=[];world.traverse(m=>{if(m.userData.noContact||!m.isMesh||m.isInstancedMesh||!m.geometry||m.material?.transparent)return;const b=localBounds(m).clone().applyMatrix4(m.matrixWorld),sz=b.getSize(new T.Vector3());if(b.max.y<.25||b.min.y>3.4||sz.y<.012)return; // floor, decals, light beams and distant foliage are not hand obstacles
 out.push(shape(m,0));});return out;}
function armParts(a){return [a.upper,a.fore,a.palm];}
function direct(arm,pose){arm.shoulder.rotation.set(pose[0],pose[1],pose[2]);arm.elbow.rotation.set(pose[3],0,0);arm.shoulder.updateWorldMatrix(true,true);}
function values(arm){return [arm.shoulder.rotation.x,arm.shoulder.rotation.y,arm.shoulder.rotation.z,arm.elbow.rotation.x];}
function mix(a,b,t){return a.map((x,i)=>x+(b[i]-x)*t);}
function opponents(actor,arm,actors,world,props){
 const center=actor.root.getWorldPosition(new T.Vector3()),near=new T.Box3(center.clone().add(new T.Vector3(-2.2,0,-2.2)),center.clone().add(new T.Vector3(2.2,3.3,2.2)));
 const other=actors.filter(a=>a!==actor).flatMap(a=>[...a.solids,...a.arms.flatMap(armParts)]).map(m=>shape(m));
 const self=actor.solids.map(m=>shape(m)),pair=actor.arms.filter(a=>a!==arm).flatMap(armParts).map(m=>shape(m));
 return {other:[...other,...world.filter(s=>s.bounds.intersectsBox(near)),...props],self,pair};
}
function collides(arm,ctx){const parts=armParts(arm).map(m=>shape(m));return parts.some((p,i)=>ctx.other.some(q=>intersects(p,q))||ctx.pair.some(q=>intersects(p,q))||(i>0&&ctx.self.some(q=>intersects(p,q))));}
export function solveContacts(actors,world,props=[]){
 actors.forEach(a=>a.root.updateMatrixWorld(true));const intended=new Map(actors.flatMap(a=>a.arms.map(arm=>[arm,values(arm)])));let adjusted=0;
 // Deterministic per-frame, independent of playback/seek order. Keep actual motion whenever clear.
 // Alternate both sides; try neutral/contained gesture then binary search the closest safe blend.
 for(let pass=0;pass<2;pass++)for(const actor of actors)for(const arm of actor.arms){
 const ctx=opponents(actor,arm,actors,world,props),goal=intended.get(arm);if(!collides(arm,ctx))continue;
 const sign=arm.sign;const rests=[[0,0,sign*.07,0],[-.15,0,sign*.08,-.18],[-.37,0,sign*.08,-.46],[.14,0,sign*.08,-.2],[-.75,0,sign*.08,-.84],[0,0,sign*.27,0]];
 let best=null,score=Infinity;for(const r of rests){direct(arm,r);if(collides(arm,ctx))continue;let lo=0,hi=1;for(let j=0;j<7;j++){const f=(lo+hi)/2;direct(arm,mix(r,goal,f));if(collides(arm,ctx))hi=f;else lo=f;}const candidate=mix(r,goal,lo);const cost=candidate.reduce((sum,a,j)=>sum+(a-goal[j])**2,0);if(cost<score){best=candidate;score=cost}}
 direct(arm,best??[0,0,sign*.07,0]);if(best)adjusted++;
 }
 let residual=0;const details=[];for(const actor of actors)for(const arm of actor.arms){const ctx=opponents(actor,arm,actors,world,props);if(collides(arm,ctx)){residual++;details.push(actor.spec.name+':'+arm.sign);}}
 return {adjusted,residual,details};
}
export function propContacts(prop){if(!prop)return[];prop.updateMatrixWorld(true);const out=[];prop.traverse(m=>{if(m.isMesh&&!m.material?.transparent&&localBounds(m).getSize(new T.Vector3()).length()>.05)out.push(shape(m,0));});return out;}
export function mountHeldProp(prop,actor,side=-1,kind='pass'){
 const arm=actor.arms.find(a=>a.sign===side);if(!arm)return;arm.hand.updateWorldMatrix(true,true);
 // Prop is against the forward palm face. Its small edge is actually held, not at the wrist.
 const worldScale=arm.hand.getWorldScale(new T.Vector3()),p=arm.hand.localToWorld(new T.Vector3(side*.11,-D.hand/2,D.armDepth*.84*.5+.014)),q=arm.hand.getWorldQuaternion(new T.Quaternion());
 prop.position.copy(p);prop.quaternion.copy(q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2)));prop.scale.setScalar((kind==='compass'?.53:.70)*worldScale.x);prop.updateMatrixWorld(true);
}
export function heldClearance(prop,actor,side,actors,world){const arm=actor.arms.find(a=>a.sign===side),p=propContacts(prop);const others=actors.flatMap(a=>[...a.solids,...a.arms.flatMap(b=>b===arm?[b.upper,b.fore]:armParts(b))]).map(m=>shape(m));const near=new T.Box3().setFromObject(prop).expandByScalar(.05);const obstacles=[...others,...world.filter(s=>s.bounds.intersectsBox(near))];return p.some(x=>obstacles.some(y=>intersects(x,y)))?1:0;}
