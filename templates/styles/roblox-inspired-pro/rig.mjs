import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {box,mesh,mat,tactile,texture,sphere,tube,lineTube,stitch,cylinder,ease,clamp,lerp,rng} from './materials.mjs';
import {addedCast,isRound,isSchool,fitFamily,profileRadius} from './character-profiles.mjs';
export {fitFamily,profileRadius};
const V=(x,y,z)=>new T.Vector3(x,y,z),down=V(0,-1,0),up=V(0,1,0);
export const cast=Object.freeze({
 leon:{name:'Leon',skin:'#d7a579',hair:'#38261f',shape:'waves',iris:'#7f5230',outfit:'box-red',top:'#a6242b',accent:'#e8d5a6',pants:'#8c222a',shoes:'#8f2027',build:1.02,height:1},
 ivan:{name:'Ivan',skin:'#e7bd91',hair:'#8d6036',shape:'swept',iris:'#60827d',outfit:'box-black',top:'#1f242e',accent:'#d4b675',pants:'#25252c',shoes:'#25252c',build:1.09,height:1.04},
 coach:{name:'Coach Ellis',skin:'#aa7654',hair:'#323137',shape:'short',iris:'#86613e',outfit:'coach',top:'#626976',accent:'#c4bdae',pants:'#29323b',shoes:'#383533',build:1.04,height:1.05},
 alya:{name:'Alya',skin:'#e9bfa1',hair:'#713633',shape:'long',iris:'#648d78',outfit:'traveler',top:'#a83c4c',accent:'#e1af5c',pants:'#2d3847',shoes:'#4a364a',build:.92,height:.97},
 rio:{name:'Rio',skin:'#c58c63',hair:'#302c28',shape:'short',iris:'#795234',outfit:'football',top:'#176f70',accent:'#e7e5cd',pants:'#204f56',shoes:'#e6d3a4',build:1.01,height:1},
 regent:{name:'Regent',skin:'#dfb28a',hair:'#665344',shape:'short',iris:'#9c7a37',outfit:'royal',top:'#2d4268',accent:'#d2ad5d',pants:'#1f283e',shoes:'#49372d',build:1.13,height:1.03},
 guard:{name:'Sentinel',skin:'#ac876e',hair:'#302e2b',shape:'short',iris:'#607e91',outfit:'armor',top:'#27374f',accent:'#d1ad66',pants:'#252e40',shoes:'#26364d',build:1.10,height:1.05},
 ...addedCast
});
export const expressions=['neutral','happy','focused','determined','worried','surprised','angry','tired','sly','sleeping','hurt','cry','shout','relieved'];
const D={torsoW:1.03,torsoH:.91,torsoD:.61,headW:.77,headH:.73,headD:.70,shoulder:.665,armW:.54,upper:.50,fore:.44,gloveCenter:.23,hip:.89,thigh:.43,shin:.41};export const rigDimensions=D;
// One eyebrow and one eyelid contour per eye. Derive eyebrow placement from
// the actual expression-specific eye opening, so a widened eye never touches it.
export function proEyeGeometry(spec,expr,sign,{blink=false,mouth=0,gaze=0}={}){
 const happy=expr==='happy'||expr==='relieved',worried=['worried','tired','cry','hurt'].includes(expr),angry=['angry','focused','determined','shout'].includes(expr),shock=expr==='surprised',pain=expr==='hurt',cry=expr==='cry',game=spec.face?.style==='game',almond=spec.shape==='short'||spec.name==='Rio';
 const closed=blink||expr==='sleeping'||pain||expr==='relieved'||(happy&&mouth<.02&&gaze<-.3);
 const rx=(game?(shock?89:angry?67:64):(shock?126:almond?111:116))*(spec.face?.eyeX??1);
 const ry=(game?(shock?128:angry?66:90):(shock?150:angry?(expr==='focused'?83:72):expr==='tired'?73:cry?118:almond?103:131))*(spec.face?.eyeY??1);
 const x=512-sign*194*(spec.face?.spacing??1),y=415,eyeTop=closed?y-30:y+(game?9:0)-ry;
 const browWidth=(angry?30:cry?22:19)*(spec.face?.brow??1),tilt=angry?sign*30:worried?-sign*24:0;
 const browY=Math.min(y-121,eyeTop-25-Math.abs(tilt)-browWidth*.5);
 return {x,y,rx,ry,game,closed,browY,browWidth,tilt,eyeTop,browBottom:browY+Math.abs(tilt)+browWidth*.5};
}
function faceMap(spec){const c=document.createElement('canvas');c.width=c.height=1024;let q=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;let prev='';
 function draw(expr='neutral',blink=0,mouth=0,gaze=0){const b=blink>.55?1:0,m=Math.round(clamp(mouth)*8)/8,g=Math.round(clamp(gaze,-1,1)*5)/5,key=[expr,b,m,g].join('|');if(key===prev)return;prev=key;q.clearRect(0,0,1024,1024);let happy=expr==='happy'||expr==='relieved',worried=['worried','tired','cry','hurt'].includes(expr),angry=['angry','focused','determined','shout'].includes(expr),shock=expr==='surprised',pain=expr==='hurt',cry=expr==='cry',yell=expr==='shout';q.lineCap='round';q.lineJoin='round';q.strokeStyle='#36231f';q.fillStyle='#36231f';
 if(spec.face?.style==='dot'){
 const closed=b||expr==='sleeping'||expr==='relieved',ang=['angry','focused','determined'].includes(expr),wide=expr==='surprised',sad=['worried','cry','hurt','tired'].includes(expr);
 q.fillStyle='#1b1715';q.strokeStyle='#1b1715';q.lineWidth=21;
 for(const side of [-1,1]){const x=512+side*157+g*20,y=446;
 if(closed){q.beginPath();q.moveTo(x-32,y);q.quadraticCurveTo(x,y+(sad?16:-14),x+32,y);q.stroke();}
 else {q.beginPath();q.ellipse(x,y,wide?66:ang?65:60,wide?78:ang?35:62,ang?side*.33:0,0,Math.PI*2);q.fill();}}
 const yy=632;q.lineWidth=28;q.beginPath();if(m>.12||wide||expr==='shout'){q.ellipse(512,yy,wide?58:77,wide?65:25+55*m,0,0,Math.PI*2);q.fill();}
 else{q.moveTo(425,yy);q.quadraticCurveTo(512,yy+(happy?67:sad?-52:0),599,yy);q.stroke();}
 tex.needsUpdate=true;return;}
 for(let i=0;i<2;i++){
 const sign=i===0?1:-1,{x,y,rx,ry,game,closed,browY,browWidth,tilt}=proEyeGeometry(spec,expr,sign,{blink:!!b,mouth:m,gaze:g});
 q.strokeStyle='#36231f';q.lineWidth=browWidth;q.beginPath();q.moveTo(x-84,browY-tilt);q.quadraticCurveTo(x,browY-17,x+84,browY+tilt);q.stroke();
 if(closed){q.strokeStyle='#36231f';q.lineWidth=22;q.beginPath();q.moveTo(x-88,y+(pain?-12:25));q.quadraticCurveTo(x,y+(pain?48:-63),x+88,y+(pain?-12:25));q.stroke();continue;}
 if(game){q.fillStyle='#271f22';q.beginPath();q.ellipse(x+g*18,y+9,rx,ry,0,0,Math.PI*2);q.fill();q.fillStyle='#faf5e9';q.beginPath();q.ellipse(x-17+g*18,y-14,14,19,0,0,6.28);q.fill();continue;}
 q.beginPath();q.ellipse(x,y,rx,ry,0,0,Math.PI*2);q.fillStyle='#fffdf7';q.fill();q.save();q.clip();
 const ix=x+g*24,iy=y+7,grad=q.createRadialGradient(ix-10,iy-10,5,ix,iy,70);grad.addColorStop(0,'#262029');grad.addColorStop(.45,spec.iris);grad.addColorStop(.89,'#37251e');grad.addColorStop(1,'#171315');q.fillStyle=grad;q.beginPath();q.ellipse(ix,iy,angry?82:85,angry?76:107,0,0,Math.PI*2);q.fill();q.fillStyle='#19151b';q.beginPath();q.ellipse(ix,iy-4,angry?49:52,angry?60:77,0,0,Math.PI*2);q.fill();q.fillStyle='#fff';q.beginPath();q.ellipse(ix-22,iy-34,24,30,-.3,0,6.28);q.fill();q.beginPath();q.arc(ix+19,iy+23,7.5,0,6.28);q.fill();q.restore();
 // Exactly one outline follows the sclera perimeter; the old independent
 // quadratic upper arc crossed the iris and looked like a second eyebrow.
 q.strokeStyle='#241c1d';q.lineWidth=8;q.beginPath();q.ellipse(x,y,rx,ry,0,0,Math.PI*2);q.stroke();

 }
 for(let i=0;i<2;i++){let x=i?775:245,gr=q.createRadialGradient(x,526,8,x,526,77);gr.addColorStop(0,angry?'rgba(190,65,53,.43)':cry?'rgba(203,95,86,.34)':'rgba(219,105,87,.25)');gr.addColorStop(1,'rgba(219,105,87,0)');q.fillStyle=gr;q.fillRect(x-77,449,154,154);}
 if(spec.face?.feature==='freckles'){q.fillStyle='rgba(116,67,47,.55)';for(let i=0;i<7;i++){for(const sign of [-1,1]){q.beginPath();q.arc(512+sign*(175+(i%4)*24),525+Math.floor(i/4)*22+(i%2)*9,5+(i%3),0,6.28);q.fill();}}}
 if(spec.face?.feature==='stubble'){q.fillStyle='rgba(62,42,35,.28)';const r=rng(661);for(let i=0;i<240;i++){let x=265+r()*494,y=685+r()*205;if(Math.abs(x-512)>130||y>780){q.beginPath();q.arc(x,y,1.5+r()*2,0,6.28);q.fill();}}}
 if(spec.face?.feature==='scar'){q.strokeStyle='rgba(116,63,51,.70)';q.lineWidth=7;q.beginPath();q.moveTo(689,281);q.lineTo(718,327);q.stroke();}
 q.strokeStyle='#442a26';q.fillStyle='#442a26';q.lineWidth=14;const y=695;
 if(m>.12||happy||shock||angry||pain||cry){const sx=yell?115:shock?42:happy?116:angry?92:pain?78:cry?57:77,sy=yell?60+m*25:shock?58:happy?48:angry?24+m*20:pain?36:cry?35:25+m*49;q.beginPath();q.ellipse(512,y,sx,sy,0,0,6.28);q.fill();q.save();q.clip();q.fillStyle='#f5ede0';q.fillRect(512-sx,y-sy-1,sx*2,Math.max(12,sy*(angry&&!yell?1.40:.52)));if(!angry||yell){q.fillStyle='#e58a82';q.beginPath();q.ellipse(512,y+sy*.76,sx*.62,sy*.45,0,0,6.28);q.fill();}else{q.strokeStyle='#63514a';q.lineWidth=4;q.beginPath();q.moveTo(512-sx,y);q.lineTo(512+sx,y);q.stroke();}q.restore();}
 else{q.beginPath();q.moveTo(438,y+(worried?10:0));q.quadraticCurveTo(512,y+(worried?-39:angry?4:expr==='sly'?25:26),586,y+(expr==='sly'?-9:worried?10:0));q.stroke();}tex.needsUpdate=true;}
 draw();return {tex,draw};}
// Original layered sculpt: continuous scalp and separate swept locks, with
// longitudinal grooves built into the surfaces instead of painted spikes.
function lock(p,m,points,radii,seed=1){
 const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),N=30,S=24,F=curve.computeFrenetFrames(N,false),v=[],uv=[],ix=[],col=[];
 for(let i=0;i<=N;i++){const t=i/N,pt=curve.getPointAt(t),f=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(f)),r=lerp(radii[j],radii[j+1],f-j);
  for(let k=0;k<=S;k++){const a=k/S*2*Math.PI,groove=1+.105*Math.cos(7*a+seed*.65+t*.65)+.042*Math.cos(13*a+seed),rr=r*groove;
   const q=pt.clone().addScaledVector(F.normals[i],Math.cos(a)*rr).addScaledVector(F.binormals[i],Math.sin(a)*rr*.74);v.push(q.x,q.y,q.z);uv.push(k/S,t);
   const tone=.88+.13*Math.cos(7*a+seed*.65+t*.65)**2+.04*Math.sin(a*2+seed);col.push(tone,tone,tone);
   if(i<N&&k<S){let b=i*(S+1)+k;ix.push(b,b+1,b+S+1,b+1,b+S+2,b+S+1);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m);
}
function hairCap(p,m,spec){
 const v=[],uv=[],ix=[],N=56,S=72,R=.17,hx=D.headW/2-R,hy=D.headH/2-R,hz=D.headD/2-R;
 function headRadius(a,y){const ca=Math.cos(a),sa=Math.sin(a),dy=Math.max(0,Math.abs(y)-hy),r2=Math.max(0,R*R-dy*dy);let lo=0,hi=.69;for(let j=0;j<20;j++){let q=(lo+hi)/2,dx=Math.max(0,Math.abs(ca*q)-hx),dz=Math.max(0,Math.abs(sa*q)-hz);if(dx*dx+dz*dz>r2)hi=q;else lo=q;}return lo;}
 for(let i=0;i<=N;i++){const t=i/N;for(let k=0;k<=S;k++){const a=k/S*Math.PI*2,front=Math.sin(a),edge=lerp(-.085,.248,ease((front+1)/2))+.019*Math.sin(a*9+.65)+.009*Math.sin(a*17),y=lerp(.537,edge,t),ca=Math.cos(a),sa=Math.sin(a);
  let round=Math.sin(t*Math.PI/2),outer=round*(.41+.045*Math.abs(Math.sin(2*a))-.018*Math.max(0,-front)),base=y<D.headH/2?headRadius(a,y)+.012:0,rad=Math.max(outer,base);
  // Smooth irregular hairline follows the actual crown rather than intersecting flat temples.
  rad*=1+.018*Math.sin(a*19+t*4);v.push(ca*rad,y,sa*rad);uv.push(k/S,t);if(i<N&&k<S){let q=i*(S+1)+k;ix.push(q,q+1,q+S+1,q+1,q+S+2,q+S+1)}
 }}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m);
}
let hairMaps=null;
function hairMaterial(color,scalp=false){
 if(!hairMaps){const map=texture((c,n)=>{const r=rng(687);c.fillStyle='#bcbcbc';c.fillRect(0,0,n,n);for(let i=0;i<850;i++){let x=r()*n,y=r()*n,len=100+r()*n*.85;c.strokeStyle=r()>.52?'rgba(255,255,255,.17)':'rgba(20,20,20,.23)';c.lineWidth=.65+r()*2.0;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+(r()-.5)*7,y+len*.28,x+(r()-.5)*9,y+len*.66,x+(r()-.5)*5,y+len);c.stroke();}},1024),bump=map.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;hairMaps={map,bump};}
 return new T.MeshPhysicalMaterial({color,map:hairMaps.map,bumpMap:hairMaps.bump,bumpScale:.013,vertexColors:!scalp,roughness:.69,clearcoat:.035,clearcoatRoughness:.72,specularIntensity:.48});
}
// Wide, sculpted, swept hair ribbons. Thickness and pointed ends are genuine
// geometry; a cross-section is aligned to the outward scalp normal.
function sculptHairRibbon(parent,material,points,widths,seed=1){
 const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),false,'centripetal'),N=44,S=24,v=[],uv=[],ix=[],F=curve.computeFrenetFrames(N,false);
 // Parallel transport a fixed cross-section orientation. Independently
 // reconstructing a radial frame at each bend reverses the ribbon and causes
 // the triangular fins/creased twists visible in the earlier version.
 const center=curve.getPointAt(.40).sub(V(0,.12,0)),u=Math.round(N*.40),frameAngle=Math.atan2(center.dot(F.binormals[u]),center.dot(F.normals[u]));
 const ca=Math.cos(frameAngle),sa=Math.sin(frameAngle);
 for(let i=0;i<=N;i++){const t=i/N,P=curve.getPointAt(t),f=t*(widths.length-1),k=Math.min(widths.length-2,Math.floor(f)),width=lerp(widths[k],widths[k+1],ease(f-k)),radial=F.normals[i].clone().multiplyScalar(ca).addScaledVector(F.binormals[i],sa),cross=F.normals[i].clone().multiplyScalar(-sa).addScaledVector(F.binormals[i],ca);
 for(let j=0;j<=S;j++){const a=j/S*Math.PI*2,x=Math.cos(a),y=Math.sin(a),ridge=1+.035*Math.cos(a*7+seed*.2+t*.4),q=P.clone().addScaledVector(cross,x*width*ridge).addScaledVector(radial,y*width*.32*ridge);v.push(q.x,q.y,q.z);uv.push(j/S,t);if(i<N&&j<S){const n=i*(S+1)+j;ix.push(n,n+1,n+S+1,n+1,n+S+2,n+S+1);}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(parent,g,material);
}
function schoolHair(parent,spec){
 const girl=spec.shape==='bun',g=new T.Group();parent.add(g);const base=new T.Color(spec.hair),mats=[.70,.86,1.01,1.17,1.29].map(s=>new T.MeshPhysicalMaterial({color:base.clone().multiplyScalar(s),roughness:.40,metalness:0,clearcoat:.20,clearcoatRoughness:.36,anisotropy:.32,side:T.DoubleSide})),cap=hairMaterial(base.clone().multiplyScalar(.82),true);
 cap.roughness=.49;const c=hairCap(g,cap);
 if(girl){
  // Full crown swept back to a high, loose twisted bun; centre-parted forehead
  // stays clear. Two long curved face-framing strands follow the jaw.
  for(let side of [-1,1])for(let i=0;i<7;i++){const a=i/6*Math.PI*.90+.16,x=side*Math.sin(a),z=Math.cos(a);sculptHairRibbon(g,mats[(i+1)%5],[[x*.14,.35,z*.29],[x*.33,.38,z*.33],[x*.39,.43,z*.10],[x*.25,.50,-.23],[side*.08,.57,-.24]],[.012,.083,.115,.096,.012],i+19);}
  // Sweep nape and temples upward into the tie so the back is built, not a dark bowl cap.
  for(let i=0;i<12;i++){const a=Math.PI+i/11*Math.PI,x=Math.cos(a),z=Math.sin(a);sculptHairRibbon(g,mats[(i+1)%5],[[x*.39,-.095,z*.375],[x*.445,.045,z*.428],[x*.43,.24,z*.405],[x*.28,.43,z*.25-.13],[x*.09,.56,-.23]],[.009,.080,.094,.080,.009],i+101);}
  sphere(g,mats[1],0,.58,-.21,.28,.225,.25,32);
  for(let i=0;i<11;i++){const a=i/11*6.28,x=Math.cos(a),z=Math.sin(a),b=a+.65;sculptHairRibbon(g,mats[(i+2)%5],[[x*.09,.48,-.21+z*.10],[x*.24,.59,-.21+z*.23],[Math.cos(b)*.17,.74,-.21+Math.sin(b)*.19],[Math.cos(b)*.09,.78,-.21+Math.sin(b)*.08],[Math.cos(b)*.10,.72,-.21+Math.sin(b)*.07]],[.025,.098,.110,.074,.003],i+49);}
  for(let side of [-1,1]){
    sculptHairRibbon(g,mats[2],[[0,.405,.28],[side*.15,.36,.36],[side*.29,.19,.40],[side*.36,-.08,.39],[side*.33,-.30,.36],[side*.29,-.54,.35]],[.012,.081,.101,.092,.059,.002],90+side);
    sculptHairRibbon(g,mats[3],[[side*.105,.39,.29],[side*.235,.29,.37],[side*.34,.02,.38],[side*.395,-.19,.35],[side*.40,-.36,.32]],[.012,.05,.059,.045,.002],99+side);
  }
 }else{
  // Layered, tousled chestnut hair with long curved tips and lifted crown.
  for(let row=0;row<3;row++){const n=10-row;for(let i=0;i<n;i++){const a=(i+.32+row*.42)/n*6.28,front=Math.sin(a),x=Math.cos(a),z=front,sw=.43-.07*row,b=a+sw,ex=Math.cos(b),ez=Math.sin(b),y=-.085+.12*row+.15*Math.max(0,front);
    sculptHairRibbon(g,mats[(i+row)%5],[[x*.09,.44+row*.034,z*.08],[x*.25,.54+row*.025,z*.22],[ex*.41,.36+row*.045,ez*.40],[ex*(.46+.026*row),y+.040,ez*.43],[ex*(.53+.026*row),y+.115+(i%3)*.035,ez*.46]],[.016,.09+.012*row,.115-.015*row,.088,.002],i+row*31);
  }}
  for(let i=0;i<6;i++){const x=-.31+i*.112,a=i/5;sculptHairRibbon(g,mats[(i+2)%5],[[x*.58,.51,.13],[x-.08,.47,.25],[x+.035,.30,.38],[x+.10,.12+.07*Math.abs(x)/.31,.41],[x+.18,.17+.07*Math.abs(x)/.31,.40]],[.018,.089,.103,.065,.002],125+i);}
  // Lifted asymmetric crown tufts, independent geometry rather than spines.
  for(let i=0;i<3;i++){const x=-.10+i*.10;sculptHairRibbon(g,mats[i+1],[[x,.49,-.02],[x+.02,.68,-.01],[x+.09,.78+i*.014,.03],[x+.17,.77+i*.018,.04]],[.021,.068,.049,.002],141+i);}
  if(spec.catEars){const outer=new T.MeshPhysicalMaterial({color:'#30252a',roughness:.43,clearcoat:.12}),inner=mat('#74534a',{roughness:.68});for(const side of [-1,1]){const ear=new T.Group();g.add(ear);ear.position.set(side*.29,.47,-.06);ear.rotation.z=-side*.20;const shape=new T.Shape();shape.moveTo(-.145,0);shape.quadraticCurveTo(-.13,.19,-.018,.34);shape.quadraticCurveTo(.15,.17,.145,0);shape.closePath();mesh(ear,new T.ExtrudeGeometry(shape,{depth:.08,bevelEnabled:true,bevelThickness:.032,bevelSize:.028,bevelSegments:3,steps:1}),outer,0,0,-.04);const inset=new T.Shape();inset.moveTo(-.084,.045);inset.quadraticCurveTo(-.06,.16,-.016,.246);inset.quadraticCurveTo(.095,.13,.09,.045);inset.closePath();mesh(ear,new T.ShapeGeometry(inset),inner,0,0,.075,false);}}
 }
 return g;
}
function hair(p,spec){
 if(spec.outfit.startsWith('school-')&&(spec.shape==='bun'||spec.shape==='tousled'))return schoolHair(p,spec);
 const colors=[.88,1,1.12,1.24].map(k=>hairMaterial(new T.Color(spec.hair).multiplyScalar(k))),cap=hairMaterial(new T.Color(spec.hair).multiplyScalar(.95),true),r=rng(129+spec.name.charCodeAt(0)),g=new T.Group();p.add(g);hairCap(g,cap,spec);
 const long=spec.shape==='long',short=spec.shape==='short',swept=spec.shape==='swept'||spec.shape==='tousled'||spec.shape==='bun',count=short?22:long?23:21;
 if(spec.shape==='bun'){for(let i=0;i<20;i++){const a=i/20*6.28,x=Math.cos(a),z=Math.sin(a);lock(g,colors[i%4],[[x*.35,z>.2?.23:.11,z*.35],[x*.38,.33,z*.31],[x*.24,.45,z*.16-.11],[x*.13,.48,-.29]],[.025,.064,.075,.032],i+190);}
 const b=sphere(g,cap,0,.54,-.21,.245,.235,.228,32);
 for(let i=0;i<11;i++){let a=i*.571;lock(g,colors[i%4],[[Math.cos(a)*.12,.43,-.22+Math.sin(a)*.12],[Math.cos(a)*.24,.56,-.22+Math.sin(a)*.19],[Math.cos(a)*.13,.73,-.22+Math.sin(a)*.10],[0,.77,-.22]],[.034,.069,.059,.006],i+210);}
 for(const sign of [-1,1])lock(g,colors[1],[[sign*.13,.40,.22],[sign*.30,.23,.35],[sign*.36,-.04,.34],[sign*.32,-.24,.33]],[.039,.067,.058,.003],240+sign);
 return g;}

 // Follow a crown part and wrap down the whole scalp, including side and rear.
 for(let i=0;i<count;i++){const a=(i+.38)/count*2*Math.PI,front=Math.sin(a),x=Math.cos(a),z=front,part=swept?-.16:-.12,sw=(swept?.29:.26)*(.4+.6*Math.max(0,z)),angle=a+sw,ex=Math.cos(angle),ez=Math.sin(angle),edge=front>.25?(short?.26:.19+r()*.07):front<-.2?(short?.06:-.055):.04+r()*.07,rr=short?.069:.082+r()*.021;
  lock(g,colors[i%4],[[part+.075*x,.47,-.055+.075*z],[part+.175*x,.53+.035*Math.cos(a),-.04+.16*z],[.30*x+sw*.16,.48+.035*Math.cos(a),.28*z],[.385*ex,.34+.027*Math.sin(i),.355*ez],[.397*ex,edge,.375*ez],[.375*ex,edge-.025,.353*ez]],[.030,rr*.77,rr,rr*.97,rr*.60,.006],i+1);
 }
 // Overlapping swept fringe: wide roots, curved ridge, soft tapered tips.
 if(!short){for(let i=0;i<7;i++){let x=-.30+i*.095,flow=swept?.19:(i<2?-.065:.19),y=.137+.075*Math.abs(x)/.35+.055*r();lock(g,colors[(i+1)%4],[[x-flow*.6,.46,.02],[x-flow*.3,.53,.13],[x+flow*.12,.44,.30],[x+flow*.60,.32,.378],[x+flow*.66,y,.382],[x+flow*.55,y-.025,.355]],[.025,.077,.094,.078,.044,.006],i+44);}}
 if(long){for(let sign of [-1,1])for(let i=0;i<7;i++){const z=-.30+i*.09;lock(g,colors[i%4],[[sign*.22,.39,z],[sign*.376,.25,z],[sign*.45,.02,z],[sign*.44,-.26,z+.02],[sign*(.37+.045*Math.sin(i)),-.56,z+.12],[sign*.34,-.73+(i%3)*.05,z+.19]],[.052,.096,.106,.103,.073,.004],i+101);}}
 if(spec.shape==='tousled'){for(let i=0;i<9;i++){const a=i*.698;const x=Math.cos(a),z=Math.sin(a);lock(g,colors[i%4],[[x*.12,.38,z*.12],[x*.30,.49,z*.28],[x*.43,.49+Math.sin(i)*.05,z*.39],[x*.52,.41+Math.cos(i)*.08,z*.45]],[.035,.09,.068,.002],i+140);}}
 if(long){const clip=mat('#d5ae57',{metalness:.58,roughness:.36});const q=mesh(g,new T.OctahedronGeometry(.044,0),clip,-.20,.285,.375);q.scale.set(1,1,.45);}
 return g;
}
export function makeGlove(p,color='#9a232b',accent='#e6d6b4',side=-1){const g=new T.Group();p?.add(g);const leather=tactile(color,'leather'),piping=tactile(accent,'leather',{roughness:.68}),thread=mat(accent,{roughness:.8}),dark=tactile('#2b2024','leather');
 // Curved padded knuckle, distinct thumb, wrist cuff and double seam stitching.
 const main=box(g,leather,.49,.58,.48,0,-.23,.025,.186);const thumb=sphere(g,leather,-side*.172,-.135,.095,.105,.175,.128,30);thumb.rotation.z=side*.32;
 const cuff=box(g,leather,.43,.225,.42,0,.045,0,.085);box(g,dark,.23,.14,.025,0,.045,.220,.012);
 const patchTex=texture((c,n)=>{c.fillStyle='#e9debf';c.fillRect(0,0,n,n);c.fillStyle='#343039';c.font='bold '+Math.round(n*.27)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('QUAY',n/2,n*.52);},256);mesh(g,new T.PlaneGeometry(.177,.095),mat('#fff',{map:patchTex,roughness:.7}),0,.05,.236,false);
 for(let y of [.134,-.052]){const pts=[];for(let i=0;i<=64;i++){let a=i/64*6.283;let x=Math.cos(a),z=Math.sin(a);pts.push([Math.sign(x)*Math.abs(x)**.55*.213,y,Math.sign(z)*Math.abs(z)**.55*.205])}tube(g,piping,pts,.006,42,7);stitch(g,thread,pts.map(p=>[p[0]*1.008,p[1]-.016,p[2]*1.008]),{step:.032,length:.014,radius:.003});}
 for(let sign of [-1,1]){const surface=(x,y)=>.025+.054+Math.sqrt(Math.max(0,.186**2-Math.max(0,Math.abs(x)-.059)**2-Math.max(0,Math.abs(y+.23)-.104)**2))+.004;const xy=[[sign*.060,-.084],[sign*.115,-.155],[sign*.143,-.28],[sign*.10,-.395],[sign*.042,-.445]],pts=xy.map(([x,y])=>[x,y,surface(x,y)]);tube(g,piping,pts,.0045,28,6);stitch(g,thread,xy.map(([x,y])=>[x+sign*.016,y,surface(x+sign*.016,y)+.003]),{step:.026,length:.012,radius:.0029});}
 // Laced leather on the lower wrist is visible in an object insert and remains attached in motion.
 for(let i=0;i<4;i++){let y=-.006+i*.031;for(const sign of [-1,1])sphere(g,dark,sign*.115,y,-.215,.014,.014,.008,10);tube(g,thread,[[-.113,y,-.224],[0,y+.015,-.234],[.113,y+.031,-.224]],.006,8,5);tube(g,thread,[[.113,y,-.224],[0,y+.015,-.234],[-.113,y+.031,-.224]],.006,8,5);}
 return {root:g,center:main,half:.25};}
function boot(p,spec,boxer,armor){
 const shoe=tactile(spec.shoes,'leather'),sole=tactile('#242a32','leather',{roughness:.88}),accent=mat(spec.accent,{metalness:armor?.50:0,roughness:.58}),trim=tactile(spec.accent,'canvas');
 box(p,sole,.46,.072,.62,0,.035,.080,.045);
 box(p,shoe,.435,.205,.57,0,.16,.083,.085);
 box(p,shoe,.391,boxer?.29:.12,.39,0,boxer?.335:.24,-.055,.057);
 box(p,trim,.441,.028,.56,0,.080,.073,.012);
 if(boxer){
  box(p,shoe,.30,.279,.045,0,.331,.157,.02);
  box(p,trim,.396,.043,.405,0,.462,-.05,.018);
  for(let i=0;i<5;i++){const y=.224+i*.045,z=.260-.017*i;for(let sign of [-1,1])sphere(p,mat('#b8aa92',{metalness:.54,roughness:.4}),sign*.127,y,z,.013,.013,.008,10);lineTube(p,accent,[-.125,y,z+.008],[.125,y+.035,z-.007],.006);lineTube(p,accent,[.125,y,z+.008],[-.125,y+.035,z-.007],.006);}
  const seam=[[-.203,.13,-.02],[-.19,.15,.21],[-.13,.17,.352],[0,.183,.366],[.13,.17,.352],[.19,.15,.21],[.203,.13,-.02]];stitch(p,accent,seam,{step:.033,length:.016,radius:.003});
  for(let side of [-1,1]){const q=box(p,trim,.025,.29,.17,side*.198,.328,-.1,.009);q.rotation.z=side*.03;}
 }else{
  for(let i=0;i<4;i++){let z=.04+i*.047,y=.284-i*.02;lineTube(p,accent,[-.12,y,z],[.12,y-.006,z+.025],.008);lineTube(p,accent,[.12,y,z],[-.12,y-.006,z+.025],.008);}
 }
 for(let i=0;i<6;i++)box(p,sole,.36,.017,.041,0,.012,-.15+i*.083,.004);
 if(spec.outfit==='football'){for(let side of [-1,1])for(let k=0;k<4;k++)cylinder(p,sole,side*.155,.011,-.10+k*.105,.033,.024,.030,10);for(let side of [-1,1]){const q=box(p,trim,.018,.040,.20,side*.215,.16,.045,.009);q.rotation.x=-.10;}}

}
function softTrouser(parent,material,spec){const N=30,S=24,positions=new Float32Array((N+1)*(S+1)*3),uv=[],ix=[];for(let j=0;j<=N;j++)for(let k=0;k<=S;k++){uv.push(k/S,j/N);if(j<N&&k<S){const i=j*(S+1)+k;ix.push(i,i+1,i+S+1,i+1,i+S+2,i+S+1);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);const q=mesh(parent,g,material);q.frustumCulled=false;q.userData.keep=true;const female=spec.silhouette==='feminine-block',round=isRound(spec),exp=round?.82:.43,thickness=spec.body?.legMass??1;
 function update(A,B,C){const path=new T.CatmullRomCurve3([A.clone().add(V(0,.06,0)),A.clone().lerp(B,.45),B.clone(),B.clone().lerp(C,.55),C.clone().add(V(0,.015,0))],false,'centripetal'),frames=path.computeFrenetFrames(N,false);
 for(let j=0;j<=N;j++){let t=j/N,P=path.getPointAt(t),w=(female?(.209-.024*Math.sin(Math.PI*t)):round?(.195-.035*t):(.23-.018*t))*thickness,d=w*(round?.92:1.04),end=Math.min(1,.4+t*18,.68+(1-t)*16);for(let k=0;k<=S;k++){let a=k/S*Math.PI*2,x=Math.cos(a),y=Math.sin(a),v=P.clone().addScaledVector(frames.normals[j],Math.sign(x)*Math.abs(x)**exp*w*end).addScaledVector(frames.binormals[j],Math.sign(y)*Math.abs(y)**exp*d*end),i=(j*(S+1)+k)*3;positions[i]=v.x;positions[i+1]=v.y;positions[i+2]=v.z;}}g.attributes.position.needsUpdate=true;g.computeVertexNormals();}return update;}
function setSeg(group,A,B){group.position.copy(A.clone().add(B).multiplyScalar(.5));group.quaternion.setFromUnitVectors(up,B.clone().sub(A).normalize());}
function ik(A,B,hint,l1,l2){const delta=B.clone().sub(A),d=clamp(delta.length(),Math.abs(l1-l2)+.001,l1+l2-.002),dir=delta.normalize();const end=A.clone().addScaledVector(dir,d);let pole=hint.clone().addScaledVector(dir,-hint.dot(dir));if(pole.lengthSq()<.0001)pole=V(0,0,-1).addScaledVector(dir,dir.z);pole.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));return {mid:A.clone().addScaledVector(dir,x).addScaledVector(pole,h),end};}
function combine(group){for(const node of [...group.children])if(node.isGroup&&!node.userData.dynamic)combine(node);const sets=new Map();for(const m of [...group.children])if(m.isMesh&&!m.isInstancedMesh&&!m.userData.keep&&!m.material.transparent&&!Array.isArray(m.material)){if(!sets.has(m.material))sets.set(m.material,[]);sets.get(m.material).push(m)}for(const [mat,list] of sets){if(list.length<3)continue;const pieces=list.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)}),g=mergeGeometries(pieces,false);pieces.forEach(x=>x.dispose());if(!g)continue;mesh(group,g,mat);for(const o of list)group.remove(o);}}
function sculptTorso(parent,skin,bodySpec={}){
 const g=new T.BoxGeometry(D.torsoW,D.torsoH,D.torsoD,64,64,24),p=g.attributes.position,colors=[],r=.075,hw=D.torsoW/2-r,hh=D.torsoH/2-r,hd=D.torsoD/2-r;const G=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),core=new T.Vector3(clamp(x,-hw,hw),clamp(y,-hh,hh),clamp(z,-hd,hd)),normal=new T.Vector3(x,y,z).sub(core).normalize();x=core.x+r*normal.x;y=core.y+r*normal.y;z=core.z+r*normal.z;
  // Torso taper and broad pec shape; use one continuous surface with shallow valleys.
  x*=(.89+.12*ease((y+.45)/.80))*(1+((bodySpec.waist??1)-1)*(1-ease((y+.45)/.7)));let f=ease((z-.13)/.16),relief=0,shade=1;
  if(f>.01){for(let sign of [-1,1]){const px=(x-sign*.233)/.232,py=(y-.228)/.166,pec=Math.abs(px)**2.5+Math.abs(py)**2.7;relief+=.052*G(x,y,sign*.233,.228,.226,.166)+.028*ease(clamp((1.25-pec)/1.25));relief+=.019*G(x,y,sign*.40,.30,.12,.16);
   for(let j=0;j<3;j++){const ax=(x-sign*.140)/.125,ay=(y+.018+j*.127)/.072;relief+=.021*G(x,y,sign*.140,-.018-j*.127,.127,.078)+.012*ease(clamp((1.20-(Math.abs(ax)**2.25+Math.abs(ay)**2.25))/1.20));}
   relief+=.035*G(x,y,sign*.31,-.14,.10,.22);}
   shade-=f*(.020*G(x,y,0,.16,.038,.20)+.008*G(x,y,0,-.20,.042,.22));
  }
  const back=ease((-z-.13)/.16);z-=back*.075*G(x,y,0,.19,.43,.27);
  p.setXYZ(i,x,y,z+relief*(bodySpec.pec??1)*f*ease((y+.44)/.12));colors.push(shade,shade,shade*.998);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();const m=skin.clone();m.vertexColors=true;const result=mesh(parent,g,m,0,.43,0);result.receiveShadow=false;return result;
}
function sculptLimb(p,m,w,h,d,upper=false){
 const g=new T.BoxGeometry(w,h,d,18,22,16),a=g.attributes.position,r=Math.min(w*.24,.095),hw=w/2-r,hh=h/2-r,hd=d/2-r;
 for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),c=new T.Vector3(clamp(x,-hw,hw),clamp(y,-hh,hh),clamp(z,-hd,hd)),n=new T.Vector3(x,y,z).sub(c).normalize();x=c.x+n.x*r;y=c.y+n.y*r;z=c.z+n.z*r;let t=(y+h/2)/h;let k=upper?.88+.14*Math.sin(t*Math.PI*.76)+.05*t:.80+.19*Math.sin(t*Math.PI*.74);x*=k;z*=k;z+=.027*Math.sin(t*Math.PI)*ease(z/d+.3);a.setXYZ(i,x,y,z);}
 g.computeVertexNormals();return mesh(p,g,m,0,-h/2,0);
}
function continuousArm(torso,material,a,foreMaterial){
 const S=18,N=18,positions=new Float32Array((N+1)*(S+1)*3),uv=[],indices=[];
 for(let j=0;j<=N;j++)for(let k=0;k<=S;k++){uv.push(k/S,j/N);if(j<N&&k<S){const l=j*(S+1)+k;indices.push(l,l+1,l+S+1,l+1,l+S+2,l+S+1);}}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);if(foreMaterial){const cut=9*S*6;geom.addGroup(0,cut,0);geom.addGroup(cut,indices.length-cut,1);}
 const surface=mesh(torso,geom,foreMaterial?[material,foreMaterial]:material);surface.userData.keep=true;surface.frustumCulled=false;surface.receiveShadow=false;a.upper.visible=false;a.fore.visible=false;
 function update(){
  const A=a.sh.position.clone(),u=down.clone().applyQuaternion(a.sh.quaternion),B=A.clone().addScaledVector(u,D.upper),q=a.sh.quaternion.clone().multiply(a.el.quaternion),d=down.clone().applyQuaternion(q),C=B.clone().addScaledVector(d,D.fore),curve=new T.CatmullRomCurve3([A.clone().addScaledVector(u,-.065).add(V(a.round?-a.sign*.045:0,0,0)),A.clone().addScaledVector(u,.18),B.clone().addScaledVector(u,-.055),B.clone().addScaledVector(d,.06),C.clone().addScaledVector(d,-.13),C.clone().addScaledVector(d,.055)],false,'centripetal'),frames=curve.computeFrenetFrames(N,false);
  for(let j=0;j<=N;j++){const t=j/N,P=curve.getPointAt(t),width=(.250+.020*Math.sin(t*Math.PI*1.5)-.037*ease((t-.54)/.46))*(a.mass??1)*Math.min(1,.03+t*16,.65+(1-t)*12),depth=width*.91;
   for(let k=0;k<=S;k++){const r=k/S*Math.PI*2,x=Math.cos(r),y=Math.sin(r),v=P.clone().addScaledVector(frames.normals[j],Math.sign(x)*Math.abs(x)**(a.round?.88:.42)*width).addScaledVector(frames.binormals[j],Math.sign(y)*Math.abs(y)**(a.round?.88:.42)*depth),i=(j*(S+1)+k)*3;positions[i]=v.x;positions[i+1]=v.y;positions[i+2]=v.z;}
  }
  geom.attributes.position.needsUpdate=true;geom.computeVertexNormals();
 }
 return update;
}
function tailoredTop(torso,material,armored,spec={}){const g=new T.BoxGeometry(D.torsoW,D.torsoH,D.torsoD,32,36,16),p=g.attributes.position,r=.052,hw=D.torsoW/2-r,hh=D.torsoH/2-r,hd=D.torsoD/2-r;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),c=new T.Vector3(clamp(x,-hw,hw),clamp(y,-hh,hh),clamp(z,-hd,hd)),n=new T.Vector3(x,y,z).sub(c).normalize();x=c.x+n.x*r;y=c.y+n.y*r;z=c.z+n.z*r;let waist=spec.body?.waist??1,fit=spec.training?1.055:spec.wardrobe==='doctor'?1.035:spec.outfit==='traveler'?.93:1;let taper=(.91+.09*ease((y+.45)/.75))*(1+(waist-1)*(1-ease((y+.45)/.75)));x*=taper*fit;let f=ease((Math.abs(z)-.07)/.24),fabric=armored?.003:spec.training?.009:.0045;z+=Math.sign(z)*f*(fabric*Math.sin(y*25+x*13)+fabric*.55*Math.sin(y*42-x*22));p.setXYZ(i,x,y,z);}g.computeVertexNormals();return mesh(torso,g,material,0,.43,0);}
function curvedFace(head,f,round=false){
 // Follow the true rounded head surface so a profile does not reveal a floating decal.
 const w=.65,h=.64,g=new T.PlaneGeometry(w,h,28,28),a=g.attributes.position,r=.17,hx=D.headW/2-r,hy=D.headH/2-r,hz=D.headD/2-r;
 for(let i=0;i<a.count;i++){const x=a.getX(i)*(round?.88:1),y=(a.getY(i)-.012)*(round?.88:1),dx=Math.max(0,Math.abs(x)-hx),dy=Math.max(0,Math.abs(y)-hy),z=(round?.35*Math.sqrt(Math.max(.0002,1-(x/.385)**2-(y/.365)**2)):hz+Math.sqrt(Math.max(.0002,r*r-dx*dx-dy*dy)))+.004;a.setXYZ(i,x,y,z);}g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({map:f.tex,transparent:true,depthWrite:false,roughness:.70,polygonOffset:true,polygonOffsetFactor:-2});return mesh(head,g,m,0,0,0,false);
}
function profiledGarment(torso,material,spec){
 const v=[],uv=[],ix=[],N=40,S=56,exp=isRound(spec)?.82:.50;
 for(let j=0;j<=N;j++){const y=j/N*.91,[w,d]=profileRadius(spec,y);
 for(let k=0;k<=S;k++){const a=k/S*2*Math.PI,c=Math.cos(a),sn=Math.sin(a),fold=1+.008*Math.sin(8*a+y*22)*Math.sin(j/N*Math.PI);
 v.push(Math.sign(c)*Math.abs(c)**exp*w*fold,y,Math.sign(sn)*Math.abs(sn)**exp*d*fold);uv.push(k/S,j/N);
 if(j<N&&k<S){const i=j*(S+1)+k;ix.push(i,i+S+1,i+1,i+1,i+S+1,i+S+2);}}}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);geom.computeVertexNormals();return mesh(torso,geom,material);
}
function frontZ(spec,x,y){const [w,d]=profileRadius(spec,y),e=isRound(spec)?.82:.50;return d*Math.pow(Math.max(.002,1-Math.pow(Math.abs(x)/w,2/e)),e/2)+.009;}
function garmentPath(torso,spec,material,xy,r=.012){return tube(torso,material,xy.map(([x,y])=>[x,y,frontZ(spec,x,y)]),r,20,8);}
function ribbon(torso,spec,material,points){const v=[],uv=[],ix=[],N=(points.length-1)*10,S=10;for(let i=0;i<=N;i++){let j=Math.min(points.length-2,Math.floor(i/10)),t=i/10-j;const [x,y,w]=points[j].map((a,k)=>lerp(a,points[j+1][k],t));for(let k=0;k<=S;k++){const xx=x+(k/S-.5)*w;v.push(xx,y,frontZ(spec,xx,y)+.017);uv.push(k/S,i/N);if(i<N&&k<S){const l=i*(S+1)+k;ix.push(l,l+1,l+S+1,l+1,l+S+2,l+S+1);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();let m=material.clone();m.side=T.DoubleSide;return mesh(torso,g,m);}
function plaid(color,accent){const tex=texture((c,n)=>{c.fillStyle=color;c.fillRect(0,0,n,n);for(let i=-128;i<n;i+=256){c.fillStyle='rgba(24,30,44,.60)';c.fillRect(i,0,87,n);c.fillRect(0,i,n,87);c.fillStyle=accent;c.fillRect(i+35,0,8,n);c.fillRect(0,i+35,n,8);c.fillStyle='rgba(30,24,29,.28)';c.fillRect(i+125,0,12,n);c.fillRect(0,i+125,n,12);}},512);return mat('#fff',{map:tex,roughness:.86,bumpMap:tactile(color,'canvas').bumpMap,bumpScale:.015});}
function colorsForRound(spec,i){return hairMaterial(new T.Color(spec.hair).multiplyScalar(.91+(i%4)*.035));}
function roundHair(head,spec){
 const m=hairMaterial(new T.Color(spec.hair),true),dark=hairMaterial(new T.Color(spec.hair).multiplyScalar(.86)),g=new T.Group();head.add(g);
 const v=[],uv=[],ix=[],N=32,S=56;
 for(let j=0;j<=N;j++)for(let k=0;k<=S;k++){const a=k/S*Math.PI*2,front=Math.sin(a),theta=j/N*(front>0?1.16+.16*Math.sin(a*2+.8):1.62+.24*-front);const r=1+.010*Math.sin(k*.6+j*.26);v.push(.403*r*Math.sin(theta)*Math.cos(a),.383*r*Math.cos(theta),.367*r*Math.sin(theta)*Math.sin(a));uv.push(k/S,j/N);if(j<N&&k<S){const i=j*(S+1)+k;ix.push(i,i+1,i+S+1,i+1,i+S+2,i+S+1);}}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);geom.computeVertexNormals();let cap=mesh(g,geom,m);cap.material.side=T.DoubleSide;
 const r=rng(475);if(spec.shape==='curls'){for(let row=0;row<4;row++)for(let i=0;i<15;i++){let a=i/15*6.28+row*.25,y=.36-row*.125+(r()-.5)*.035;if(row>=2&&Math.sin(a)>.25)continue;let rad=Math.sqrt(Math.max(.02,1-(y/.43)**2));const w=.080+r()*.027;const o=sphere(g,m,.37*rad*Math.cos(a),y,.35*rad*Math.sin(a),w,w*.96,w,20);o.rotation.z=r()*3;}}
 else if(spec.shape==='bob'){for(let i=0;i<14;i++){let a=i/14*6.28;if(Math.sin(a)>.55)continue;let x=Math.cos(a),z=Math.sin(a);lock(g,dark,[[x*.28,.24,z*.25],[x*.39,.06,z*.34],[x*.38,-.20,z*.35],[x*.35,-.33,z*.32]],[.07,.10,.085,.017],i+610);}}
 else if(spec.shape==='bun'){sphere(g,m,0,.40,-.10,.19,.21,.18,32);for(let i=0;i<9;i++){let a=i*.698;lock(g,dark,[[Math.cos(a)*.11,.34,-.1],[Math.cos(a)*.18,.48,-.10+Math.sin(a)*.16],[0,.60,-.10]],[.030,.048,.004],i+630);}}
 else{const swept=spec.shape==='sidepart';for(let i=0;i<16;i++){const a=(i+.3)/16*6.28,front=Math.sin(a),end=front>0?1.13+.13*Math.sin(a*2+.8):1.70,ar=a+(swept?.48:.17),P=(angle,theta)=>[.402*Math.sin(theta)*Math.cos(angle),.381*Math.cos(theta),.369*Math.sin(theta)*Math.sin(angle)];lock(g,colorsForRound(spec,i),[P(a,.27),P(a+.12,.55),P(ar,.84),P(ar,end-.065),P(ar,end)],[.012,.034,.040,.028,.002],i+650);}}
 return g;
}
function makeArticulatedHand(hand,skin,sign,scale=1,round=false){
 hand.scale.setScalar(scale);
 const palm=box(hand,skin,.31,.17,.263,0,-.105,0,round?.080:.055),digits=[];
 for(let i=0;i<4;i++){let x=(i-1.5)*.069,len=[.085,.104,.099,.075][i];const pivot=new T.Group();pivot.position.set(x,-.171,.018);hand.add(pivot);box(pivot,skin,.058,len*.61,.078,0,-len*.29,0,.020);const tip=new T.Group();tip.position.y=-len*.56;pivot.add(tip);box(tip,skin,.053,len*.53,.073,0,-len*.22,0,.019);digits.push({pivot,tip,index:i});}
 const thumb=new T.Group();thumb.position.set(-sign*.143,-.084,.03);thumb.rotation.z=sign*.50;hand.add(thumb);box(thumb,skin,.074,.119,.09,0,-.044,0,.031);const thumbTip=new T.Group();thumbTip.position.y=-.08;thumb.add(thumbTip);box(thumbTip,skin,.064,.067,.075,0,-.022,0,.025);
 function pose(action,t){const gripping=['hold','inspect','reach'].includes(action),point=action==='point',wide=['startled','shout','argue','celebrate','wave'].includes(action);for(const d of digits){let curl=point?(d.index===1?.07:.88):gripping?.78:wide?.05:action==='grieve'||action==='injured'?.12:.19;d.pivot.rotation.x=-curl;d.pivot.rotation.z=(d.index-1.5)*(wide?.065:.018);d.tip.rotation.x=-curl*.60;}thumb.rotation.x=gripping?-.50:-.14;thumbTip.rotation.x=gripping?-.50:-.16;}
 pose('idle',0);return {palm,pose};
}
export function createProActor(input='leon',override,storySpec){const orig=storySpec?{...storySpec}:cast[input];if(!orig)throw Error('Unknown Pro actor '+input+'; define a story character');const selected=cast[override],donor=selected&&((fitFamily(orig)==='classic-pro'&&fitFamily(selected)==='classic-pro')||fitFamily(orig)===fitFamily(selected))?selected:orig,spec={...orig,outfit:donor.outfit,top:donor.top,accent:donor.accent,pants:donor.pants,shoes:donor.shoes};const wardrobe={doctor:{outfit:'coach',top:'#e9eeea',accent:'#8da8ae',pants:'#667d81',shoes:'#d4dcd7'},patient:{outfit:'coach',top:'#8ebac1',accent:'#d7e7e6',pants:'#709da7',shoes:'#b7c9c8'},mourning:{outfit:'coach',top:'#252a36',accent:'#414654',pants:'#292d36',shoes:'#22252d'},warmup:{outfit:'box-red',top:'#a6242b',accent:'#e8d5a6',pants:'#4a6280',shoes:'#e3d9c5',training:true}}[override];if(wardrobe)Object.assign(spec,wardrobe,{wardrobe:override});if(spec.outfit==='football'){const kit=spec.kit??({rio:['#176f70','#e7e5cd','#204f56','12'],ivan:['#a63e37','#f2d8bd','#4b222c','7'],coach:['#176f70','#e7e5cd','#204f56','4'],alya:['#176f70','#e7e5cd','#204f56','19'],leon:['#176f70','#e7e5cd','#204f56','10'],guard:['#a63e37','#f2d8bd','#4b222c','5'],regent:['#a63e37','#f2d8bd','#4b222c','9']}[input]??['#176f70','#e7e5cd','#204f56','12']);[spec.top,spec.accent,spec.pants,spec.number]=kit;}const boxer=spec.outfit.startsWith('box-'),royal=spec.outfit==='royal',armor=spec.outfit==='armor',football=spec.outfit==='football',round=isRound(spec),school=isSchool(spec),profiled=round||spec.silhouette==='feminine-block',root=new T.Group();root.name='pro-'+input;root.scale.set(spec.build,spec.height,spec.build);const hip=new T.Group();hip.userData.dynamic=true;root.add(hip);const torso=new T.Group();torso.userData.dynamic=true;hip.add(torso);
 const skin=tactile(spec.skin,'skin',{roughness:round?.69:.53}),top=spec.outfit==='round-plaid'?plaid(spec.top,spec.accent):tactile(spec.top,school?'canvas':boxer?'satin':armor?'leather':football?'satin':'knit'),pants=tactile(spec.pants,boxer||football?'satin':armor?'leather':'canvas'),accent=tactile(spec.accent,armor||royal?'leather':'knit',{metalness:royal||armor?.64:0});const dark=mat('#27313b',{roughness:.6}),gold=new T.MeshPhysicalMaterial({color:'#d6ad57',metalness:.78,roughness:.32,clearcoat:.13});const body=profiled?profiledGarment(torso,top,spec):boxer&&!spec.training?sculptTorso(torso,skin,spec.body):tailoredTop(torso,top,royal||armor,spec);
 if(!profiled&&spec.body?.torsoWide)body.scale.x=spec.body.torsoWide;
 if(!profiled&&spec.body?.torsoDepth)body.scale.z=spec.body.torsoDepth;
 if(school||round){const feminine=spec.silhouette==='feminine-block',w=feminine?.73:round?.70:.93,depth=feminine?.51:round?.46:.60;
 box(hip,pants,w,.19,depth,0,-.045,0,round?.085:.05);}

 if(boxer&&!spec.training){box(torso,pants,D.torsoW*.94,.155,D.torsoD*1.17,0,.035,0,.028);box(torso,accent,D.torsoW*.94,.026,D.torsoD*1.172,0,.103,0,.009);for(let sign of [-1,1]){const points=[[sign*.40,.09,.358],[sign*.43,.028,.358],[sign*.39,-.035,.358]];tube(torso,accent,points,.006,12,6);}const badgeTex=texture((c,n)=>{c.fillStyle=spec.pants;c.fillRect(0,0,n,n);c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.round(n*.29)+'px Arial';c.fillStyle=spec.accent;c.fillText('QUAY',n/2,n/2);},256);mesh(torso,new T.PlaneGeometry(.25,.092),mat('#fff',{map:badgeTex}),0,.036,.365,false);}
 else if(school||round){
 const ink=mat(spec.accent),white=mat('#f2edde'),tie=mat('#873b46');
 if(spec.outfit==='school-sailor'){
  for(const side of [-1,1]){ribbon(torso,spec,ink,[[side*.19,.87,.19],[side*.25,.76,.22],[side*.13,.61,.13],[side*.025,.49,.05]]);garmentPath(torso,spec,white,[[side*.19,.88],[side*.29,.77],[side*.18,.65],[side*.035,.50]],.009);}
  ribbon(torso,spec,tie,[[0,.59,.12],[0,.50,.085],[-.09,.40,.055]]);ribbon(torso,spec,tie,[[0,.59,.12],[0,.50,.085],[.09,.40,.055]]);
  box(torso,pants,.69,.07,.52,0,.025,0,.028);
 }else if(school){const shirt=tactile(spec.top,'canvas');for(const side of [-1,1]){const a=box(torso,shirt,.23,.16,.036,side*.10,.80,.305,.019);a.rotation.z=side*.32;}
  const knot=box(torso,tie,.10,.10,.03,0,.735,.330,.01);knot.rotation.z=.785;const strip=box(torso,tie,.08,.49,.035,0,.435,.33,.012);strip.rotation.z=-.025;box(torso,pants,.92,.052,.61,0,.02,0,.02);
 }else{
  const collar=mesh(torso,new T.TorusGeometry(.198,.034,12,40),spec.outfit==='round-hoodie'?top:ink,0,.875,0);collar.rotation.x=Math.PI/2;
  if(spec.outfit==='round-hoodie'){sphere(torso,top,0,.80,-.25,.27,.19,.15,28);for(const sign of [-1,1])garmentPath(torso,spec,white,[[sign*.115,.83],[sign*.10,.69],[sign*.14,.56]],.010);for(const sign of [-1,1])garmentPath(torso,spec,top,[[sign*.17,.29],[sign*.26,.23],[sign*.24,.15]],.013);}
  else if(spec.outfit==='round-cardigan'){ribbon(torso,spec,white,[[0,.87,.28],[0,.60,.25],[0,.27,.20],[0,.04,.20]]);for(const sign of [-1,1])garmentPath(torso,spec,ink,[[sign*.15,.84],[sign*.14,.54],[sign*.12,.08]],.012);for(let i=0;i<4;i++)sphere(torso,ink,.11,.20+i*.13,frontZ(spec,.11,.20+i*.13)+.015,.017,.017,.012,12);}
  else if(spec.outfit==='round-plaid'){garmentPath(torso,spec,ink,[[0,.84],[0,.49],[0,.08]],.008);for(let i=0;i<5;i++)sphere(torso,ink,0,.15+i*.14,frontZ(spec,0,.15+i*.14)+.008,.016,.016,.010,12);}
  else{for(let i=0;i<11;i++){const a=i/10*Math.PI;let x=-.21*Math.cos(a),y=.79-.09*Math.sin(a);sphere(torso,ink,x,y,frontZ(spec,x,y)+.012,.025,.025,.021,12);}}
 }}
 else {box(torso,football?pants:accent,D.torsoW*.92,.055,D.torsoD*(football?.94:1.045),0,.012,0,.016);if(football){
 const jersey=texture((c,n)=>{c.fillStyle=spec.top;c.fillRect(0,0,n,n);c.fillStyle=spec.accent;for(let i=0;i<3;i++)c.fillRect(0,n*(.19+i*.23),n,n*.10);c.fillStyle='#193b40';c.fillRect(0,0,n,n*.07);c.fillStyle='#f4eedd';c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.round(n*.34)+'px Arial';c.strokeStyle='#143b40';c.lineWidth=n*.015;c.strokeText(spec.number??'12',n/2,n*.43);c.fillText(spec.number??'12',n/2,n*.43);},1024);
 const panel=top.clone();panel.map=jersey;panel.color.set('#fff');panel.bumpScale=.006;body.material=[top,top,top,top,panel,panel];}
 else if(royal||armor){box(torso,tactile('#25354a','leather',{roughness:.45,metalness:.44}),.92,.77,.10,0,.47,.27,.05);for(let s of [-1,1]){box(torso,gold,.04,.72,.028,s*.38,.47,.337,.010);box(torso,gold,.78,.037,.035,0,.12,.34,.01);}const emblem=mesh(torso,new T.OctahedronGeometry(.13,0),gold,0,.55,.375);emblem.scale.set(1.1,1.2,.29);for(let k=0;k<2;k++){const y=.38+k*.29;for(let sign of [-1,1])tube(torso,gold,[[sign*.08,y,.352],[sign*.19,y+.04,.353],[sign*.28,y-.01,.353],[sign*.33,y+.06,.353]],.013,16,7);}for(let i=0;i<4;i++)sphere(torso,gold,(i-1.5)*.17,.78,.333,.035,.035,.022,12);
 if(royal){const cape=tactile('#792e43','satin');box(torso,cape,1.04,1.30,.10,0,.26,-.33,.055);box(torso,accent,1.08,.12,.16,0,.87,-.27,.04);}}
 else {box(torso,dark,.025,.79,.025,0,.44,.292,.005);box(torso,accent,.052,.073,.036,0,.68,.305,.01);for(let sign of [-1,1]){box(torso,top,.32,.17,.025,sign*.24,.25,.292,.027);box(torso,accent,.035,.18,.024,sign*.35,.26,.31,.005).rotation.z=sign*.5;}}}
 if(spec.wardrobe==='doctor'){const teal=mat('#1b5d67'),silver=mat('#a8b9bc',{metalness:.76,roughness:.32});box(torso,teal,.24,.76,.035,0,.48,.318,.012);for(let sign of [-1,1]){const lapel=box(torso,mat('#f5f4ef'),.13,.36,.026,sign*.15,.72,.347,.005);lapel.rotation.z=sign*.27;}tube(torso,mat('#303842'),[[-.18,.87,.22],[-.25,.63,.34],[-.15,.45,.36],[.04,.49,.36],[.12,.69,.35],[.17,.87,.22]],.018,28,8);sphere(torso,silver,.04,.49,.378,.052,.052,.020,12);box(torso,mat('#f7f7f3'),.17,.11,.018,.27,.64,.347,.005);box(torso,teal,.13,.045,.022,.27,.64,.358,.002);}
 if(spec.wardrobe==='mourning'){box(torso,mat('#e1dfd6'),.20,.65,.033,0,.54,.323,.005);const tie=box(torso,mat('#111a27'),.073,.48,.033,0,.49,.352,.008);box(torso,mat('#111a27'),.105,.105,.038,0,.76,.351,.01);for(let sign of [-1,1]){let q=box(torso,mat('#39414c'),.14,.42,.03,sign*.16,.67,.353,.006);q.rotation.z=sign*.22;}}
 if(spec.training){const hood=tactile('#70212b','knit');box(torso,hood,.60,.19,.26,0,.85,-.25,.08);for(let sign of [-1,1])tube(torso,mat('#e8d5a6'),[[sign*.14,.84,.325],[sign*.12,.62,.36],[sign*.17,.55,.36]],.010,14,8);}

 if(spec.training){
  const knit=tactile('#7a222b','knit',{roughness:.83});let hoodG=new T.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*.73);const hood=mesh(torso,hoodG,knit,0,.88,-.265);hood.scale.set(.32,.23,.16);hood.rotation.x=1.34;
  box(torso,knit,.86,.085,.63,0,.01,0,.024);box(torso,knit,.49,.19,.06,0,.20,.333,.045);
  for(let sign of [-1,1]){tube(torso,mat('#b89580'),[[sign*.14,.26,.364],[sign*.23,.19,.368],[sign*.21,.12,.365]],.006,12,6);stitch(torso,mat('#c7b59b'),[[sign*.27,.03,.332],[sign*.27,.34,.332],[sign*.32,.60,.332]],{step:.040,length:.016,radius:.0026});}
 }
 if(spec.wardrobe==='doctor'){
  const coat=tactile('#e5eae7','canvas',{roughness:.81});for(let sign of [-1,1]){const panel=box(torso,coat,.31,.42,.61,sign*.31,-.144,.0,.045);panel.rotation.z=sign*.055;box(torso,coat,.205,.16,.035,sign*.28,.27,.353,.027);stitch(torso,mat('#aebabb'),[[sign*.17,.075,.356],[sign*.17,.45,.356],[sign*.14,.74,.356]],{step:.032,length:.014,radius:.0028});}
 }
 if(spec.wardrobe==='mourning'){for(let sign of [-1,1]){const jacket=tactile('#2a2e39','canvas',{roughness:.79});box(torso,jacket,.23,.29,.57,sign*.34,-.10,0,.032);stitch(torso,mat('#525a65'),[[sign*.28,.16,.331],[sign*.38,.40,.331],[sign*.40,.74,.331]],{step:.038,length:.014,radius:.002});box(torso,mat('#474e5d'),.18,.035,.031,sign*.26,.25,.353,.009);}for(let j=0;j<3;j++)sphere(torso,mat('#495161',{metalness:.2}),0,.14+j*.10,.361,.016,.016,.010,10);}
 if(spec.outfit==='traveler'){const belt=tactile('#2c2d37','leather',{roughness:.64});box(torso,belt,.93,.081,.65,0,.02,0,.022);box(torso,mat('#d9bc72',{metalness:.52,roughness:.4}),.17,.090,.040,0,.02,.345,.022);box(torso,mat('#30313b'),.105,.052,.043,0,.02,.367,.008);for(let sign of [-1,1])stitch(torso,mat('#b7656a'),[[sign*.40,.09,.305],[sign*.42,.40,.31],[sign*.36,.70,.30]],{step:.032,length:.015,radius:.0028});}
 if(royal){const cape=tactile('#6d2f4b','satin',{roughness:.52});const g=new T.PlaneGeometry(1.30,1.47,16,24),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),u=(y+.735)/1.47;p.setXYZ(i,x*(1.22-.30*u),y,-.04*Math.sin(x*15)*(1-u));}g.computeVertexNormals();cape.side=T.DoubleSide;mesh(torso,g,cape,0,.17,-.405);for(let sign of [-1,1]){sphere(torso,gold,sign*.37,.77,.365,.06,.06,.025,14);tube(torso,gold,[[sign*.36,.74,.371],[sign*.16,.57,.374],[0,.48,.379]],.013,18,8);}}
 if(royal){
  const cloth=tactile('#6a193c','satin',{roughness:.55}),purple=tactile('#32244d','knit'),fur=tactile('#eee0c7','knit',{roughness:.88}),metal=tactile('#b98a37','metal',{metalness:.70,roughness:.36});
  // Full separate velvet overcoat with embroidered front panels, gold braid and fur collar.
  for(const side of [-1,1]){
   const panel=box(torso,cloth,.33,.96,.72,side*.405,.38,-.018,.09);panel.rotation.z=side*.055;
   box(torso,purple,.17,.78,.08,side*.34,.42,.383,.035).rotation.z=side*.08;
   tube(torso,metal,[[side*.46,.84,.36],[side*.37,.70,.43],[side*.29,.48,.45],[side*.37,.13,.43]],.020,24,9);
   for(let j=0;j<5;j++){let y=.19+j*.137;sphere(torso,gold,side*.24,y,.448,.039,.032,.018,14);}
   const ep=box(torso,fur,.44,.16,.50,side*.51,.855,-.03,.075);ep.rotation.z=side*-.10;
   for(let j=0;j<7;j++)tube(torso,gold,[[side*(.34+j*.055),.87,.25],[side*(.34+j*.055),.76,.29],[side*(.34+j*.055),.70,.28]],.010,9,6);
  }
  const collar=mesh(torso,new T.TorusGeometry(.31,.087,12,40),fur,0,.88,.015);collar.rotation.x=Math.PI/2;
  box(torso,metal,1.18,.13,.78,0,.055,0,.04);
  const badge=mesh(torso,new T.OctahedronGeometry(.10,0),mat('#9d263f',{metalness:.24,roughness:.22}),0,.60,.47);badge.scale.z=.30;
  const chain=[];for(let i=0;i<=24;i++){const u=i/24;chain.push([(u-.5)*.79,.81-.28*Math.sin(u*Math.PI),.386+.08*Math.sin(u*Math.PI)]);}tube(torso,gold,chain,.024,32,8);
  for(let i=0;i<15;i++){let u=i/14;const link=mesh(torso,new T.TorusGeometry(.035,.009,7,15),gold,(u-.5)*.79,.81-.28*Math.sin(u*Math.PI),.40+.08*Math.sin(u*Math.PI));link.rotation.y=(i%2)*.85;}
 }
 if(armor){
  const steel=tactile('#263348','metal',{metalness:.76,roughness:.4});for(let sign of [-1,1]){box(torso,steel,.25,.43,.72,sign*.43,.27,0,.055);for(let j=0;j<3;j++){box(torso,gold,.20,.028,.048,sign*.43,.13+j*.13,.376,.008);}}
  box(torso,gold,1.02,.10,.69,0,.055,0,.028);
 }
 box(torso,skin,profiled?.31:.45,.13,profiled?.30:.46,0,.91,0,.06).receiveShadow=false;
 const headPivot=new T.Group();headPivot.userData.dynamic=true;headPivot.position.y=.98;torso.add(headPivot);const head=new T.Group();head.position.y=.30;headPivot.add(head);if(spec.headShape)head.scale.set(...spec.headShape);if(round)sphere(head,skin,0,0,0,.385,.365,.35,48).receiveShadow=false;else box(head,skin,D.headW,D.headH,D.headD,0,0,0,.17).receiveShadow=false;const f=faceMap(spec),face=curvedFace(head,f,round);if(!armor&&!spec.cap)(round?roundHair:hair)(head,spec);if(spec.face?.feature==='glasses'){const frame=mat('#343840',{metalness:.35,roughness:.45});for(let sign of [-1,1]){const x=sign*.125;const ring=mesh(head,new T.TorusGeometry(.095,.009,8,26),frame,x,.048,D.headD/2+.024);ring.scale.y=.80;}lineTube(head,frame,[-.030,.059,D.headD/2+.025],[.030,.059,D.headD/2+.025],.009);for(let sign of [-1,1])lineTube(head,frame,[sign*.22,.06,D.headD/2+.01],[sign*.36,.065,.056],.009);}if(royal){const beard=tactile(spec.hair,'canvas',{roughness:.64});for(let i=0;i<9;i++){let x=(i-4)*.062;lock(head,hairMaterial(new T.Color(spec.hair).multiplyScalar(.88+(i%3)*.11)),[[x,-.15,.325],[x*1.05,-.245,.36],[x*.84,-.33,.37],[x*.60,-.43+Math.abs(x)*.32,.28]],[.036,.062,.048,.005],i+501);}for(let sign of [-1,1])lock(head,hairMaterial(new T.Color(spec.hair)),[[sign*.026,-.09,.36],[sign*.112,-.112,.375],[sign*.179,-.153,.347]],[.018,.048,.004],590+sign);}
 if(spec.cap){
 const capMat=tactile(spec.cap,'knit',{roughness:.82});cylinder(head,capMat,0,.365,0,.397,.417,.20,40);const brim=mesh(head,new T.TorusGeometry(.38,.036,10,40),capMat,0,.255,0);brim.rotation.x=Math.PI/2;
 }
 if(armor){
  const helm=tactile('#243349','metal',{metalness:.82,roughness:.34}),brass=tactile('#bf9c59','metal',{metalness:.75,roughness:.35}),black=mat('#13171e');
  box(head,helm,.87,.81,.82,0,.04,0,.13);box(head,black,.63,.142,.048,0,.075,.418,.025);
  for(let side of [-1,1]){box(head,brass,.045,.74,.064,side*.34,.04,.414,.015);for(let j=0;j<4;j++)box(head,black,.025,.086,.039,side*(.07+j*.07),-.16,.428,.008);}
  box(head,brass,.72,.049,.06,0,.183,.433,.012);box(head,brass,.72,.039,.06,0,-.02,.432,.012);box(head,brass,.07,.64,.064,0,.015,.437,.015);
  const crest=mesh(head,new T.SphereGeometry(1,20,12),tactile('#5c244b','satin'),0,.49,-.03);crest.scale.set(.092,.16,.36);
 }
 if(royal){const crown=new T.Group();head.add(crown);cylinder(crown,gold,0,.44,0,.455,.425,.105,36);cylinder(crown,gold,0,.398,0,.447,.438,.028,36);for(let i=0;i<8;i++){let a=i/8*6.283,x=Math.cos(a)*.417,z=Math.sin(a)*.417;const shape=new T.Shape();shape.moveTo(-.14,0);shape.lineTo(-.115,.14);shape.quadraticCurveTo(-.105,.22,0,.30);shape.quadraticCurveTo(.105,.22,.115,.14);shape.lineTo(.14,0);shape.closePath();const q=mesh(crown,new T.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.016,bevelSegments:2}),gold,x,.425,z);q.rotation.y=Math.PI/2-a;const gem=mesh(crown,new T.OctahedronGeometry(.073),mat(i%2?'#a22046':'#426ea2',{metalness:.28,roughness:.19}),x*1.12,.51,z*1.12);gem.rotation.y=Math.PI/2-a;for(let j=0;j<3;j++)sphere(crown,gold,Math.cos(a+.14*(j-1))*.455,.422,Math.sin(a+.14*(j-1))*.455,.021,.021,.021,10);}
 const velvet=mesh(crown,new T.SphereGeometry(1,32,20),tactile('#69223b','satin'),0,.455,0);velvet.scale.set(.37,.19,.37);}
 // Surface-bound beads, streaks and tear highlights visible in closeups.
 const wetM=new T.MeshPhysicalMaterial({color:'#a9c9d5',transparent:true,opacity:.52,roughness:.15,metalness:.02,clearcoat:1,clearcoatRoughness:.10,depthWrite:false});
 const droplets=[];for(let i=0;i<14;i++){let sign=i%2?1:-1,row=Math.floor(i/2),q=sphere(head,wetM,sign*(.26+.018*(row%3)),.21-row*.051,.33,.014+.002*(i%3),.025+.006*(i%2),.009,12);q.castShadow=false;q.receiveShadow=false;q.visible=false;q.userData.keep=true;droplets.push(q);}
 const chestDrops=[];if(boxer&&!spec.training)for(let i=0;i<14;i++){let x=(i%2?1:-1)*(.12+(i%3)*.095),q=sphere(torso,wetM,x,.70-Math.floor(i/2)*.081,.34+.035*(i%2),.012,.02,.008,10);q.castShadow=false;q.visible=false;q.userData.keep=true;chestDrops.push(q);}
 const tears=[-1,1].map(sign=>{const q=sphere(head,wetM,sign*.14,-.14,.355,.016,.070,.010,14);q.castShadow=false;q.receiveShadow=false;q.visible=false;q.userData.keep=true;return q;});
 function wetFace(t,sweat=0,tear=0){for(let i=0;i<droplets.length;i++){let q=droplets[i],row=Math.floor(i/2);q.visible=sweat>(i%7)/7+.18&&i<10;q.position.y=.21-row*.046-(t*.075+i*.037)%(.10);q.scale.set(.010+.002*(i%3),.016+.006*Math.sin(t*5+i)**2,.006);}for(let i=0;i<chestDrops.length;i++){const q=chestDrops[i];q.visible=sweat>(i%7)/7+.20&&i<8;q.position.y=.77-Math.floor(i/2)*.089-(t*.045+i*.04)%(.08);}for(let i=0;i<tears.length;i++){let q=tears[i];q.visible=tear>.12;q.position.y=-.13-(t*.16+i*.05)%(.13);q.scale.set(.012,.026+tear*.038,.007);}}
const arms=[];for(let sign of [-1,1]){const sh=new T.Group();sh.userData.dynamic=true;sh.position.set(sign*D.shoulder*(spec.body?.shoulder??1),.79,0);torso.add(sh);const upper=sculptLimb(sh,boxer&&!spec.training?skin:top,D.armW,D.upper+.035,D.armW*.92,true);if(profiled||school){let radius=.25*(spec.body?.armMass??1);sphere(sh,top,-sign*(round?.080:.065),-.058,0,radius*(round?1.04:1.12),radius*.80,radius*.99,24);}if(!school&&!round&&!boxer&&!football&&spec.outfit!=='traveler'&&spec.outfit!=='coach'){box(sh,accent,D.armW*1.02,.055,D.armW*.91,0,-D.upper+.035,0,.017);if(armor||royal){box(sh,tactile('#29364b','leather',{metalness:.48,roughness:.4}),.53,.30,.46,0,-.10,0,.078);box(sh,gold,.53,.035,.46,0,-.245,0,.016);}}
 const el=new T.Group();el.userData.dynamic=true;el.position.y=-D.upper;sh.add(el);const fore=sculptLimb(el,boxer&&!spec.training?skin:top,D.armW*.93,D.fore+.035,D.armW*.88,false);const hand=new T.Group();hand.userData.dynamic=true;hand.position.y=-D.fore;el.add(hand);const held=boxer?makeGlove(hand,spec.top,spec.accent,sign):null;const fingers=held?null:makeArticulatedHand(hand,skin,sign,spec.body?.handSize??(royal?1.02:football?.86:.82),round),palm=held?held.center:fingers.palm;if(!school&&!round&&!boxer&&!football&&spec.outfit!=='traveler')box(el,accent,.43,.055,.39,0,-D.fore+.02,0,.015);if(royal){const sleeve=tactile('#701c3e','satin');box(sh,sleeve,.53,.44,.49,0,-.23,0,.09);box(el,sleeve,.48,.40,.44,0,-.20,0,.07);box(el,gold,.485,.072,.45,0,-.352,0,.024);box(el,tactile('#eee0c7','knit'),.49,.075,.45,0,-.415,0,.025);}
 const arm={sign,sh,el,hand,center:palm,glove:held,upper,fore,fingers,mass:spec.body?.armMass??1,round};if(school||round||boxer||football||spec.outfit==='coach'||spec.outfit==='traveler')arm.updateSurface=continuousArm(torso,boxer&&!spec.training?skin:top,arm,football||spec.outfit==='traveler'||spec.outfit==='school-sailor'||spec.outfit==='round-knit'?skin:undefined);arms.push(arm);}
 const legLength=spec.body?.legLength??1,hipHeight=D.hip+(legLength-1)*(D.thigh+D.shin),thighLength=D.thigh*legLength,shinLength=D.shin*legLength;const legs=[];for(let sign of [-1,1]){let thigh=new T.Group(),shin=new T.Group(),foot=new T.Group();thigh.userData.dynamic=shin.userData.dynamic=foot.userData.dynamic=true;root.add(thigh,shin,foot);const legCloth=box(thigh,pants,.455,D.thigh+.065,.51,0,0,0,round?.19:profiled?.085:.045);legCloth.scale.x=spec.body?.legMass??1;legCloth.scale.z=spec.body?.legMass??1;if(boxer){const g=legCloth.geometry.clone(),p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),f=ease((z-.07)/.17);p.setZ(j,z+f*(.012*Math.sin(y*32+x*14)+.008*Math.sin(y*51-x*23)));}g.computeVertexNormals();legCloth.geometry=g;}if(boxer||football){box(thigh,accent,.065,D.thigh*.90,.020,sign*.17,0,.242,.011);if(boxer)box(thigh,accent,.44,.041,.51,0,-D.thigh*.45,0,.012);else box(thigh,accent,.40,.025,.47,0,-D.thigh*.45,0,.008);}const calf=box(shin,boxer||football?skin:pants,.405,D.shin+.044,.41,0,0,0,round?.17:profiled?.085:.055);if(profiled){calf.scale.x=spec.body?.legMass??1;calf.scale.z=spec.body?.legMass??1;}if(boxer||football)box(shin,accent,.409,.072,.428,0,-D.shin*.30,0,.021);if(armor){box(shin,gold,.055,.35,.023,sign*.135,0,.214,.008);}boot(foot,spec,boxer,armor);if(round||spec.silhouette==='feminine-block'){foot.scale.x=.79;foot.scale.z=.89;}const update=school||round?softTrouser(root,pants,spec):null;if(update){thigh.visible=false;shin.visible=false;}legs.push({sign,thigh,shin,foot,update});}
 let last={};
 function armLocal(a,target,hint=V(a.sign*.85,-.8,-.1)){const A=a.sh.position.clone(),centerOffset=a.glove?D.gloveCenter:.10,res=ik(A,target,hint,D.upper,D.fore+centerOffset);a.sh.quaternion.setFromUnitVectors(down,res.mid.clone().sub(A).normalize());const worldQ=new T.Quaternion().setFromUnitVectors(down,res.end.clone().sub(res.mid).normalize());a.el.quaternion.copy(a.sh.quaternion.clone().invert().multiply(worldQ));a.hand.quaternion.identity();}
 function handWorld(side,point,hint){const a=arms.find(x=>x.sign===side);root.updateMatrixWorld(true);armLocal(a,torso.worldToLocal(new T.Vector3(...point)),hint?new T.Vector3(...hint):undefined);a.updateSurface?.();root.updateMatrixWorld(true);return a.center.getWorldPosition(new T.Vector3());}
 function pose(t,{action='idle',expression='neutral',look=0,mouth=0,blink=0,phase=0,stance=0,lean=0,guard=boxer,kick=0,celebrate=0,sweat=0,tear=0,recoil=0,effort=0,headTilt=0,headNod=0,sideLean=0,drop=0,armTargets=null,seatOffset=0,footTargets=null,hipOffset=null,handModes=null,headYaw=0,torsoYaw=0}={}){
 const moving=['walk','run','dash'].includes(action),fast=action!=='walk'&&moving,frequency=fast?2.25:1.35,cy=(t*frequency+phase)%1,clinch=action==='guard'||action==='spar'||guard,breath=Math.sin(t*(effort>0?8.6:4.0)),baseBob=moving?-.055+.025*(1-Math.cos(cy*4*Math.PI)):clinch?-.032+.028*breath:effort*.012*breath;
 const groundSit=action==='sitGround',injured=action==='injured',crouch=['kneel','crouch','sit','grieve','injured','sitGround'].includes(action),fallen=action==='fallen',rise=action==='rise',low=groundSit?.53:injured?.34*ease(t/.44):crouch?.29:rise?.28*(1-ease(t/.85)):0,bob=baseBob-low-drop;
 hip.position.set(hipOffset?.[0]??0,hipHeight+bob+(hipOffset?.[1]??0),hipOffset?.[2]??0);
 const punchBeat=action==='spar'?Math.sin(t*10):0,twist=clinch?.08*Math.sin(t*7)+punchBeat*.1:moving?.09*Math.sin(cy*6.28):action==='argue'?.10*Math.sin(t*5):0;
 torso.rotation.set(lean+(injured?.29*ease(t/.42):fast?.16:crouch?.16:0)-recoil*.23,twist+torsoYaw+recoil*.17,sideLean+(clinch?.055*Math.sin(t*6):0)+recoil*.18);
 headPivot.rotation.set((clinch?.055:-.015)+headNod+(crouch?.24:0)+recoil*-.31,look*.40+headYaw+recoil*.25,headTilt+(clinch?.055*Math.sin(t*5):0)+recoil*.24);f.draw(expression,blink,mouth,look);wetFace(t,sweat,tear);
 for(const l of legs){let z=clinch?l.sign*.18:0,lift=0;const k=(cy+(l.sign>0?.5:0))%1;if(moving){const stride=fast?.49:.31;if(k<.60)z=lerp(stride,-stride,k/.60);else{let u=(k-.60)/.40;z=lerp(-stride,stride,ease(u));lift=(fast?.28:.14)*Math.sin(u*Math.PI);}}if(groundSit){z=.52+l.sign*.045;lift=.015;}else if(injured){let u=ease(t/.44);z=l.sign<0?.56*u:-.25*u;}else if(action==='sit'&&seatOffset){z=.40+l.sign*.04;lift=-seatOffset;}else if(crouch||rise){z+=l.sign*.09+.18*low/.29;}if(kick&&l.sign===1){z+=.73*kick;lift+=.31*kick;}let x=l.sign*(clinch?.29:crouch?.27:spec.silhouette==='feminine-block'?.19:round?.20:.23);const explicit=footTargets?.[l.sign<0?'left':'right'];if(explicit){x=explicit[0];lift=explicit[1];z=explicit[2];}const hipX=l.sign*(clinch?.29:crouch?.27:spec.silhouette==='feminine-block'?.19:round?.20:.23),A=V(hipX+(hipOffset?.[0]??0),hipHeight+bob+(hipOffset?.[1]??0),hipOffset?.[2]??0),B=V(x,.145+lift,z),o=ik(A,B,V(0,0,1),thighLength,shinLength);setSeg(l.thigh,A,o.mid);setSeg(l.shin,o.mid,o.end);l.update?.(A,o.mid,V(o.end.x,o.end.y+.02,o.end.z));if(seatOffset){l.foot.position.set(o.end.x,o.end.y-.145,o.end.z);}else l.foot.position.set(x,lift,z);l.foot.rotation.x=explicit?.[3]??(-.17*kick*(l.sign===1?1:0));l.foot.rotation.y=explicit?.[4]??0;}
 for(const a of arms){const s=a.sign;let target=null;
  if(armTargets?.[s<0?'left':'right'])target=V(...armTargets[s<0?'left':'right']);
  else if(action==='fallen')target=V(s*.77,.20,.22);
  else if(action==='grieve')target=V(s*.40,.02+.05*breath,.46);
  else if(action==='injured'){const u=ease(t/.44);target=s<0?V(-.66-.13*(1-u),.07-.32*u,.58*u):V(.64,.12-.24*u,.44*u);}
  else if(action==='wipe')target=s<0?V(-.34,.99,.39):V(.74,.15,.16);
  else if(action==='hug')target=V(s*.72,.12,.16);
  else if(action==='crouch'||action==='kneel'||action==='sit'||action==='sitGround')target=V(s*.42,.09,.55);
  else if(action==='rise')target=V(s*.40,.22+.48*ease(t/.85),.62);
  else if(action==='shout'||action==='argue')target=V(s*(.69+.14*Math.sin(t*7+s)),.60+.22*Math.sin(t*5+s),.54);
  else if(action==='reach')target=s<0?V(-.43,.64,1.04):V(.73,.15,.20);
  else if(action==='celebrate'||celebrate)target=V(s*.69,1.38+.14*Math.sin(t*6+s),.33);
  else if(action==='count')target=s<0?V(-.54,1.22,.45):V(.65,.12,.23);
  else if(action==='startled'||action==='inspect'||action==='hold')target=V(s*.54,.47+.04*breath,.63);
  else if(action==='talk')target=V(s*.65,.28+.20*Math.sin(t*6+s),.55);
  else if(action==='wave')target=V(s*.84,.83+(s===-1?.32+.12*Math.sin(t*8):0),.35);
  else if(action==='point'&&s===-1)target=V(-.53,.71,1.02);
  else if(clinch){target=V(s*.46,.65+.046*Math.sin(t*6+s),.62+.05*punchBeat*s);}
  if(target)armLocal(a,target);else{a.sh.rotation.set(moving?-s*(fast?.78:.53)*Math.cos(cy*6.28):0,0,s*.075);a.el.rotation.set(moving?-.30:0,0,0);a.hand.rotation.set(0,0,0);}
 }
 for(const a of arms){a.updateSurface?.();a.fingers?.pose(handModes?.[a.sign<0?'left':'right']??action,t);}last={action,expression,sweat,tear,effort};root.updateMatrixWorld(true);}
 combine(root); // Keep arm, leg, hair and wardrobe joint transforms separate.
 pose(0);return {root,spec,arms,legs,torso,headPivot,head,pose,handWorld,armLocal,get lastPose(){return last},handCenter(side){return arms.find(a=>a.sign===side)?.center.getWorldPosition(new T.Vector3())}};
}
