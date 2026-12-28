import * as T from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';
import {V,clamp,ease,mix,rand,group,mesh,box,oval,matte} from './rig.mjs';
import {face} from './reference-faces.mjs';
import {handParts} from './hand-parts.mjs';
const sm=(a,b,t)=>ease((t-a)/(b-a)),sq=x=>x*x;
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
function capsule(x,y,z,a,b,r0,r1,depth=1){
 const X=b.x-a.x,Y=b.y-a.y,Z=(b.z-a.z)*depth;
 const x1=x-a.x,y1=y-a.y,z1=(z-a.z)*depth;
 const t=clamp((x1*X+y1*Y+z1*Z)/(X*X+Y*Y+Z*Z));
 return [Math.hypot(x1-t*X,y1-t*Y,z1-t*Z)-mix(r0,r1,t),t];
}
function ell(x,y,z,X,Y,Z,rx,ry,rz){return (Math.hypot((x-X)/rx,(y-Y)/ry,(z-Z)/rz)-1)*Math.min(rx,ry,rz);}
function styleSurface(mat,s){
 const num=s.style.toFixed(1);
 mat.customProgramCacheKey=()=> 'ps2-reference-wardrobe-'+num;
 mat.onBeforeCompile=src=>{
  src.uniforms.refSkin={value:new T.Color(s.skin)};src.uniforms.refTop={value:new T.Color(s.coat)};src.uniforms.refPants={value:new T.Color(s.pants)};
  const vert='varying vec3 restPosition;\n';
  src.vertexShader=vert+src.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPosition=position;');
  const shader=[
   '#include <color_fragment>',
   'vec3 p=restPosition; float x=abs(p.x),y=p.y,z=p.z;',
   'float arm=smoothstep(.182,.235,x)*(1.-smoothstep(1.404,1.51,y));',
   'float front=smoothstep(.013,.081,z), aa='+num+';',
   'float chest=smoothstep(.910,.920,y);',
   'float line=aa<1.5?mix(1.511,1.480,front):aa<2.5?mix(1.491,1.443,front):mix(1.448,1.371,front);',
   'line+=(aa>1.5?.107:.019)*smoothstep(.039,.134,x);',
   'float sleeve=aa<1.5?mix(1.,smoothstep(.977,.985,y),arm):aa<2.5?mix(1.,smoothstep(1.274,1.280,y),arm):1.-smoothstep(.140,.151,x-.026*(1.-smoothstep(1.22,1.42,y))-.026*smoothstep(1.377,1.468,y));',
   'float cloth=chest*(1.-smoothstep(line-.0011,line+.0018,y))*sleeve;',
   'float trousers=(1.-smoothstep(.913,.921,y))*(1.-arm);',
   'float shoes=(1.-smoothstep(.078,.086,y));',
   'vec3 surf=mix(mix(refSkin,refTop,cloth),refPants,trousers);',
   'if(aa<1.5&&z>.044&&y>1.08&&y<1.456){',
   ' float lapel=mix(.010,.065,smoothstep(1.109,1.455,y));',
   ' float inset=1.-smoothstep(lapel-.0016,lapel+.0016,x);',
   ' float seam=1.-smoothstep(.0038,.0074,abs(x-lapel));',
   ' surf=mix(surf,aa>.5?vec3(.69,.64,.56):vec3(.37,.42,.48),inset*.97);',
   ' surf=mix(surf,refTop*1.29,seam*.50);',
   ' if(aa>.5&&x<.0105&&y>1.14&&y<1.42)surf=vec3(.022,.026,.034);',
   ' if(aa<.5&&abs(x-lapel-.020)<.0035&&y>1.156&&y<1.445)surf=vec3(.052,.087,.209);',
   ' if(aa<.5&&x<.024&&y>1.111&&y<1.156)surf=vec3(.53,.54,.50);',
   ' if(aa>.5&&p.x>.069&&p.x<.083&&y>1.287&&y<1.304)surf=vec3(.52,.109,.147);',
   '}',
   'if(aa<1.5&&arm>.78&&y>.971&&y<.985)surf=vec3(.62,.58,.49);',
   'if(aa>1.5&&aa<2.5&&z>.070&&x<.074&&y>1.225&&y<1.247){float mark=smoothstep(.45,.5,cos(256.*p.x+sin(y*240.)*.4));surf=mix(surf,vec3(.13,.14,.15),.58*mark);}',
   'float thread=1.+cloth*(.036*sin(y*413.+x*324.)*.60*cos(z*210.+x*270.)+.035*sin(43.*x+44.*y));',
   'surf=mix(surf,aa>1.5&&aa<2.5?vec3(.46,.42,.35):vec3(.031,.029,.026),shoes);',
   'diffuseColor.rgb=surf*thread;'
  ].join('\n');
  src.fragmentShader='uniform vec3 refSkin,refTop,refPants; varying vec3 restPosition;\n'+src.fragmentShader.replace('#include <color_fragment>',shader);
 };
}
const N=57;
export function actorFour(parent,s){
 const q=s.shape,S=s.style,L=S===2?1.035:1;
 const root=group(parent),pos=V(0,0,0);
 const arms=[-1,1].map(d=>{
  const A=V(d*(.162+.025*(q-1)),1.410,.007),B=V(d*(.254+.051*q),1.185,-.008),C=V(d*(.292+.078*q),.958,.018),D=V(d*(.306+.082*q),.830,.038);
  return {d,A,B,C,D};
 });
 const legs=[-1,1].map(d=>({d,A:V(d*.094,.911,0),B:V(d*.117,.500,.018),C:V(d*.132,.076,0),D:V(d*.137,.041,.114)}));
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 styleSurface(mat,s);
 const cubes=new MarchingCubes(N,mat,false,false,56000);cubes.isolation=0;
 const bodyColor=new T.Color(s.skin),coat=new T.Color(s.coat),pants=new T.Color(s.pants);
 const width=.61,Y=1.0,Z=.30,center=.84;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)for(let k=0;k<N;k++){
  const x=(k-N*.5)/ (N*.5)*width,y=(i-N*.5)/(N*.5)*Y+center,z=(j-N*.5)/(N*.5)*Z;
  const low=ell(x,y,z,0,.925,-.010,.145,.165,.088);
  const waist=ell(x,y,z,0,1.125,-.008,.141,.249,.081);
  const chest=ell(x,y,z,0,1.324,.004,.171*q,.194,.099*(.94+.14*q));
  const traps=ell(x,y,z,0,1.439,-.005,.141*q,.064,.071);
  const neck=capsule(x,y,z,V(0,1.414,-.006),V(0,1.530,-.002),.054*q,.048,1.07)[0];
  let f=smin(smin(low,waist,.032),chest,.060);
  f=smin(smin(f,traps,.038),neck,.027);
  for(const {A,B,C,D} of arms){
   f=smin(f,ell(x,y,z,A.x,A.y-.017,A.z,.066*q,.074*q,.067*q),.044);
   f=smin(f,capsule(x,y,z,A,B,.060*q,.036*q,1.04)[0],.024);
   f=smin(f,capsule(x,y,z,B,C,.044*q,.024,1.10)[0],.021);
   const wristEnd=C.clone().lerp(D,.135);
   f=smin(f,capsule(x,y,z,C,wristEnd,.024,.021,1.14)[0],.012);
  }
  for(const {A,B,C,D} of legs){
   f=smin(f,capsule(x,y,z,A,B,.080,.044,1.05)[0],.034);
   f=smin(f,capsule(x,y,z,B,C,.049,.033,1.05)[0],.022);
   f=smin(f,capsule(x,y,z,C,D,.038,.041,1.67)[0],.018);
  }
  cubes.field[j*N*N+i*N+k]=-f;
 }
 cubes.update();
 const count=cubes.geometry.drawRange.count;
 if(count<3000||count>cubes.positionArray.length/3)throw Error('Skin surface invalid: '+count);
 const P=[],Normal=[],colors=[],indices=[],weight=[];
 const bones=[new T.Bone()];
 const limbIndices=l=>{
  l.i=bones.length;for(const p of [l.A,l.B,l.C]){const b=new T.Bone();b.position.copy(p);bones.push(b);}
 };
 arms.forEach(limbIndices);legs.forEach(limbIndices);
 for(let k=0;k<count;k++){
  const m=k*3,x=cubes.positionArray[m]*width,y=cubes.positionArray[m+1]*Y+center,z=cubes.positionArray[m+2]*Z;
  P.push(x,y,z);
  const n=V(cubes.normalArray[m]/width,cubes.normalArray[m+1]/Y,cubes.normalArray[m+2]/Z).normalize();Normal.push(...n);
  const side=x>0?1:0,a=arms[side],l=legs[side],ax=Math.abs(x);
  let sw=[0,0,0,0],id=[0,0,0,0];let limb=null,influence=0,t0=0;
  if(y>.76&&ax>.116&&y<1.55){
   const [upper,t]=capsule(x,y,z,a.A,a.B,.062*q,.039*q,1.05);
   const [lower,u]=capsule(x,y,z,a.B,a.C,.045*q,.027,1.10);
   const hand=capsule(x,y,z,a.C,a.D,.028,.024,1)[0];
   if(Math.min(upper,lower,hand)<.068||ax>.266){
    limb=a;influence=sm(.123,.205*q,ax)*sm(1.538,1.393,y);t0=upper<lower?t:1+u;
    if(y<a.C.y+.023)t0=2.1;
   }
  }
  if(y<.981&&!limb){
   limb=l;influence=1-sm(.855,1.001,y);
   const R=capsule(x,y,z,l.A,l.B,.073,.049,1.05)[0],U=capsule(x,y,z,l.B,l.C,.05,.035,1.05)[0];
   t0=R<U?clamp((l.A.y-y)/(l.A.y-l.B.y)):1+clamp((l.B.y-y)/(l.B.y-l.C.y));if(y<.103)t0=2.1;
  }
  if(!limb)sw[0]=1;
  else{
   const t1=sm(.77,1.26,t0),t2=sm(1.75,2.10,t0);
   id=[0,limb.i,limb.i+1,limb.i+2];sw=[1-influence,influence*(1-t1),influence*t1*(1-t2),influence*t1*t2];
  }
  indices.push(...id);weight.push(...sw);
  const col=bodyColor.clone();
  const thigh=y<.922+(S===3?.019:0)&&!(limb===a&&influence>.52);
  if(thigh)col.copy(pants);
  if(y<.083)col.set(S===2?0xcac2a9:0x312b28);
  if(y<.031)col.set(S===2?0xaba38e:0x252324);
  const frontier=sm(-.013,.084,z),collar=S===3?1.371+.106*sm(.040,.130,ax):S===2?1.436+.027*sm(.031,.090,ax):1.446;
  const arm=limb===a&&influence>.40;
  const tankWidth=.139+.025*(1-sm(1.222,1.38,y))+.025*sm(1.39,1.47,y);
  let shirt=y> .897&&!thigh&&y<mix(1.45,collar,frontier);
  if(arm){const cuff=S<=1?.988:S===2?1.283:1.41;shirt=shirt&&y>cuff;}
  if(S===3)shirt=shirt&&ax<tankWidth;
  if(shirt)col.copy(coat);
  if(shirt&&z>.045&&S<=1){
   const lapel=.036+(.041*sm(1.23,1.46,y));
   if(ax<lapel&&y>1.122)col.set(S===1?0xd8d0bd:0xa4a9b0);
   if(Math.abs(ax-lapel)<.010&&y>1.167&&y<1.449)col.set(S===1?0x393940:0x42495d);
   if(S===1&&ax<.0115&&y>1.117&&y<1.398)col.set(0x1b1c22);
   if(S===0&&Math.abs(ax-(.052+.042*sm(1.19,1.424,y)))<.0033&&y>1.16&&y<1.444)col.set(0x415684);
   if(S===0&&ax<.024&&y>1.085&&y<1.145)col.set(0xc5c5bc);
   if(S===1&&x>.074&&x<.090&&y>1.286&&y<1.309)col.set(0xba6065);
  }
  if(S<=1&&arm&&y>.973&&y<.998)col.set(0xc9c3ad);
  if(S===2&&shirt&&y>1.23&&y<1.27&&ax<.102&&z>.072){
   const motif=Math.abs(x)<.078&&Math.cos(x*219+y*346)>.37;
   if(motif)col.set(0x5b5650);
  }
  const detail=.92+.12*rand(Math.round(x*380)*31+Math.round(y*321)*43+Math.round(z*280)*31);
  col.multiplyScalar(detail);colors.push(...col.toArray());
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Normal,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));g.computeBoundingSphere();
 cubes.geometry.dispose();
 const sk=new T.SkinnedMesh(g,mat);for(const b of bones)sk.add(b);
 root.add(sk);sk.updateMatrixWorld(true);sk.bind(new T.Skeleton(bones));sk.castShadow=true;sk.frustumCulled=false;
 const decode=(s,Type)=>new Type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
 for(const a of arms){
  const [p,n,ix]=handParts[0][a.d>0?1:0];
  const v=decode(p,Float32Array),kn=w=>Math.max(0,-w-.064);
  const hs=S===3?.82:S===2?.72:.76;
  for(let i=0;i<v.length;i+=3){v[i]*=hs;v[i+2]=(v[i+2]+(a.d>0?-1:1)*kn(v[i+1])*.26)*hs;v[i+1]*=hs;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('normal',new T.BufferAttribute(decode(n,Int8Array),3,true));g.setIndex(new T.BufferAttribute(decode(ix,Uint16Array),1));
  const present=mesh(bones[a.i+2],g,matte(s.skin),0,0,0);
  present.quaternion.setFromUnitVectors(V(0,-1,0),a.D.clone().sub(a.C).normalize());
  present.position.y=.011;present.castShadow=true;
 }
 const head=face(root,s);head.root.position.set(0,1.605,.006);
 const right=arms[0],left=arms[1],quat=new T.Quaternion();
 function bend(a,b,c,d,e){
  const init=a.B.clone().sub(a.A).normalize(),upper=b.clone().sub(c).normalize();
  const lower=e.clone().sub(b).normalize();
  const j=a.i;
  bones[j].position.copy(c);bones[j].quaternion.setFromUnitVectors(init,upper);
  bones[j+1].position.copy(b);bones[j+1].quaternion.setFromUnitVectors(a.C.clone().sub(a.B).normalize(),lower);
  bones[j+2].position.copy(e);bones[j+2].quaternion.setFromUnitVectors(a.D.clone().sub(a.C).normalize(),d.clone().sub(e).normalize());
 }
 function ik(a,target,pole){
  const u=a.A.clone(),end=target.clone(),z=end.clone().sub(u),L=a.A.distanceTo(a.B),R=a.B.distanceTo(a.C);
  const len=clamp(z.length(),.18,L+R-.008),axis=z.normalize();
  const x=(L*L+len*len-R*R)/(2*len),yy=Math.sqrt(Math.max(0,L*L-x*x));
  const n=pole.clone().sub(u);n.addScaledVector(axis,-n.dot(axis)).normalize();
  return [u,u.clone().addScaledVector(axis,x).addScaledVector(n,yy),u.clone().addScaledVector(axis,len)];
 }
 function motion(p){
  const {t=0,walk=0,x=0,z=0,yaw=0,bow=0,fold=0,chin=0,prop=0,touch=0,slouch=0,look=0,gaze=0,react=0,seat=0}=p;
  root.position.set(x,-.39*seat,z);root.rotation.y=yaw;
  head.root.position.set(0,1.605-.029*slouch-.017*bow,.006+.032*bow);
  head.root.rotation.set(.12*bow+.10*slouch-.02*react,look,-.036*react);
  head.act({eye:gaze,blink:Math.max(0,1-Math.abs(t-2.234)/.088),mouth:p.mouth??0,sneer:react});
  for(const a of arms){
   const d=a.d, a1=a.C.clone(),f=fold*(!prop&&!touch);
   const phase=Math.sin(t*5.80+Math.PI*(d>0?1:0))*walk;
   let end=a1.add(V(-d*.052,-.001,.065+phase*.13));
   if(f){
    const target=d<0?V(.126,1.237,.156):V(-.095,1.153,.135);
    end.lerp(target,f);
   }
   if(chin&&d>0)end.lerp(V(.062,1.430,.139),chin);
   if(prop&&d<0)end.lerp(V(-.036,1.402,.179),prop);
   if(touch&&d>0)end.lerp(V(.285,1.075,.177),touch);
   if(seat&&d>0)end.lerp(V(.219,.853,.218),seat);
   const [U,K,H]=ik(a,end,V(d*(.33+.06*f),1.031,-.15+.169*f));
   const D=H.clone().add(V(-d*.018,-.096,.023));
   if(f)D.lerp(H.clone().add(V(-d*.116,.034,-.029)),f);
   if(prop&&d<0)D.lerp(H.clone().add(V(.015,.086,.034)),prop);
   if(chin&&d>0)D.lerp(H.clone().add(V(-.046,.094,-.024)),chin);
   if(touch&&d>0)D.lerp(H.clone().add(V(.023,-.102,.028)),touch);
   bend(a,K,U,D,H);a.hand=H.clone();a.tip=D.clone();
  }
  for(const l of legs){
   const s2=Math.sin(t*5.80+Math.PI*(l.d>0?1:0)),u=(s2*.16)*walk,lift=Math.max(0,Math.cos(t*5.80+(l.d>0?Math.PI:0)))*.075*walk;
   const A=l.A.clone(),B=l.B.clone().add(V(0,.015*walk,u*.48+.350*seat)),C=l.C.clone().add(V(0,lift+.38*seat,u+.37*seat)),D=C.clone().add(V(0,-.035,.108));
   if(seat)B.y=1.00-.03*seat;
   bend(l,B,A,D,C);
  }
  return {hands:[left.hand,right.hand],tips:[left.tip,right.tip]};
 }
 return {root,motion,head};
}

