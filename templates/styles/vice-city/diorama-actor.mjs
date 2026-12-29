// Inked dimensional story people. Original geometry; legacy flat artwork stays
// available for films that explicitly use it. Bodies are calibrated in meters.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {cast,basicCast,bodyBuilds,heightScales,stance} from './cast.mjs';
const ink='#18131c',V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const material=(color,more={})=>new T.MeshStandardMaterial({color,roughness:.78,...more});
const dark=material(ink);dark.userData.sharedDiorama=true;
function mesh(parent,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
function shape(parent,g,m,x=0,y=0,z=0,outline=.010){
 const o=mesh(parent,g,m,x,y,z);
 if(outline){const hull=new T.Mesh(g,new T.MeshBasicMaterial({color:ink,side:T.BackSide}));g.computeBoundingBox();const size=g.boundingBox.getSize(new T.Vector3());hull.scale.set(1+2*outline/Math.max(.035,size.x),1+2*outline/Math.max(.035,size.y),1+2*outline/Math.max(.035,size.z));o.add(hull);}
 return o;
}
function ball(parent,m,x,y,z,rx,ry,rz,outline=.009){const g=new T.SphereGeometry(1,36,24);g.scale(rx,ry,rz);return shape(parent,g,m,x,y,z,outline);}
function box(parent,m,x,y,z,w,h,d,outline=.006){return shape(parent,new RoundedBoxGeometry(w,h,d,3,Math.min(.045,w*.23,h*.23,d*.23)),m,x,y,z,outline);}
function tube(parent,m,r=.024){return mesh(parent,new T.CylinderGeometry(r,r,1,12),m);}
function segment(object,A,B){const v=B.clone().sub(A);object.position.copy(A).addScaledVector(v,.5);object.quaternion.setFromUnitVectors(up,v.clone().normalize());object.scale.y=Math.max(.001,v.length());}
function path(parent,m,points,r=.015){return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),24,r,8,false),m);}
export const naturalSkin=(spec,style)=>style==='basic'?'#fffdfa':spec.skin;
export function actorMeasurements(spec={}){
 const h=1.68*(heightScales[spec.height]??1),b=bodyBuilds[spec.bodyType]??bodyBuilds.medium;
 const headWidth=h*.30*(spec.head==='long'?.95:spec.head==='square'?1.04:spec.head==='pear'?1.01:1);
 const torsoWidth=h*.205*b.torso;return {height:h,headHeight:h*.295,headWidth,headDepth:headWidth*.91,legHeight:h*.37,torsoHeight:h*.325,shoulderWidth:h*.195*b.shoulders,torsoWidth,armRadius:h*.0097*b.arms,legRadius:h*.0102*b.legs,depth:torsoWidth*.79,handRadius:h*.0155,footHeight:h*.014};
}
export function resolveDioramaActor(id,style,declared={},override={}){
 const roster=style==='basic'?basicCast:cast;const local=declared[id]??{};const base=roster[local.base??id];if(!base&&!local.name&&!override.name)throw Error('Unknown story role: '+id);
 return {...(base??roster.eli),...local,...override};
}
// Cloth finish, not a uniform checkerboard. Original woven microstructure,
// broad folds, directional yarn and restrained abrasion vary with the wardrobe.
function fabricMap(spec){const c=document.createElement('canvas');c.width=c.height=384;const q=c.getContext('2d'),im=q.createImageData(384,384),d=im.data,knit=['woolShawl','cardigan','sweater','hoodie'].includes(spec.outfit),silk=['court-robe','tea-dress'].includes(spec.garment),n=(x,y)=>{let k=Math.imul(x+193,374761393)^Math.imul(y+31,668265263);k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295;};
 for(let y=0;y<384;y++)for(let x=0;x<384;x++){let grain=(n(x,y)-.5)*13+(n(x>>2,y>>2)-.5)*5,warp=Math.sin(x*2.4+Math.sin(y*.082)*.35),weft=Math.sin(y*2.2),micro=knit?Math.sin(x*.96)*5+warp*weft*2:warp*weft*(silk?1.7:4.2),broad=Math.sin(x*.041+y*.017)*2.1+Math.cos(y*.026-x*.014)*2.7,fold=Math.pow(Math.max(0,Math.sin(x*.075+y*.021+Math.sin(y*.027)*.52)),9)*(silk?7:3),v=clamp(235+grain+micro+broad-fold,195,255),i=(y*384+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;}q.putImageData(im,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;const bump=tex.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;return {map:tex,bumpMap:bump,bumpScale:silk?.0010:.0019,roughness:silk?.54:knit?.93:.82};}
// Rounded continuous body cross-sections, not extruded flat front panels.
// Shape and depth independently vary by wardrobe and build, including profile views.
function bodyProfile(t,robe){const a=Math.max(0,Math.min(1,t));
 const end=Math.sqrt(Math.max(.0001,1-Math.pow(Math.max(0,Math.abs(a-.50)-.33)/.17,2)));
 const width=(robe?1.04-.22*a:.91+.09*Math.sin(Math.PI*a))*end;
 const depth=(.87+.13*Math.sin(Math.PI*a))*end;
 return {width,depth};}
function bodySurface(w,h,d,robe,x,y){const t=clamp(y/h+.5,.002,.998),p=bodyProfile(t,robe),nx=clamp(x/(w*.5*p.width),-.98,.98);return d*.5*p.depth*Math.pow(Math.max(.004,1-Math.pow(Math.abs(nx),2.55)),1/2.55);}
function shell(parent,m,w,h,d,taper=.84,robe=false){
 const N=44,S=64,v=[],ix=[],uv=[];for(let j=0;j<=N;j++){const t=j/N,y=(t-.5)*h,p=bodyProfile(t,robe);for(let k=0;k<=S;k++){const a=k/S*Math.PI*2,c=Math.cos(a),s=Math.sin(a);v.push(Math.sign(c)*Math.pow(Math.abs(c),.78)*w*.5*p.width,y,Math.sign(s)*Math.pow(Math.abs(s),.78)*d*.5*p.depth);uv.push(k/S,t);if(j<N&&k<S){const i=j*(S+1)+k;ix.push(i,i+S+1,i+1,i+1,i+S+1,i+S+2);}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return shape(parent,g,m,0,0,0,.010);
}
function skullJaw(kind,y){return 1-Math.max(0,-y)*(kind==='heart'?.07:kind==='pear'?-.025:.025);}
function skullXPower(kind){return kind==='square'?.87:.97;}
function illustratedHead(parent,skin,w,h,depth,kind){const g=new T.SphereGeometry(1,64,40),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);let xx=Math.sign(x)*Math.pow(Math.abs(x),skullXPower(kind))*w*.5;a.setXYZ(i,xx*skullJaw(kind,y),y*h*.5,z*depth);}g.computeVertexNormals();return shape(parent,g,skin,0,0,0,.010);}
// A single continuous curved ink limb. Geometry deforms in place on each frame,
// preserving a rounded elbow instead of two hard cylinders intersecting.
function curvedLimb(parent,m,r){const N=20,S=10,indices=[],v=new Float32Array((N+1)*(S+1)*3),norm=new Float32Array(v.length);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(norm,3).setUsage(T.DynamicDrawUsage));for(let i=0;i<N;i++)for(let j=0;j<S;j++){const k=i*(S+1)+j;indices.push(k,k+1,k+S+1,k+1,k+S+2,k+S+1);}g.setIndex(indices);const o=mesh(parent,g,m);o.frustumCulled=false;o.userData.radius=r;return o;}
function bendLimb(o,A,B,C){const n=20,s=10,r=o.userData.radius,pa=o.geometry.attributes.position,na=o.geometry.attributes.normal,d0=B.clone().sub(A),d1=C.clone().sub(B);for(let i=0;i<=n;i++){const t=i/n,u=1-t,P=A.clone().multiplyScalar(u*u).addScaledVector(B,2*t*u).addScaledVector(C,t*t),D=d0.clone().multiplyScalar(2*u).addScaledVector(d1,2*t).normalize();let X=V(0,0,1).cross(D).normalize();if(X.lengthSq()<.01)X=V(1,0,0).cross(D).normalize();const Y=D.clone().cross(X).normalize();for(let j=0;j<=s;j++){const a=j/s*Math.PI*2,N=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y,Math.sin(a));const Q=P.clone().addScaledVector(N,r),k=i*(s+1)+j;pa.setXYZ(k,Q.x,Q.y,Q.z);na.setXYZ(k,N.x,N.y,N.z);}}pa.needsUpdate=na.needsUpdate=true;}
// Short, flat, outward-toed ink shoes with flat soles and rounded ends.
function inkFoot(parent,m,h){const w=h*.055,depth=h*.075,ht=h*.014,g=new RoundedBoxGeometry(w,ht,depth,3,ht*.41);g.translate(0,ht*.5,depth*.22);return shape(parent,g,m,0,0,0,.0025);}
function faceTexture(spec){const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;let key='';
 const stroke=(points,w=12,color=ink)=>{q.lineWidth=w;q.strokeStyle=color;q.beginPath();q.moveTo(...points[0]);if(points.length===3)q.quadraticCurveTo(...points[1],...points[2]);else for(const p of points.slice(1))q.lineTo(...p);q.stroke();};
 const oval=(x,y,rx,ry,rot=0,fill=ink,outline=0)=>{q.beginPath();q.ellipse(x,y,rx,ry,rot,0,Math.PI*2);if(fill){q.fillStyle=fill;q.fill();}if(outline){q.lineWidth=outline;q.strokeStyle=ink;q.stroke();}};
 function brow(x,y,side,mood){const angry=['angry','determined'].includes(mood),worried=['sad','scared','confused','shocked'].includes(mood),skeptical=mood==='skeptical',tired=mood==='tired',s=side===1?1:-1;let inner=y+(angry?15:worried?-16:skeptical?(s<0?-10:10):tired?2:0),outer=y+(angry?-12:worried?9:skeptical?(s<0?9:-6):0);const xl=x-39,xr=x+39,yl=s<0?outer:inner,yr=s<0?inner:outer; q.beginPath();q.moveTo(xl,yl+8);q.quadraticCurveTo(x-30,yl-14,x, (yl+yr)/2-12);q.quadraticCurveTo(x+25,yr-11,xr,yr+6);q.quadraticCurveTo(x+22,yr+13,x,(yl+yr)/2+8);q.quadraticCurveTo(x-25,yl+15,xl,yl+8);q.fillStyle=ink;q.fill();}
 function draw(mood='neutral',blink=false,mouth,gaze=0){const k=[mood,blink,mouth,Math.round(gaze*20)].join('|');if(k===key)return;key=k;q.clearRect(0,0,512,512);q.lineCap='round';q.lineJoin='round';const happy=['happy','laugh'].includes(mood),anger=['angry','determined'].includes(mood),wide=['shocked','scared'].includes(mood),tired=mood==='tired',skeptical=['skeptical','smug','confused'].includes(mood),sad=mood==='sad',gx=clamp(gaze,-1,1)*12;
 for(const side of [-1,1]){const x=256+side*(spec.eyes==='almond'?92:83),y=231+(tired?7:0);brow(x,170+(wide?-11:tired?6:0),side,mood);
  if(blink||happy){stroke([[x-27,y+4],[x,y-(happy?40:7)],[x+27,y+4]],14);if(mood==='laugh')stroke([[x-21,y+18],[x,y+24],[x+21,y+18]],5);continue;}
  if(wide){oval(x,y,42,36,0,'#fffdfa',11);oval(x+gx,y+3,14,17);continue;}
  if(anger){const tilt=side===1?-.16:.16;oval(x+gx,y+6,22,18,tilt);stroke([[x-36,y-11-side*9],[x,y-18],[x+36,y-11+side*9]],13);stroke([[x-22,y+26],[x,y+18],[x+22,y+26]],8);continue;}
  if(tired||skeptical||sad){oval(x+gx,y+4,22,tired?17:19);stroke([[x-38,y-9],[x,y-(sad?21:8)],[x+38,y-8]],13);if(tired)stroke([[x-29,y+30],[x,y+37],[x+29,y+30]],5,'#76636b');continue;}
  if(spec.eyes==='dotted'){oval(x+gx,y,23,25);stroke([[x-30,y-16],[x,y-28],[x+30,y-16]],7);}
  else {oval(x,y,32,25,0,'#fffdfa',6);oval(x+gx,y+2,17,20);}
 }
 if(spec.beard){stroke([[210,300],[233,284],[256,302]],11);stroke([[256,302],[282,284],[302,300]],11);if(spec.beard==='goatee'){q.beginPath();q.moveTo(235,379);q.lineTo(277,379);q.lineTo(256,421);q.closePath();q.fillStyle=ink;q.fill();}}
 if(spec.detail==='roundFrames'){for(const sign of [-1,1])oval(256+sign*84,231,50,44,0,null,8);stroke([[218,231],[256,223],[294,231]],7);}
 if(spec.detail==='freckles'){for(const sign of [-1,1])for(let i=0;i<4;i++)oval(256+sign*(73+i*12),275+i%2*8,3.5,3.5,0,'#9d674f');}
 if(wide&&mood==='scared'){q.beginPath();q.moveTo(112,158);q.quadraticCurveTo(82,203,112,211);q.quadraticCurveTo(142,203,112,158);q.fillStyle='#84c9e9';q.fill();q.strokeStyle=ink;q.lineWidth=6;q.stroke();}
 if(happy||sad){for(const side of [-1,1])oval(256+side*125,282,27,10,0,happy?'rgba(223,137,123,.18)':'rgba(135,152,173,.17)');}
 const y=337,open=(mouth&&mouth!=='closed')||wide||mood==='laugh';
 if(open){const rx=mouth==='oo'||wide?30:mouth==='wide'||mood==='laugh'?59:48,ry=mouth==='oo'||wide?33:mouth==='wide'||mood==='laugh'?41:24;q.beginPath();q.ellipse(256,y,rx,ry,0,0,Math.PI*2);q.fillStyle=ink;q.fill();q.save();q.clip();if(mouth==='ee'||happy||anger){q.fillStyle='#fffdfa';q.fillRect(256-rx,y-ry,rx*2,ry*.65);}q.fillStyle='#d86b82';q.beginPath();q.ellipse(256,y+ry*.75,rx*.68,ry*.38,0,0,Math.PI*2);q.fill();q.restore();}
 else if(happy)stroke([[207,y-8],[256,y+48],[305,y-8]],13);
 else if(sad||tired||anger)stroke([[212,y+5],[256,y-25],[300,y+5]],15);
 else if(mood==='smug'||mood==='skeptical')stroke([[209,y-3],[256,y+16],[303,y-11]],12);
 else if(mood==='confused')stroke([[219,y+5],[234,y-18],[252,y]],12),stroke([[252,y],[268,y+21],[288,y-2]],12);
 else stroke([[230,y],[256,y+5],[282,y]],14);
 tex.needsUpdate=true;}
 draw();return {texture:tex,draw};}
function curvedFace(parent,hw,hh,hd,texture,kind){const g=new T.PlaneGeometry(hw*.96,hh*.95,48,44),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),ny=y/(hh*.5),nx=Math.pow(Math.abs(x)/(hw*.5*skullJaw(kind,ny)),1/skullXPower(kind)),z=hd*Math.sqrt(Math.max(.001,1-nx*nx-ny*ny))+.0035;a.setXYZ(i,x,y,z);}g.computeVertexNormals();const m=new T.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});const o=mesh(parent,g,m);o.castShadow=false;o.receiveShadow=false;return o;}
function hairCap(parent,spec,W,H,D){const hair=material(spec.hairColor??'#473326',{roughness:.66}),longHair=['wave','bob','braid'].includes(spec.hair),N=36,S=72,v=[],ix=[],edgePoints=[];
 function edgeFor(a){const f=Math.sin(a),u=clamp((f+.30)/.82,0,1),mix=u*u*(3-2*u),front=longHair?1.00+.105*Math.cos(a*2-1.2)+.035*Math.sin(a*5):spec.hair==='part'?.94+.14*Math.cos(a*2+1.7):.94+.045*Math.cos(a*2),back=longHair?2.42+.08*Math.cos(a):spec.hair==='fade'?1.68:1.92;return back*(1-mix)+front*mix;}
 function point(a,th,extra=0){const side=Math.cos(a),front=Math.sin(a),full=longHair?1.025:1;return [(W*full+.013+extra)*Math.sin(th)*side,(H+.012+extra)*Math.cos(th),(D*full+.013+extra)*Math.sin(th)*front];}
 for(let j=0;j<=N;j++)for(let k=0;k<=S;k++){const a=k/S*2*Math.PI,th=j/N*edgeFor(a);v.push(...point(a,th));if(j===N)edgePoints.push(point(a,th,.001));if(j<N&&k<S){const i=j*(S+1)+k;ix.push(i,i+S+1,i+1,i+1,i+S+1,i+S+2);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();hair.side=T.DoubleSide;mesh(parent,g,hair);path(parent,dark,edgePoints,.0048);
 if(longHair){const locks=material(new T.Color(spec.hairColor??'#473326').multiplyScalar(.70));
 // Sculpt a genuine bob silhouette around the temples instead of a fitted skull cap.
 if(spec.hair==='wave'||spec.hair==='bob')for(const sign of [-1,1]){const scale=spec.hair==='wave'?1.02:.92,points=[[sign*W*.72,H*.59,D*.24],[sign*W*.98,H*.18,D*.30],[sign*W*1.04,-H*.22,D*.30],[sign*W*.92,-H*.55,D*.19]];path(parent,hair,points,W*.15*scale);const seam=points.map(([x,y,z])=>[x+sign*W*.06,y,z+D*.10]);path(parent,locks,seam,W*.018);}
for(const sign of [-1,1]){const a=sign===1?.15:Math.PI-.15;const points=[];for(let j=0;j<7;j++)points.push(point(a+.10*Math.sin(j/6*Math.PI),.35+j/6*(edgeFor(a)-.40),.003));path(parent,locks,points,.0035);}if(spec.hair==='braid')for(const sign of [-1,1])path(parent,hair,[[sign*W*.74,-H*.35,-D*.43],[sign*W*.81,-H*.75,-D*.49],[sign*W*.68,-H*1.11,-D*.38]],W*.13);}
 if(spec.hair==='part'){const lock=ball(parent,hair,-W*.26,H*.76,D*.53,W*.69,H*.26,D*.35,0);lock.rotation.z=.31;}
 if(spec.hair==='topknot'){ball(parent,hair,0,H*1.06,-D*.1,W*.28,H*.24,D*.65,.007);}
 if(spec.hair==='wrap'){ball(parent,material(spec.secondary),0,H*.74,0,W*1.02,H*.40,D*1.05,.008);path(parent,material(spec.primary),[[-W*.8,H*.64,D*.55],[0,H*.94,D*.65],[W*.8,H*.64,D*.55]],.016);}
 const hat=spec.hat;if(hat){const hm=material(hat==='baker'?'#fff2db':spec.primary),band=material(spec.secondary);if(hat==='baker'){box(parent,hm,0,H*.96,0,W*1.6,H*.54,D*1.6,.009);ball(parent,hm,0,H*1.31,0,W*.91,H*.27,D*.89,.009);}
 else if(hat==='court'){box(parent,hm,0,H*.88,0,W*1.45,H*.54,D*1.62,.009);box(parent,band,0,H*1.15,0,W*1.75,H*.095,D*1.90,.006);box(parent,dark,0,H*1.22,0,W*1.86,H*.12,D*1.96,.006);for(let i=0;i<5;i++)ball(parent,band,(i-2)*W*.28,H*1.10,D*.90,.011,.011,.010,0);for(const sign of [-1,1])path(parent,band,[[sign*W*.67,H*1.14,D*.67],[sign*W*.68,H*.84,D*.65],[sign*W*.69,H*.61,D*.62]],.009);}
 else if(hat==='hairpin'){path(parent,band,[[-W*.80,H*.68,D*.15],[W*.69,H*.94,D*.19]],.009);ball(parent,band,W*.72,H*.95,D*.22,.028,.024,.022,.004);}
 else if(hat==='headphones'){for(const s of [-1,1])box(parent,hm,s*W*.98,0,0,W*.22,H*.55,D*.70,.007);path(parent,band,[[-W,H*.1,0],[-W*.68,H*.94,0],[0,H*1.10,0],[W*.68,H*.94,0],[W,H*.1,0]],.025);}
 else{ball(parent,hm,0,H*.79,0,W*1.01,H*.33,D*1.08,.009);box(parent,band,0,H*.61,D*.49,W*1.83,H*.12,D*1.4,.008);}}
}
function garmentDetails(body,spec,m,dims){const {torsoWidth:w,torsoHeight:h,depth:d}=dims;const accent=material(spec.secondary??'#d2b99c'),shirt=material('#eee8d9'),shade=material(new T.Color(spec.primary??'#567b78').multiplyScalar(.64)),lite=material(new T.Color(spec.primary??'#567b78').multiplyScalar(1.16));const z=d*.50;
 const seam=(pts,r=.0032,col=dark)=>path(body,col,pts.map(([x,y])=>[x*w,y*h,z+.008]),r);
 const patch=(pts,mat,outline=true)=>{const sh=new T.Shape();sh.moveTo(pts[0][0]*w,pts[0][1]*h);for(const [x,y] of pts.slice(1))sh.lineTo(x*w,y*h);sh.closePath();const g=new T.ShapeGeometry(sh,12);mesh(body,g,mat,0,0,z+.007);if(outline)seam([...pts,pts[0]],.0042);};
 const button=(x,y,color=accent)=>{ball(body,dark,x*w,y*h,z+.011,.012,.012,.006,0);ball(body,color,x*w,y*h,z+.018,.009,.009,.006,0);};
 const pocket=(side,y,width=.23,height=.125)=>{const x=side*.26;patch([[x-width*.5,y+height*.5],[x+width*.5,y+height*.5],[x+width*.5,y-height*.5],[x-width*.5,y-height*.5]],lite);seam([[x-width*.5,y+height*.25],[x+width*.5,y+height*.25]],.003);};
 if(['blazer','longcoat','cardigan','workCoat','windbreaker'].includes(spec.outfit)){
  patch([[-.17,.43],[.17,.43],[.10,.12],[0,-.06],[-.10,.12]],shirt);
  for(const side of [-1,1]){patch([[side*.33,.40],[side*.19,.45],[side*.10,.18],[side*.04,-.04],[side*.32,.17],[side*.21,.25]],shade);seam([[side*.33,.36],[side*.28,.27],[side*.26,.17]],.002,lite);pocket(side,-.20,.24,.11);}
  seam([[0,-.06],[0,-.40]],.005);for(const y of [-.10,-.25,-.37])button(.025,y);seam([[-.33,-.39],[0,-.43],[.33,-.39]],.0025,shade);
  if(spec.outfit==='windbreaker')for(let y=-.35;y<.20;y+=.04)seam([[-.018,y],[.018,y]],.0016,accent);
 }else if(spec.outfit==='uniform'){
  patch([[-.25,.42],[0,.33],[.25,.42],[.18,.30],[0,.22],[-.18,.30]],accent);for(const side of [-1,1]){pocket(side,.07,.26,.15);button(side*.26,.10,shirt);seam([[side*.35,.39],[side*.27,.32]],.0027,shade);}
  seam([[0,.22],[0,-.37]],.004);for(const y of [.18,.03,-.12,-.27,-.40])button(.025,y,shirt);seam([[-.37,-.31],[0,-.36],[.37,-.31]],.0025,shade);
 }else if(['overalls','coverall','apron'].includes(spec.outfit)){
  patch([[-.33,-.38],[.33,-.38],[.30,.20],[-.30,.20]],accent);for(const side of [-1,1]){patch([[side*.32,.44],[side*.20,.44],[side*.19,.14],[side*.29,.14]],shade);button(side*.24,.17,shirt);}pocket(0,-.04,.31,.16);seam([[-.28,-.30],[.27,-.30]],.003,shade);
 }else {seam([[-.23,.39],[0,.31],[.23,.39]],.006,accent);if(['track','sports','hoodie'].includes(spec.outfit))for(const side of [-1,1]){seam([[side*.35,.33],[side*.38,.03],[side*.33,-.37]],.008,accent);seam([[side*.29,-.13],[side*.09,-.18]],.004,shade);}if(spec.outfit==='aloha')for(let j=0;j<6;j++){const x=(j%2?1:-1)*.22,y=.20-j*.08;ball(body,accent,x*w,y*h,z+.01,.015,.012,.005,0);}}
 // Thin independent fabric folds rather than artificial grid texture.
 for(const side of [-1,1]){seam([[side*.35,-.04],[side*.30,-.10],[side*.33,-.15]],.0024,shade);seam([[side*.36,-.28],[side*.27,-.32]],.0022,lite);}
}
export function createDioramaActor(spec,style='basic',surfaces=null){
 const d=actorMeasurements(spec),root=new T.Group(),h=d.height,white=naturalSkin(spec,style),skin=material(white,{roughness:.83,emissive:white,emissiveIntensity:.20}),shirt=material(spec.primary??'#567b78',fabricMap(spec)),trouser=material(style==='basic'?'#272329':spec.trousers??'#33323b'),shoe=material(style==='basic'?'#28212b':spec.shoes??'#3a3030'),body=new T.Group(),head=new T.Group();
 root.add(body,head);const neck=ball(root,dark,0,0,0,h*.044,h*.029,h*.041,.002);const longGarment=['court-robe','work-robe','tea-dress','longcoat'].includes(spec.garment??spec.outfit),ext=longGarment?(spec.garment==='work-robe'?h*.115:h*.17):0;
 const shirtMesh=shell(body,shirt,d.torsoWidth*(longGarment?1.04:1),d.torsoHeight+ext,d.depth,.92,longGarment);shirtMesh.position.y=-ext*.50;
 if(!longGarment)garmentDetails(body,spec,shirt,d);
 if(longGarment){const trim=material(spec.secondary??'#d4b878'),front=d.depth*.50+.009;
 box(body,trim,0,-d.torsoHeight*.28,0,d.torsoWidth*.98,.026,d.depth*1.04,.004);box(body,trim,0,d.torsoHeight*.40,0,d.torsoWidth*.33,.035,d.depth*.96,.004);
 for(const side of [-1,1]){path(body,trim,[[side*d.torsoWidth*.34,d.torsoHeight*.40,front],[side*d.torsoWidth*.17,d.torsoHeight*.19,front],[0,-d.torsoHeight*.20,front]],.008);path(body,dark,[[side*d.torsoWidth*.43,-d.torsoHeight*.38,front-.006],[side*d.torsoWidth*.39,-d.torsoHeight*.52,front],[side*d.torsoWidth*.41,-(d.torsoHeight+ext)*.5-ext*.5+.035,front-.002]],.0035);}path(body,trim,[[-d.torsoWidth*.45,-d.torsoHeight*.48-ext*.80,front-.002],[0,-d.torsoHeight*.50-ext*.80,front],[d.torsoWidth*.45,-d.torsoHeight*.48-ext*.80,front-.002]],.006);
 if(spec.garment==='court-robe'||spec.garment==='tea-dress'){
  const brocade=material(new T.Color(spec.secondary??'#d4b878').multiplyScalar(.80)),r=d.torsoWidth*.14;
  ball(body,trim,0,.02,front,r,r,.009,.003);const ring=new T.Mesh(new T.TorusGeometry(r*.82,.0036,8,36),brocade);ring.position.set(0,.022,front+.015);body.add(ring);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;const leaf=ball(body,brocade,Math.sin(a)*r*.46,.022+Math.cos(a)*r*.46,front+.017,r*.14,r*.24,.004,0);leaf.rotation.z=-a;}
  ball(body,material(spec.primary),0,.022,front+.02,r*.21,r*.21,.005,0);
  // Woven decorative scrollwork near the cuffs and hem; not generic repeated buttons.
  for(const side of [-1,1]){for(let j=0;j<3;j++){const yy=-d.torsoHeight*.41-j*ext*.15,xx=side*d.torsoWidth*.31;path(body,brocade,[[xx-.024,yy,front],[xx,yy+.016,front],[xx+.024,yy,front]],.0026);}}
  const hemY=-d.torsoHeight*.48-ext*.72;for(let i=0;i<7;i++){const x=(i-3)*d.torsoWidth*.117;path(body,trim,[[x-.014,hemY,front],[x,hemY+.018,front],[x+.014,hemY,front]],.0027);}
 }
 }
 // Conform the front decoration to the rounded garment. The original linework,
 // patches and buttons follow the actual shell rather than floating in profile.
 const gw=d.torsoWidth*(longGarment?1.04:1),gh=d.torsoHeight+ext,gy=-ext*.5;
 for(const child of [...body.children]){if(child===shirtMesh||!child.isMesh||!child.geometry)continue;const bb=new T.Box3().setFromObject(child),sz=bb.getSize(new T.Vector3());if(sz.z>d.depth*.65)continue;child.updateMatrix();const geo=child.geometry.clone();geo.applyMatrix4(child.matrix);const pa=geo.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),rel=clamp(z-d.depth*.5,-.004,.018),front=bodySurface(gw,gh,d.depth,longGarment,x,y-gy);pa.setXYZ(i,x,y,front+.002+rel);}geo.computeVertexNormals();child.geometry=geo;child.position.set(0,0,0);child.rotation.set(0,0,0);child.scale.set(1,1,1);for(const line of child.children)line.visible=false;}
 // Rear garment seams are on the real shell, not a front-facing graphic.
 if(['blazer','uniform','workCoat','longcoat','cardigan','windbreaker'].includes(spec.outfit)||longGarment){const back=(x,y)=>[x,y,-bodySurface(gw,gh,d.depth,longGarment,x,y-gy)-.004];const seamMat=material(new T.Color(spec.primary??'#567b78').multiplyScalar(.64));path(body,seamMat,[back(0,gy+gh*.40),back(0,gy+gh*.08),back(0,gy-gh*.39)],.003);for(const side of [-1,1])path(body,seamMat,[back(side*gw*.28,gy+gh*.30),back(side*gw*.17,gy+gh*.22),back(0,gy+gh*.18)],.0027);}
 const hw=d.headWidth,hh=d.headHeight,depth=d.headDepth*.5;illustratedHead(head,skin,hw,hh,depth,spec.head);
 const art=faceTexture(spec);curvedFace(head,hw,hh,depth,art.texture,spec.head);hairCap(head,spec,hw*.5,hh*.5,depth);
 const shoulders=[],feet=[];
 for(let side of [-1,1]){
  const arm=curvedLimb(root,dark,d.armRadius),hand=ball(root,spec.handStyle==='skin'?skin:dark,0,0,0,d.handRadius,d.handRadius*1.06,d.handRadius*.93,spec.handStyle==='skin'?.0035:0);
  const sleeve=tube(root,shirt,d.armRadius*(longGarment?2.2:1.45));const cuff=tube(root,dark,d.armRadius*(longGarment?2.25:1.5));
  shoulders.push({side,arm,hand,sleeve,cuff});
  const leg=curvedLimb(root,dark,d.legRadius),foot=inkFoot(root,dark,h);feet.push({side,leg,foot});
 }
 // Original simple physical hand prop with grip anchor, never a billboard.
 let held=null;if(spec.prop){held=new T.Group();root.add(held);const pm=material(spec.secondary??'#cbb792');if(['ledger','film','parcel','record'].includes(spec.prop)){box(held,pm,0,0,0,h*.11,h*.13,.044,.006);}else if(spec.prop==='brush'){path(held,pm,[[0,-.09,0],[0,.10,0]],.016);box(held,material(spec.primary),0,.12,0,.068,.060,.045,.004);}else{box(held,pm,0,0,0,.09,.15,.055,.006);box(held,dark,0,.027,.033,.055,.047,.012,0);}}
 function pose(t,opts={}){const action=opts.pose??'stand',st=stance[action]??stance.stand,walk=['walk','run','dance','dragLuggage'].includes(action),phase=opts.stride??t*(action==='run'?2.1:1.25),a=phase*Math.PI*2,bob=walk?.021*Math.cos(2*a):0,lower=clamp(-st.lift*.008,-.07,.32),hip=d.legHeight-lower+bob,center=hip+d.torsoHeight*.47;
 body.position.set(0,center,0);body.rotation.z=(st.rotation??st.tilt*.23)*Math.PI/180;head.position.set(body.rotation.z*-.17,hip+d.torsoHeight+d.headHeight*.40,0);neck.position.set(0,hip+d.torsoHeight*.94,0);head.rotation.set(0,opts.gaze*.12||0,st.tilt*.20*Math.PI/180);art.draw(opts.mood??opts.expression??'neutral',!!opts.blink,opts.mouth,opts.gaze??0);
 for(let i=0;i<2;i++){const arm=shoulders[i],side=arm.side,[ex,ey,hx,hy]=st.arms[i],shoulder=V(side*d.shoulderWidth*.48,hip+d.torsoHeight*.73,0),swing=walk?Math.sin(a+side*Math.PI*.5)*h*.105:0,elbow=V((ex-110)*h*.0040,hip+d.torsoHeight*.82-(ey-144)*h*.0049,walk?swing*.65:.025),end=V((hx-110)*h*.0040,hip+d.torsoHeight*.82-(hy-144)*h*.0049,walk?swing:.055);if(action==='wave'&&side===1)end.y+=Math.sin(a)*h*.035;
 if(['hold','carry','think','interviewGesture','cinemaPopcorn'].includes(action)){end.z=d.depth*.70;elbow.z=d.depth*.38;}
 bendLimb(arm.arm,shoulder,elbow,end);const sleeveEnd=shoulder.clone().lerp(elbow,longGarment?.90:.67);segment(arm.sleeve,shoulder,sleeveEnd);segment(arm.cuff,sleeveEnd.clone().lerp(shoulder,.13),sleeveEnd);arm.hand.position.copy(end);if(i===1&&held){held.position.copy(end).add(V(.036,.035,.025));held.rotation.z=-.12;held.visible=opts.showProp!==false&&['stand','hold','carry','listen','walk','point','reach'].includes(action);}
 const leg=feet[i],sideX=side*h*.068,cy=(phase+i*.5)%1,s=walk?(cy<.62?1-2*cy/.62:-1+2*(cy-.62)/.38):0,lift=walk&&cy>=.62?Math.sin((cy-.62)/.38*Math.PI)*h*.085:0,[kx,ky,fx,fy]=st.legs[i],A=V(sideX,hip,0),F=V(walk?sideX:(fx-110)*h*.0036, lift,walk?s*h*.15:side*h*.013),K=V(walk?sideX:(kx-110)*h*.0036,(hip+F.y)*.5,walk?F.z*.62+Math.max(0,lift):['sit','interviewSit','cinemaSit','kneel','bodyweightSquat'].includes(action)?h*.10:0);if(['sit','interviewSit','cinemaSit','kneel'].includes(action))F.z=h*.24;
 bendLimb(leg.leg,A,K,F.clone().add(V(0,d.footHeight*.55,0)));leg.foot.position.copy(F);leg.foot.rotation.set(walk?lift*.8:0,side*.72,0);
 }
 root.updateMatrixWorld(true);}
 pose(0);return {root,pose,spec,dimensions:d,dispose(){const g=new Set(),m=new Set();root.traverse(o=>{if(o.geometry)g.add(o.geometry);if(o.material&&!o.material.userData.sharedDiorama)m.add(o.material)});for(const x of g)x.dispose();for(const x of m){x.map?.dispose();x.bumpMap?.dispose();x.dispose();}}};
}

export function createDioramaAnimal(spec){const root=new T.Group(),s=spec.size??.4,m=material(spec.coat),marks=material(spec.marks),kind=spec.body,winged=['bird','pelican','flamingo'].includes(kind);let movers=[];
 if(winged){const h=kind==='flamingo'?s*.62:s*.41;ball(root,m,0,h,0,s*.28,s*.18,s*.30,.005);for(const side of [-1,1]){let a=tube(root,marks,s*.018);segment(a,V(side*s*.075,h-s*.10,0),V(side*s*.075,s*.027,0));box(root,marks,side*s*.075,s*.023,s*.04,s*.055,s*.045,s*.14,.003);let w=ball(root,marks,side*s*.20,h,0,s*.11,s*.14,s*.22,.004);movers.push(w);}path(root,m,[[0,h,.11],[0,s*.80,.13],[0,s*.88,.21]],s*.075);ball(root,m,0,s*.88,.22,s*.105,s*.10,s*.13,.004);ball(root,marks,0,s*.85,.33,s*.065,s*.055,kind==='pelican'?s*.20:s*.10,.003);for(const side of [-1,1])ball(root,dark,side*s*.080,s*.90,.275,s*.014,s*.014,s*.012,0);}
 else {ball(root,m,0,s*.42,-s*.04,s*.23,s*.20,s*.34,.006);ball(root,m,0,s*.65,s*.28,s*.22,s*.20,s*.21,.006);ball(root,marks,0,s*.59,s*.43,s*.12,s*.09,s*.10,.004);for(const side of [-1,1]){ball(root,dark,side*s*.13,s*.69,s*.43,s*.020,s*.024,s*.012,0);const ear=ball(root,marks,side*s*.17,s*.79,s*.21,s*.068,s*.14,s*.062,.004);ear.rotation.z=side*.32;for(const z of [-s*.23,s*.18]){const leg=tube(root,m,s*.05);segment(leg,V(side*s*.14,s*.38,z),V(side*s*.14,s*.045,z));movers.push(leg);}}path(root,m,[[0,s*.43,-s*.32],[0,s*.55,-s*.49],[s*.13,s*.73,-s*.53]],s*.046);}
 function pose(t,{pose='idle'}={}){movers.forEach((x,i)=>{if(winged){x.rotation.z=(pose==='flight'?Math.sin(t*12)*.65:0)*(i?1:-1);}else x.rotation.x=pose==='move'?Math.sin(t*9+i*Math.PI)*.15:0;});}return {root,pose,dimensions:{height:s},dispose(){root.traverse(o=>{o.geometry?.dispose();if(o.material&&!o.material.userData.sharedDiorama)o.material.dispose();});}};}
