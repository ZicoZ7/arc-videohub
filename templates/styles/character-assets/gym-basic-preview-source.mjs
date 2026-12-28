import {makeAthlete,setAthletePose} from '../gym-explainer/webgl/rig.mjs';
import * as T from 'three';
const V=(x,y,z=0)=>new T.Vector3(x,y,z);
export function loadGymBasic(gender){
 const actor=makeAthlete({gender,outfit:'black',hands:'open'});
 const joints={};
 for(const s of [-1,1]){
   joints['upper'+s]=[V(s*.205,1.48),V(s*.25,1.19,.025)];
   joints['lower'+s]=[joints['upper'+s][1],V(s*.26,.94,.045)];
   joints['hand'+s]=[joints['lower'+s][1],V(s*.26,.865,.045)];
 }
 setAthletePose(actor,joints);actor.mesh.updateMatrixWorld(true);
 return {object:actor.mesh,clips:[]};
}
