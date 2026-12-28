import * as T from 'three';
import {V,ease,clamp,mix,group,mesh,oval,matte,rand} from './rig.mjs';
const ga=(a,b)=>Math.exp(-Math.pow(a/b,2));
const cfg=[
 {name:'Office commuter',skin:0xc88d63,hair:0x2e201a,eyes:[0x4d3527,0x4d3527],width:.80,jaw:.88,height:1.17,chin:.90,cheek:.97,eye:.83,brow:.45,mouth:.89,nose:.96,lips:0x784a40,coat:0x323951,pants:0x2e3344,shape:.92,style:0},
 {name:'Pink-haired executive',skin:0xc49374,hair:0xd77f78,eyes:[0x9cd0e8,0x9a6229],width:1.02,jaw:.73,height:1.15,chin:.79,cheek:1.09,eye:1.05,brow:1.05,mouth:1.00,nose:1.13,lips:0x865646,coat:0x27282d,pants:0x29292d,shape:.98,style:1},
 {name:'Parking-lot lead',skin:0xd5a17b,hair:0x60412a,eyes:[0x564738,0x564738],width:.96,jaw:.88,height:1.08,chin:.96,cheek:.98,eye:1.02,brow:.69,mouth:1.13,nose:.91,lips:0x916052,coat:0xc2b9a6,pants:0x343033,shape:.88,style:2},
 {name:'Gym lead',skin:0xbe7c4c,hair:0x4e2f23,eyes:[0x3d2c21,0x3d2c21],width:1.05,jaw:1.00,height:1.12,chin:1.12,cheek:1.12,eye:1.12,brow:1.34,mouth:1.07,nose:1.02,lips:0x744434,coat:0xd3c6b2,pants:0x383635,shape:1.24,style:3}
];
export const performers=cfg;
// Each face starts as an independent low-poly shell, not a deformation of the
// former stock head. Profiles include skull, sockets, nasal bridge and chin.
export function face(parent,s){
 const h=group(parent),skin=new T.Color(s.skin);
 const rows=[[-.115,.047,.039,-.016],[-.092,.049,.042,-.012],[-.075,.056,.053,-.010],[-.061,.070,.063,-.004],[-.043,.079,.065,.001],[-.021,.084,.066,-.003],[.005,.087,.064,-.004],[.028,.085,.067,-.005],[.049,.084,.071,-.006],[.071,.075,.071,-.011],[.091,.050,.049,-.013],[.106,.004,.004,-.014]];
 function cross(y){
  y/=s.height;
  let j=rows.findIndex(q=>q[0]>=y);if(j<0)j=rows.length-1;if(j===0)j=1;
  const left=rows[j-1],right=rows[j],before=rows[Math.max(0,j-2)],after=rows[Math.min(rows.length-1,j+1)];
  const len=right[0]-left[0],t=clamp((y-left[0])/len),t2=t*t,t3=t2*t;
  const cubic=i=>{
   const a=(right[i]-before[i])/(right[0]-before[0])*len;
   const b=(after[i]-left[i])/(after[0]-left[0])*len;
   return (2*t3-3*t2+1)*left[i]+(t3-2*t2+t)*a+(-2*t3+3*t2)*right[i]+(t3-t2)*b;
  };
  let w=Math.max(.004,cubic(1)),d=Math.max(.004,cubic(2)),b=cubic(3);
  w*=s.width*(1+(s.jaw-1)*ga(y+.058,.026)+(s.cheek-1)*ga(y+.026,.022)+(s.chin-1)*ga(y+.073,.011));
  return [w,d,b];
 }
 function shell(a,y){
  const [w,d,b]=cross(y),co=Math.cos(a),si=Math.sin(a),x=si*w,Y=y/s.height;
  const a2=Math.atan2(si,co),front=Math.max(0,co);
  let z=b+d*(co>0?Math.pow(co,s.style===3?.43:.62):co);
  if(co>0){
   z+=ga(a2,.25)*(.026*ga(Y+.019,.018)+.018*ga(Y-.003,.028))*s.nose;
   z+=.007*ga(Math.abs(x)-.013,.010)*ga(Y+.031,.009);
   z+=.006*ga(x,.036)*ga(Y+.054,.012)+.005*ga(x,.041)*ga(Y+.067,.010)*s.chin;
   z-=.009*ga(Math.abs(x)-.039,.023)*ga(Y-.010,.014);
   z+=.0055*ga(Math.abs(x)-.052,.023)*ga(Y+.017,.018)*s.cheek;
  }
  return [x,y,z];
 }
 const point=(x,y,d=0)=>{const a=Math.asin(clamp(x/cross(y)[0],-.997,.997)),v=shell(a,y);v[2]+=d;return v};
 function surface(yy,nn,colorFn){
  const v=[],c=[],ix=[],normals=[];
  for(let y=0;y<yy.length;y++)for(let j=0;j<=nn;j++){
   let ang=(j%nn)*2*Math.PI/nn;
   const u=yy[y],p=shell(ang,u);v.push(...p);
   const da=V(...shell(ang+.011,u)).sub(V(...shell(ang-.011,u)));
   const dy=V(...shell(ang,u+.0005)).sub(V(...shell(ang,u-.0005)));
   const normal=da.cross(dy).normalize();normals.push(...normal);
   const k=colorFn(p,ang,j%nn,y);c.push(skin.r*k[0],skin.g*k[1],skin.b*k[2]);
   if(y&&j){const a=y*(nn+1)+j;ix.push(a,a-1,a-nn-2,a,a-nn-2,a-nn-1);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(ix);
  return mesh(h,g,new T.MeshLambertMaterial({vertexColors:true}),0,0,0);
 }
 const samples=Array.from({length:64},(_,i)=>mix(-.115,.106,i/63)*s.height);
 surface(samples,56,([x,y,z],ang,j,k)=>{
  const grain=.050*(rand(j*19+k*43+s.style*93)-.5);
  const eye=.14*ga(Math.abs(x)-.039,.026)*ga(y-.009,.014)*Math.max(0,Math.cos(ang));
  const cheek=.09*ga(Math.abs(x)-.057,.020)*ga(y+.006,.025)*Math.max(0,Math.cos(ang));
  const shadow=.13*ga(y+.058,.026)*(s.style===0?.84:.58)*Math.pow(Math.sin(ang),2);
  const k2=1-eye+cheek+grain-shadow;return [k2,k2-.015*cheek,k2-.033*cheek];
 });
 function patch(p,m,pts,z=.002){
  const g=new T.BufferGeometry(),a=[];
  function tri(t,u,v,d){
   if(!d){for(const pt of [t,u,v])a.push(...point(pt[0],pt[1],z));return;}
   const half=(x,y)=>[mix(x[0],y[0],.5),mix(x[1],y[1],.5)];
   const x=half(t,u),y=half(u,v),q=half(v,t);
   tri(t,x,q,d-1);tri(x,u,y,d-1);tri(q,y,v,d-1);tri(x,y,q,d-1);
  }
  for(let i=1;i<pts.length-1;i++)tri(pts[0],pts[i],pts[i+1],2);
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  return mesh(p,g,m,0,0,0);
 }
 const eyes=[],dark=0x31201b;
 for(const q of [-1,1]){
  const ell=oval(h,matte(s.skin),q*cross(-.012)[0]*1.002,-.014,-.004,.014,.023,.012,10); ell.rotation.z=q*-.16;
  oval(h,matte(new T.Color(s.skin).multiplyScalar(.67)),q*cross(-.012)[0]*1.091,-.014,.001,.0054,.012,.0067,8);
  if(s.style===3)oval(h,matte(0xe6dfd0),q*.092,-.029,.005,.006,.006,.004,8);
  const p=group(h),c=q*.038*s.width,w=.0167*s.eye,y=.0075*s.height,tilt=q*(s.style===3?.22:s.style===1?.19:.09);
  const pt=(v,u)=>[c+v,y+u+v*tilt];
  const rim=matte(0x573a31),white=matte(s.style===3?0xbaad96:0xc4b8a6);rim.side=white.side=T.DoubleSide;
  patch(p,rim,[pt(-w-.001,0),pt(-w*.55,.0061),pt(w*.40,.0072),pt(w,.001),pt(w*.47,-.0043),pt(-w*.54,-.0049)],.0022);
  const pupil=patch(p,white,[pt(-w*.89,0),pt(-w*.55,.0039),pt(w*.42,.0048),pt(w*.85,.0009),pt(w*.47,-.0025),pt(-w*.55,-.0028)],.0038);
  const P=point(c,y+.0005,.0048),iris=oval(p,matte(s.eyes[q>0?1:0]),...P,.0047,.0049,.002,9);
  const center=oval(p,matte(0x1d1718),P[0],P[1],P[2]+.0011,.0026,.003,.0016,8);
  const light=oval(p,matte(0xcab59e),P[0]-.0014,P[1]+.0015,P[2]+.0020,.00125,.0012,.0009,6);
  const brow=matte(s.style===1?0x56352e:s.style===2?0x674b35:0x35241e);brow.side=T.DoubleSide;
  const by=y+.0174,W=.023;
  const xy=(d,yy)=>[c+q*d,by+yy];
  const ob=s.brow;
  const br=patch(p,brow,[xy(-W,-.006*ob),xy(-W*.93,.002),xy(W*.21,.0090*ob),xy(W*.74,.0087*ob),xy(W,.002),xy(W*.42,.004*ob),xy(-W*.38,-.0042*ob)],.003);
  eyes.push({q,c,y,pupil,iris,center,light,br});
 }
 const lipColor=matte(s.lips),black=matte(0x4a2823),tooth=matte(0xa98d72);lipColor.side=black.side=tooth.side=T.DoubleSide;
 const oral=group(h),mid=-.050*s.height,w=.026*s.mouth;
 patch(oral,lipColor,[[-w,mid],[-w*.54,mid+.003],[0,mid+.002],[w*.41,mid+.003],[w,mid+.001],[w*.48,mid-.005],[0,mid-.006],[-w*.56,mid-.004]],.0040);
 patch(oral,black,[[-w*.93,mid],[0,mid-.0014],[w*.88,mid+.0008],[w*.45,mid-.0028],[0,mid-.0042],[-w*.49,mid-.0028]],.0062);
 const open=patch(oral,black,[[-w*.75,mid],[0,mid+.001],[w*.72,mid],[w*.46,mid-.007],[0,mid-.011],[-w*.53,mid-.006]],.0071);
 const smile=patch(oral,tooth,[[-w*.57,mid-.001],[w*.59,mid-.001],[w*.38,mid-.003],[-w*.38,mid-.003]],.0076);
 if(s.style===1){const scar=matte(0x855e48);scar.side=T.DoubleSide;
  patch(h,scar,[[.050,-.011],[.052,-.010],[.067,-.029],[.065,-.030]],.0017);
  patch(h,scar,[[.050,-.028],[.049,-.026],[.065,-.014],[.066,-.016]],.0017);
 }
 function act({eye=0,blink=0,mouth=0,sneer=0}={}){
  for(const {q,c,y,pupil,iris,center,light,br} of eyes){
   pupil.visible=blink<.62;iris.visible=center.visible=light.visible=blink<.56;
   const xx=c+.0043*eye,p0=point(xx,y+.0005,.0048);
   iris.position.set(...p0);center.position.set(p0[0],p0[1],p0[2]+.0011);light.position.set(p0[0]-.0014,p0[1]+.0015,p0[2]+.002);
   br.position.y=sneer*(q===1?.0037:-.0015);
  }
  open.visible=mouth>.32;smile.visible=mouth>.37&&mouth<.79;
  oral.rotation.z=.039*sneer;oral.position.y=-.003*mouth+.001*sneer;
 }
 addHair(h,s,shell);
 return {root:h,act};
}
function addHair(head,s,shell){
 const C=new T.Color(s.hair);
 const scalp=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const xw=.090*s.width,lo=s.style===1?.069:s.style===2?.062:.079;
 const vv=[],ii=[],cc=[],n=52,k=21;
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  const a=i/n*Math.PI*2,co=Math.cos(a),u=j/k;
  const line=co>0?mix(.016,s.style===2?.038:s.style===1?.056:.061,co):mix(.013,-.040,-co);
  const y=mix(line,.105*s.height,u);
  const v=shell(a,y),thick=.0062+(s.style===2?.016:s.style===1?.012:.004)*Math.sin(u*Math.PI);
  const comb=s.style===3?ease((u-.20)/.78):0;
  const lifted=comb*(.015+.013*Math.max(0,co)+.005*Math.sin(a*8+u*10));
  const jag=(s.style===2?.0034:.0019)*Math.sin(a*(s.style===2?9:7)+u*12)*(1-u);
  vv.push(v[0]+Math.sin(a)*(thick+jag)-.020*comb,v[1]+Math.sin(u*Math.PI*.56)*thick+lifted,v[2]+co*(thick+jag)+.012*comb);
  const rib=s.style===3?(.67+.40*Math.cos(a*8+u*10)**4+.08*Math.sin(i*13+j*.7)):(.66+.18*rand((i%n)*23+j*12)+.13*Math.cos(a*8-u*8)**4);
  cc.push(C.r*rib,C.g*rib,C.b*rib);
  if(i&&j){const a=j*(n+1)+i;ii.push(a,a-1,a-n-2,a,a-n-2,a-n-1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vv,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.setIndex(ii);g.computeVertexNormals();mesh(head,g,scalp,0,0,0);
 // Broad irregular locks with an actual silhouette and dark occluded roots.
 function lock(a,b,c,w,depth,shade){
  const dir=b.clone().sub(a).normalize(),side=V(0,1,0).cross(dir).normalize().multiplyScalar(w);
  if(side.lengthSq()<1e-6)side.set(w,0,0);
  const p=[a.clone().sub(side),a.clone().add(side),b.clone().addScaledVector(side,.72),c,b.clone().addScaledVector(side,-.72),b.clone().add(V(0,depth,.001))];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(v=>v.toArray()),3));g.setIndex([0,5,1,1,5,2,2,5,3,3,5,4,4,5,0,0,1,4,4,1,2,4,2,3]);g.computeVertexNormals();
  const m=matte(C.clone().multiplyScalar(shade));m.side=T.DoubleSide;mesh(head,g,m,0,0,0);
 }
 if(s.style===0){
  for(let i=0;i<4;i++){const x=(i-1.5)*.021;
   lock(V(x,.072,.054),V(x-.007,.100,.042),V(x-.021,.100,.014),.011,.007,.82+rand(i)*.45);}
 }else if(s.style===1){
  const band=matte(0xd4cbbb);
  const strip=[],ix=[];
  for(let i=0;i<=28;i++){
   const a=(i/28-.5)*2.47,y=.048+Math.sin(a)*.010,q=shell(a,y);
   for(const d of [-1,1])strip.push(q[0]+Math.sin(a)*.013,q[1]+d*.009,q[2]+Math.cos(a)*.015);
   if(i){const z=2*i;ix.push(z-2,z,z-1,z-1,z,z+1);}
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(strip,3));geom.setIndex(ix);geom.computeVertexNormals();
  band.side=T.DoubleSide;mesh(head,geom,band,0,0,0);
  const pad=oval(head,matte(0x573243),.085,.040,.024,.016,.031,.024,10);pad.rotation.z=-.12;
  oval(head,matte(0xc58b48),.093,.040,.026,.009,.022,.0175,10);
  for(let i=0;i<24;i++){
   const x=(rand(i*37+13)-.52)*.161,y=.073+rand(i*83)*.038,z=.014+rand(i*14)*.044;
   const to=V(x-.020-rand(i*42)*.027,.044-rand(i*19+8)*.073,.080+rand(i*5)*.016);
   if(x<-.052)to.x-=.009;
   lock(V(x,y,z),V(x-.018,y-.003,.073),to,.014+rand(i*97)*.011,.017,.72+rand(i*6+89)*.62);
  }
 }else if(s.style===2){
  for(let i=0;i<37;i++){
   const a=i*2.399,v=rand(i*83+8)*1.34;
   const q=V(Math.sin(a)*Math.sin(v)*.082,.015+Math.cos(v)*.097,Math.cos(a)*Math.sin(v)*.085-.003);
   const m=matte(C.clone().multiplyScalar(.64+rand(i*43)*.64));
   const o=oval(head,m,...q,.018+rand(i*5)*.007,.016+rand(i*16)*.009,.019+rand(i*3)*.005,7);
   o.rotation.set(i*.15,i*.44,i*.87);
  }
 }else{
  // Gym crown already forms one combed volume in the conformal cap.
 }
}

