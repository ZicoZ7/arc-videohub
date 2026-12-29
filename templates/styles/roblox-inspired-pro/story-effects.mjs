import * as T from 'three';
import {clamp,ease,rng} from './materials.mjs';
export function createStoryEffects(scene){
 const wet=new T.MeshPhysicalMaterial({color:'#dceef4',opacity:.85,transparent:true,roughness:.11,metalness:.1,depthWrite:false}),flat=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.88,side:T.DoubleSide,depthWrite:false});
 const droplets=new T.InstancedMesh(new T.SphereGeometry(.036,8,6),wet,56),paper=new T.InstancedMesh(new T.PlaneGeometry(.07,.11),flat,92),dust=new T.InstancedMesh(new T.IcosahedronGeometry(.038,0),new T.MeshBasicMaterial({color:'#e8d2b1',transparent:true,opacity:.5,depthWrite:false}),42);
 for(const o of [droplets,paper,dust]){o.frustumCulled=false;o.castShadow=false;o.visible=false;scene.add(o)}const dummy=new T.Object3D(),r=rng(771),seed=Array.from({length:100},()=>({a:r()*6.283,v:.5+r()*2.4,h:.3+r()*1.5,s:.35+r()*.8,delay:r()*.75,rot:r()*6.3,color:['#ffb64b','#f3dcb1','#a72932','#86c1ed','#e8c85a'][Math.floor(r()*5)]}));for(let i=0;i<paper.count;i++)paper.setColorAt(i,new T.Color(seed[i].color));
 function draw(kind,t,origin){for(const o of [droplets,paper,dust])o.visible=false;if(!kind||t<0)return;
 let m=kind==='sweat'?droplets:kind==='dust'?dust:paper;if(kind==='confetti'&&t>2.8||kind!=='confetti'&&t>1.45)return;m.visible=true;for(let i=0;i<m.count;i++){let s=seed[i],u=kind==='confetti'?t-s.delay*.35:t-s.delay*.08;if(u<0){dummy.scale.setScalar(0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);continue}const speed=kind==='sweat'?s.v*1.25:kind==='dust'?s.v*.7:s.v*.90,gravity=kind==='sweat'?3.4:kind==='confetti'?1.3:kind==='magic'?.15:1.2;
 const rad=kind==='magic'?(.15+u*1.8):speed*u;dummy.position.set(origin[0]+Math.cos(s.a)*rad,origin[1]+(kind==='confetti'?-u*.34:s.h*u)-gravity*u*u/2,origin[2]+Math.sin(s.a)*rad);const scale=s.s*(kind==='sweat'?Math.max(0,1-u*.9):kind==='dust'?Math.max(0,1-u*.7):1);dummy.scale.set(scale,kind==='sweat'?scale*1.6:scale,scale);dummy.rotation.set(s.rot+u*5,s.a+u*4,u*2);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}
 m.instanceMatrix.needsUpdate=true; }
 return {draw};
}
