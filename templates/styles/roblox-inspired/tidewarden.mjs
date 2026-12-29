import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {material,mesh,box,canvasTexture,rng,lerp} from './materials.mjs';
// Original coastal guardian: carved, tide-worn stone and living seaweed, not a scaled block avatar.
function surface(){const make=(gray)=>canvasTexture(c=>{const r=rng(807),w=c.canvas.width,h=c.canvas.height;c.fillStyle=gray?'#777':'#526759';c.fillRect(0,0,w,h);
 for(let i=0;i<3400;i++){const x=r()*w,y=r()*h,rx=2+r()*17,ry=3+r()*33,a=.04+r()*.20;c.fillStyle=gray?(r()>.5?'rgba(240,240,240,'+a+')':'rgba(12,12,12,'+a+')'):(r()>.55?'rgba(130,147,104,'+a+')':r()>.4?'rgba(47,66,59,'+a+')':'rgba(21,38,32,'+a+')');c.beginPath();c.ellipse(x,y,rx,ry,(r()-.5)*.7,0,Math.PI*2);c.fill();}
 for(let i=0;i<490;i++){let x=r()*w,y=r()*h,dy=10+r()*80;c.strokeStyle=gray?'rgba(10,10,10,.28)':'rgba(26,49,46,.20)';c.lineWidth=.7+r()*2.1;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+(r()-.5)*12,y+dy*.3,x+(r()-.5)*18,y+dy*.62,x+(r()-.5)*8,y+dy);c.stroke();}
 for(let i=0;i<38;i++){let x=r()*w,y=r()*h;c.strokeStyle=gray?'rgba(14,14,14,.65)':'rgba(26,40,36,.58)';c.lineWidth=1+r()*2.7;c.beginPath();c.moveTo(x,y);for(let j=0;j<7;j++){x+=(r()-.5)*13;y+=3+r()*10;c.lineTo(x,y)}c.stroke();}
 },512);const map=make(false),bump=make(true);bump.colorSpace=T.NoColorSpace;
 return {rock:new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:.20,color:'#b1b6a0',roughness:.76,metalness:.07}),ridge:new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:.16,color:'#b0bba3',roughness:.72,metalness:.07}),shadow:new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:.15,color:'#5b7562',roughness:.82,metalness:.04}),moss:new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:.09,color:'#5a7950',roughness:.79,metalness:.04})};}
const V=a=>new T.Vector3(...a);
function sweep(parent,mat,points,radii,{sides=20,rings=30,seed=1,rough=.065}={}){
 const curve=new T.CatmullRomCurve3(points.map(V)),frames=curve.computeFrenetFrames(rings,false),verts=[],uv=[],indices=[];
 for(let i=0;i<=rings;i++){const t=i/rings,p=curve.getPointAt(t),n=frames.normals[i],b=frames.binormals[i],f=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(f)),k=f-j,rx=lerp(radii[j][0],radii[j+1][0],k),rz=lerp(radii[j][1],radii[j+1][1],k);for(let s=0;s<=sides;s++){const a=2*Math.PI*s/sides,profile=1+rough*(Math.sin(a*5+seed+t*8)*.40+Math.cos(a*9-seed+t*11)*.3+Math.sin(a*3+t*18)*.3);const pos=p.clone().addScaledVector(n,Math.cos(a)*rx*profile).addScaledVector(b,Math.sin(a)*rz*profile);verts.push(pos.x,pos.y,pos.z);uv.push(s/sides,t);if(i<rings&&s<sides){const x=i*(sides+1)+s;indices.push(x,x+1,x+sides+1,x+1,x+sides+2,x+sides+1);}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return mesh(g,mat,parent,0,0,0);
}
// A vertically profiled, asymmetric sculpt with UVs aligned to the long stone grain.
function profile(parent,mat,levels,{sides=36,rough=.05,seed=0}={}){
 const vs=[],uv=[],ix=[];const lo=levels[0][0],hi=levels.at(-1)[0];for(let i=0;i<levels.length;i++){const [y,rx,rz,cz=0,cx=0]=levels[i];for(let j=0;j<=sides;j++){let a=j/sides*Math.PI*2,v=1+rough*(Math.sin(a*5+y*1.8+seed)+.4*Math.cos(a*9-y*2));vs.push(cx+Math.cos(a)*rx*v,y,cz+Math.sin(a)*rz*v);uv.push(j/sides,(y-lo)/(hi-lo));if(i<levels.length-1&&j<sides){let q=i*(sides+1)+j;ix.push(q,q+sides+1,q+1,q+1,q+sides+1,q+sides+2);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,mat,parent,0,0,0);}
function sculptHead(parent,mat){
 const levels=[[.03,.20,.24,.26],[.24,.45,.45,.25],[.52,.68,.64,.24],[.86,.71,.72,.16],[1.15,.78,.82,.06],[1.48,.99,.91,-.02],[1.85,1.08,.93,-.07],[2.14,1.04,.88,-.1],[2.44,.99,.85,-.11],[2.74,.94,.82,-.14],[3.02,.80,.69,-.11],[3.28,.58,.55,-.09],[3.47,.26,.30,-.08],[3.52,.03,.04,-.06]];
 const vs=[],uv=[],colors=[],ix=[],sides=72,rings=72,gauss=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
 for(let i=0;i<=rings;i++){let y=lerp(.03,3.52,i/rings),j=0;while(j<levels.length-2&&levels[j+1][0]<y)j++;let a=levels[j],b=levels[j+1],t=(y-a[0])/(b[0]-a[0]),rx=lerp(a[1],b[1],t),rz=lerp(a[2],b[2],t),cz=lerp(a[3],b[3],t);
  for(let k=0;k<=sides;k++){let ang=k/sides*Math.PI*2,rough=1+.020*Math.sin(ang*7+y*5)+.019*Math.cos(ang*11-y*8.1),x=Math.cos(ang)*rx*rough,z=cz+Math.sin(ang)*rz*rough,front=Math.max(0,Math.sin(ang))**3,dep=0,shade=1;
   if(front>.001){for(let sign of [-1,1]){let socket=gauss(x,y,sign*.43,1.97,.25,.18),brow=gauss(x,y,sign*.42,2.18+sign*x*.07,.36,.12),cheek=gauss(x,y,sign*.62,1.47,.25,.22),jaw=gauss(x,y,sign*.47,.91,.19,.34);dep+=-.22*socket+.13*brow+.115*cheek+.045*jaw;shade-=.61*socket+.12*gauss(x,y,sign*.66,1.24,.15,.26);}
    let bridge=gauss(x,y,0,1.91,.125,.47),tip=gauss(x,y,.016,1.43,.19,.19),nostrils=gauss(x,y,-.11,1.27,.064,.062)+gauss(x,y,.11,1.265,.064,.062),mouth=gauss(x,y,0,.88,.40,.075),lip=gauss(x,y,0,.99,.31,.095),chin=gauss(x,y,0,.38,.29,.18);dep+=.15*bridge+.25*tip-.075*nostrils-.09*mouth+.045*lip+.075*chin;shade-=.25*nostrils+.50*mouth;z+=dep*front;
   }
   let q=Math.max(.32,shade*(.96+.055*Math.sin(ang*5+y*8)*Math.cos(ang*11-y*2)));vs.push(x,y,z);uv.push(k/sides,i/rings);colors.push(q,q,q*.97);
   if(i<rings&&k<sides){const n=i*(sides+1)+k;ix.push(n,n+sides+1,n+1,n+1,n+sides+1,n+sides+2);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();const skin=mat.clone();skin.vertexColors=true;return mesh(g,skin,parent,0,0,0);
}
function orb(parent,mat,x,y,z,sx,sy,sz,rotation=0){const m=mesh(new T.SphereGeometry(1,20,13),mat,parent,x,y,z);m.scale.set(sx,sy,sz);m.rotation.z=rotation;return m}
export function createTidewarden(parent){
 const M=surface(),root=new T.Group();root.name='Tidewarden';root.position.set(-10,-2.42,-38);parent.add(root);
 const dark=material('#071715',{roughness:.96}),tooth=material('#7d8b74',{roughness:.82}),eye=material('#b5b9a1',{emissive:'#4d6049',emissiveIntensity:.10,roughness:.53}),iris=material('#9b7c42',{roughness:.54}),pupil=material('#13221e',{roughness:.48}),kelp=material('#243a2d',{roughness:.72,metalness:.02});
 // Tall, narrow legs, planted in the shallow sea. Knees and shins have ridged contours.
 for(const sign of [-1,1]){let x=sign*1.15;profile(root,M.rock,[[.25,.35,.55,.25,x],[.5,.74,.82,.48,x],[.8,.76,1.5,.8,x],[1.12,.46,.72,.16,x],[1.30,.3,.42,.10,x]],{seed:sign+2});
  sweep(root,M.rock,[[x,1.0,0],[x*1.03,2.2,-.14],[x*1.14,4.1,-.08],[x*1.13,5.65,.19],[x*.85,7.5,-.02],[x*.76,9.95,0]],[[.36,.42],[.54,.48],[.43,.44],[.67,.58],[.78,.62],[.67,.51]],{sides:24,rings:40,seed:11+sign,rough:.10});
  sweep(root,M.ridge,[[x,.9,.29],[x*1.04,2.4,.36],[x*1.13,4.7,.48],[x*1.10,5.8,.55]],[[.12,.13],[.23,.16],[.19,.17],[.08,.09]],{sides:12,rings:19,seed:4});
  orb(root,M.shadow,x*1.14,5.65,.25,.58,.79,.45,sign*.09);
 }
 // Upper body moves independently of planted legs. Pelvis is a continuous sculpted arch.
 const body=new T.Group();body.position.y=9.7;root.add(body);
 profile(body,M.rock,[[-.48,.67,.39],[0,1.2,.64],[.52,1.55,.65],[1.06,1.4,.77],[1.6,.86,.6],[2.45,.72,.64],[3.2,.89,.74],[4.15,1.44,.90],[5.15,1.95,1.03],[6.1,2.43,.95],[7.0,2.52,.78],[7.55,1.58,.61],[7.94,.77,.56],[8.20,.58,.51]],{rough:.075,sides:44,seed:7});
 // Rib ends emerge from a weathered central chest, with deep shaded grooves and exposed mineral ridges.
 sweep(body,M.ridge,[[0,2.4,.45],[0,4.2,.94],[0,5.6,1.14],[0,7.0,.86],[0,7.65,.32]],[[.10,.10],[.25,.17],[.34,.21],[.24,.13],[.09,.09]],{sides:15,rings:28,rough:.10});
 for(let sign of [-1,1]){
   for(let i=0;i<6;i++){const y=6.64-i*.64,w=2.24-i*.17;let zz=i<3?.66:.48;sweep(body,i%2?M.ridge:M.rock,[[sign*w*.89,y,-.34],[sign*w,y-.13,.12],[sign*w*.76,y-.36,zz],[sign*w*.43,y-.49,.87-i*.045],[sign*.18,y-.53,.83-i*.05]],[[.08,.09],[.17,.14],[.20,.12],[.16,.10],[.03,.04]],{sides:15,rings:20,seed:25+i+sign,rough:.085});}
   sweep(body,M.ridge,[[sign*.41,7.85,.24],[sign*1.27,7.48,.33],[sign*2.02,7.27,.23],[sign*2.60,7.31,.02]],[[.24,.18],[.36,.25],[.49,.38],[.12,.14]],{rings:22,seed:8+sign});
   sweep(body,M.shadow,[[sign*.68,.90,.44],[sign*1.07,1.76,.48],[sign*.72,2.78,.55],[sign*.56,3.55,.53]],[[.26,.19],[.21,.15],[.15,.11],[.06,.06]],{rings:18,sides:15,seed:10+sign});
 }
 // Long, articulated arms and separate sculpted fingers. No primitive sphere-joint look.
 const arms=[];for(const sign of [-1,1]){const shoulder=new T.Group();shoulder.position.set(sign*2.5,7.26,0);body.add(shoulder);
   orb(shoulder,M.rock,0,-.22,0,.73,.98,.69,sign*.13);
   sweep(shoulder,M.rock,[[0,-.2,0],[sign*.30,-1.30,-.03],[sign*.46,-2.95,.03],[sign*.58,-4.08,.04]],[[.65,.59],[.62,.53],[.43,.43],[.47,.40]],{sides:23,rings:26,seed:44+sign,rough:.075});
   sweep(shoulder,M.ridge,[[sign*.02,-.40,.40],[sign*.25,-1.65,.48],[sign*.49,-3.65,.37]],[[.15,.11],[.22,.13],[.05,.05]],{sides:10,rings:18,seed:6});
   const elbow=new T.Group();elbow.position.set(sign*.58,-4.08,.04);shoulder.add(elbow);orb(elbow,M.shadow,0,0,.02,.48,.59,.43);
   sweep(elbow,M.rock,[[0,0,0],[sign*.16,-1.35,-.06],[sign*.26,-2.90,.08],[sign*.28,-4.45,.12]],[[.47,.41],[.57,.43],[.36,.30],[.28,.25]],{sides:22,rings:28,seed:53+sign,rough:.08});
   for(let k=0;k<2;k++)sweep(elbow,M.ridge,[[sign*.06+k*.19,-.4,.29],[sign*.18+k*.15,-2.25,.40],[sign*.27+k*.10,-4.35,.25]],[[.07,.07],[.12,.08],[.055,.045]],{sides:9,rings:18,seed:k+sign+4});
   const wrist=new T.Group();wrist.position.set(sign*.28,-4.44,.12);elbow.add(wrist);
   profile(wrist,M.rock,[[-1.46,.12,.09],[-1.27,.61,.24],[-.74,.73,.34],[-.22,.43,.30],[.1,.28,.21]],{sides:26,rough:.06});
   const fingers=[];for(let i=0;i<4;i++){let x=(i-1.5)*.32,L=[1.40,1.83,1.70,1.34][i];const f=new T.Group();f.position.set(x,-1.10,.035);wrist.add(f);f.rotation.z=(i-1.5)*-.07;
     sweep(f,M.rock,[[0,0,0],[x*.11,-L*.27,.06],[x*.18,-L*.60,.16],[x*.16,-L*.91,.28],[x*.13,-L,.29]],[[.18,.20],[.17,.16],[.135,.135],[.08,.095],[.021,.03]],{sides:14,rings:21,seed:68+i,rough:.10});
     for(let j=0;j<2;j++)orb(f,M.ridge,x*.14,-L*(.32+j*.34),.06+j*.11,.18-j*.045,.20-j*.045,.13-j*.025);
     fingers.push(f);
   } const thumb=new T.Group();thumb.position.set(-sign*.57,-.43,.17);wrist.add(thumb);sweep(thumb,M.rock,[[0,0,0],[-sign*.40,-.30,.13],[-sign*.64,-.80,.26],[-sign*.58,-1.14,.36]],[[.23,.20],[.20,.17],[.13,.14],[.025,.035]],{sides:15,rings:19,seed:34+sign});
   arms.push({shoulder,elbow,wrist,fingers,sign});
 }
 // Neck tendons, an elongated irregular face, deep-set eyes and a mineral jaw.
 sweep(body,M.rock,[[0,7.78,0],[0,8.40,.10],[.06,9.25,.19],[.04,9.49,.19]],[[.57,.53],[.55,.42],[.40,.36],[.31,.29]],{sides:26,rings:22,rough:.08});
 for(let sign of [-1,1])sweep(body,M.ridge,[[sign*.88,7.64,.20],[sign*.51,8.48,.36],[sign*.34,9.60,.44]],[[.16,.17],[.17,.13],[.09,.07]],{sides:10,rings:18,seed:45+sign});
 const head=new T.Group();head.position.set(.04,9.36,.14);body.add(head);
 sculptHead(head,M.rock);
 for(const sign of [-1,1]){
  // Actual eyes sit in carved orbital recesses, behind the continuous skin surface.
  orb(head,dark,sign*.43,1.967,.59,.168,.113,.059,-sign*.07);
  orb(head,eye,sign*.43,1.967,.647,.084,.063,.043);
  orb(head,iris,sign*.43+.012,1.968,.683,.039,.045,.014);
  orb(head,pupil,sign*.43+.013,1.968,.697,.016,.029,.010);
  orb(head,dark,sign*.103,1.275,.914,.037,.043,.021);
 }
 // A thin irregular fissure with recessed darkness, rather than a cartoon lip mesh.
 sweep(head,dark,[[-.36,.80,.785],[-.21,.865,.825],[.015,.91,.850],[.21,.862,.825],[.37,.794,.78]],[[.008,.006],[.017,.012],[.024,.016],[.017,.012],[.009,.006]],{sides:10,rings:23,rough:.05});
 // Shell crust, barnacles and long strands of seaweed add silhouette detail and aged material.
 const r=rng(913),crust=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),M.moss,44),dummy=new T.Object3D();
 for(let i=0;i<44;i++){const sign=i%2?1:-1,x=sign*(1.48+r()*1.15),y=5.9+r()*1.45,z=(r()-.45)*1.43;dummy.position.set(x,y,z);dummy.rotation.set(r()*6.28,r()*6.28,r()*6.28);let q=.035+r()*.085;dummy.scale.set(q,q*(.5+r()*.5),q*.69);dummy.updateMatrix();crust.setMatrixAt(i,dummy.matrix);crust.setColorAt(i,new T.Color().setHSL(.20+r()*.12,.18+r()*.2,.44+r()*.25));}crust.castShadow=true;crust.receiveShadow=true;body.add(crust);
 const weed=[];function strand(parent,anchor,dx,L,seed){const h=new T.Group();h.position.set(...anchor);parent.add(h);sweep(h,kelp,[[0,0,0],[dx*.30,-L*.29,-.08],[dx*.80,-L*.57,.08],[dx,-L*.83,-.11],[dx*.80,-L,.06]],[[.09,.045],[.13,.05],[.10,.04],[.055,.035],[.009,.008]],{sides:9,rings:19,seed,rough:.08});weed.push({h,seed});}
 for(let i=0;i<15;i++){let angle=Math.PI*.9+i/14*Math.PI*1.25;strand(head,[Math.cos(angle)*.85,2.7+r()*.42,Math.sin(angle)*.79-.13],(r()-.5)*.55,1.05+r()*1.9,77+i)}
 for(let i=0;i<10;i++){let sign=i%2?1:-1;strand(body,[sign*(1.35+r()*1.01),6.8+r()*.6,-.4+r()*.36],(r()-.5)*.7,1.1+r()*2.05,40+i)}
 // Slow intentional movement at deathly scale, with immobile feet and separated limb pivots.
 function pose(t){const a=Math.sin(t*.28);body.rotation.z=.017*a;body.rotation.y=.035*Math.sin(t*.17);head.rotation.y=.18*Math.sin((t-10)*.16);head.rotation.x=-.07+.065*Math.sin(t*.28);for(const {shoulder,elbow,wrist,fingers,sign} of arms){const reach=sign<0?Math.max(0,1-Math.abs(t-24)/5):0;shoulder.rotation.z=sign*(.055+.035*Math.sin(t*.27+sign));shoulder.rotation.x=-.045-.20*reach;elbow.rotation.x=-.07-.10*reach;wrist.rotation.x=.07*Math.sin(t*.21+sign)+.10*reach;fingers.forEach((f,i)=>{f.rotation.x=.06+.12*Math.sin(t*.34+i*.47+sign)+.18*reach})}for(const {h,seed} of weed)h.rotation.z=.08*Math.sin(t*.5+seed);root.updateMatrixWorld(true);}
 function combine(node){for(const child of [...node.children])if(child.isGroup)combine(child);const sets=new Map();for(const child of [...node.children])if(child.isMesh&&!child.isInstancedMesh&&!Array.isArray(child.material)){if(!sets.has(child.material))sets.set(child.material,[]);sets.get(child.material).push(child)}for(const [mat,list] of sets){if(list.length<2)continue;const pieces=list.map(m=>{m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix)}),merged=mergeGeometries(pieces,false);for(const piece of pieces)piece.dispose();if(!merged)continue;const m=new T.Mesh(merged,mat);m.castShadow=true;m.receiveShadow=true;node.add(m);for(const old of list){node.remove(old);old.geometry.dispose()}}}combine(root);pose(0);return {root,pose,head,arms};
}
