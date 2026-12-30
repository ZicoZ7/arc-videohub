import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {cinematicTextile,hairFiberMaps} from './cinematic-surface.mjs';
const PI=Math.PI,TAU=2*PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),V=(x,y,z)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t;
const rng=i=>{const d=Math.sin(i*73.529+27.17)*43758.54;return d-Math.floor(d)};
const Y=V(0,1,0),Z=V(0,0,1);const textures=new Map();
const mat=(color,roughness=.72,extra={})=>new T.MeshPhysicalMaterial({color,roughness,...extra});
function add(p,g,m,xyz=[0,0,0]){const q=new T.Mesh(g,m);q.position.set(...xyz);q.castShadow=q.receiveShadow=true;p.add(q);return q}
const box=(p,m,w,h,d,pos,r=.045)=>add(p,new RoundedBoxGeometry(w,h,d,3,r),m,pos);
function ellipsoid(p,m,pos,rad){let q=add(p,new T.SphereGeometry(1,28,18),m,pos);q.scale.set(...rad);return q}
function textile(kind){if(textures.has(kind))return textures.get(kind);const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.fillStyle='#999';q.fillRect(0,0,512,512);q.lineCap='round';q.lineJoin='round';
 const knitted=kind==='knit'||kind==='rib',woven=kind==='woven',cord=kind==='cord';
 if(knitted){const sx=kind==='rib'?12:16,sy=kind==='rib'?17:21;for(let row=-1;row<33;row++)for(let col=-1;col<44;col++){const j=rng(row*71+col),x=col*sx+(row%2?1.5:0)+(j-.5)*1.7,y=row*sy+(rng(col*29+row)-.5)*1.6,c=126+Math.floor(j*31);q.strokeStyle='rgb('+c+','+c+','+c+')';q.lineWidth=5;q.beginPath();q.moveTo(x+1,y+1);q.bezierCurveTo(x+2,y+sy*.54,x+sx*.46,y+sy*.91,x+sx*.55,y+sy*.65);q.bezierCurveTo(x+sx*.65,y+sy*.40,x+sx*.82,y+sy*.06,x+sx-1,y+1);q.stroke();q.strokeStyle='#c5c5c5';q.lineWidth=2.2;q.beginPath();q.moveTo(x+2,y+2);q.quadraticCurveTo(x+3,y+sy*.51,x+sx*.50,y+sy*.70);q.quadraticCurveTo(x+sx*.69,y+sy*.50,x+sx-2,y+2);q.stroke();q.strokeStyle='#777';q.lineWidth=1.1;q.beginPath();q.moveTo(x+sx*.49,y+sy*.77);q.lineTo(x+sx*.49,y+sy+1);q.stroke();}}
 else if(woven){for(let y=0;y<512;y+=8){q.fillStyle=y%16?'#818181':'#adadad';q.fillRect(0,y,512,5);for(let x=-12;x<512;x+=14){let xx=x+(y%16?7:0);q.strokeStyle='#cacaca';q.lineWidth=2;q.beginPath();q.moveTo(xx,y+2);q.quadraticCurveTo(xx+7,y-1,xx+14,y+2);q.stroke();q.strokeStyle='#686868';q.lineWidth=1;q.beginPath();q.moveTo(xx+1,y+6);q.lineTo(xx+13,y+6);q.stroke();}}}
 else if(cord){for(let x=0;x<512;x+=9){const g=q.createLinearGradient(x,0,x+9,0);g.addColorStop(0,'#777');g.addColorStop(.40,'#b6b6b6');g.addColorStop(.68,'#aaa');g.addColorStop(1,'#707070');q.fillStyle=g;q.fillRect(x,0,9,512);}}
 else{for(let x=0;x<512;x+=5){q.fillStyle=x%10?'#9d9d9d':'#a6a6a6';q.fillRect(x,0,2,512);}for(let y=0;y<512;y+=5){q.fillStyle='#8e8e8e';q.fillRect(0,y,512,1);}}
 for(let i=0;i<18000;i++){const x=rng(i+122)*512,y=rng(i+58)*512,a=.09+rng(i+4)*.20;q.strokeStyle=i%2?'rgba(225,225,225,'+a+')':'rgba(47,47,47,'+a+')';q.lineWidth=.65;q.beginPath();q.moveTo(x,y);q.lineTo(x+(rng(i+24)-.5)*3,y+1+rng(i+77)*3);q.stroke();}
 q.fillStyle='rgba(255,255,255,.22)';q.fillRect(0,0,512,512);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;if(knitted)tex.repeat.set(2.0,1.55);else if(cord)tex.repeat.set(1.45,1);textures.set(kind,tex);return tex;
}
function cloth(color,kind='knit',scale=.015){const maps=cinematicTextile(kind),n=kind==='knit'?.46:kind==='rib'?.41:kind==='woven'?.50:.38;return mat(color,.98,{...maps,normalScale:new T.Vector2(n,n),metalness:0,clearcoat:0,sheen:.62,sheenColor:new T.Color(color).multiplyScalar(.8),sheenRoughness:.88})}
const signedPow=(a,e)=>Math.sign(a)*Math.pow(Math.abs(a),e);
// Authored profile loft: y, half-width, half-depth. Smooth continuous outline,
// independent body proportions and tapered ends instead of separate toy cubes.
function loft(profile,n=44,exp=.62){let vertices=[],uv=[],idx=[];const lo=profile[0][0],hi=profile.at(-1)[0];for(let j=0;j<profile.length;j++){const [y,w,d]=profile[j];for(let k=0;k<=n;k++){const a=k/n*TAU;vertices.push(w*signedPow(Math.sin(a),exp),y,d*signedPow(Math.cos(a),exp));uv.push(k/n,(y-lo)/(hi-lo));if(j<profile.length-1&&k<n){const i=j*(n+1)+k;idx.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
function smoothProfile(p,steps=5){const out=[];for(let k=0;k<p.length-1;k++)for(let j=0;j<steps;j++){const t=j/steps,s=t*t*(3-2*t);out.push([mix(p[k][0],p[k+1][0],t),mix(p[k][1],p[k+1][1],s),mix(p[k][2],p[k+1][2],s)]);}out.push(p.at(-1));return out}
function tube(parent,material,points,radius=.012){return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(x=>V(...x))),32,radius,6,false),material)}
function limbSurface(parent,material,shape){const N=25,S=28,positions=new Float32Array((N+1)*(S+1)*3),uv=[],ids=[];for(let j=0;j<=N;j++)for(let k=0;k<=S;k++){uv.push(k/S,j/N);if(j<N&&k<S){let a=j*(S+1)+k;ids.push(a,a+S+1,a+1,a+1,a+S+1,a+S+2);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);const mesh=add(parent,g,material);mesh.frustumCulled=false;
 function update(A,M,B,t=0){const curve=new T.CatmullRomCurve3([A,A.clone().lerp(M,.34),M,M.clone().lerp(B,.64),B],false,'centripetal');for(let j=0;j<=N;j++){let u=j/N,c=curve.getPoint(u),tan=curve.getTangent(u).normalize(),ac=Z.clone().projectOnPlane(tan);if(ac.lengthSq()<.015)ac=V(1,0,0).projectOnPlane(tan);ac.normalize();const side=tan.clone().cross(ac).normalize();let w=shape(u),fold=(1+.025*Math.sin(u*TAU*3.1)*Math.sin(Math.PI*u));for(let k=0;k<=S;k++){const a=k/S*TAU,pos=c.clone().addScaledVector(side,w[0]*fold*signedPow(Math.cos(a),.73)).addScaledVector(ac,w[1]*fold*signedPow(Math.sin(a),.73));positions.set(pos.toArray(),(j*(S+1)+k)*3);}}g.attributes.position.needsUpdate=true;g.computeVertexNormals();}
 return {mesh,update};
}
function solve(A,B,pole,a,b){const d=B.clone().sub(A),d0=d.length(),l=clamp(d0,Math.abs(a-b)+.001,a+b-.002),end=A.clone().addScaledVector(d.normalize(),l),perp=pole.clone().addScaledVector(d,-pole.dot(d));if(perp.lengthSq()<.0001)perp.set(0,0,1);perp.normalize();const x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x));return {mid:A.clone().addScaledVector(d,x).addScaledVector(perp,h),end,gap:end.distanceTo(B)}}
function headSection(y,spec){const h=spec.headH*.5,yn=clamp(y/h,-.99995,.99995),v=spec.role==='traveler'?3.25:3.65,k=Math.pow(Math.max(.00005,1-Math.pow(Math.abs(yn),v)),1/v),jaw=1-.075*Math.pow(Math.max(0,-yn),1.35)+.012*Math.max(0,yn);return [spec.headW*k*jaw,spec.headD*k*(1-.033*Math.max(0,-yn))];}
function headFront(x,y,spec){const [w,d]=headSection(y,spec),u=clamp(Math.abs(x)/w,0,.9998),e=spec.role==='traveler'?.70:.64;return d*Math.pow(Math.max(.0001,1-Math.pow(u,2/e)),e/2);}
function sculptHead(spec){const M=72,N=104,h=spec.headH*.5,pos=[],uv=[],idx=[],colors=[],e=spec.role==='traveler'?.70:.64;
 for(let j=0;j<=M;j++){let u=j/M,y=-h*Math.cos(u*PI),[w,d]=headSection(y,spec);for(let k=0;k<=N;k++){const th=PI+k/N*TAU,x=w*signedPow(Math.sin(th),e),z=d*signedPow(Math.cos(th),e);pos.push(x,y,z);uv.push(k/N,u);const cheek=Math.exp(-Math.pow((Math.abs(x)-spec.headW*.55)/(.15*spec.headW),2)-Math.pow((y+.05)/(h*.4),2))*Math.max(0,Math.cos(th));const c=spec.role==='traveler'?.055:.045;colors.push(1,1-cheek*c,1-cheek*c*.75);if(j<M&&k<N){const a=j*(N+1)+k;idx.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1);}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();const norm=g.attributes.normal;for(let j=0;j<=M;j++){let i=j*(N+1),k=i+N,n0=V(norm.getX(i)+norm.getX(k),norm.getY(i)+norm.getY(k),norm.getZ(i)+norm.getZ(k)).normalize();norm.setXYZ(i,...n0.toArray());norm.setXYZ(k,...n0.toArray());if(j===0||j===M)for(let q=0;q<=N;q++)norm.setXYZ(i+q,0,j===0?-1:1,0);}norm.needsUpdate=true;return g;}
function face(parent,spec){const c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;const g=new T.PlaneGeometry(spec.headW*1.61,spec.headH*.83,32,16); // headW is half width
 const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=headFront(x,y,spec)+.0035;a.setZ(i,z);}g.computeVertexNormals();
 const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,toneMapped:false});const decal=add(parent,g,m);decal.castShadow=false;decal.receiveShadow=false;
 let last='';function draw(expr,blink,mouth,look){const closed=blink>.58,m=Math.round(mouth*10)/10,l=Math.round(look*10)/10,k=[expr,closed,m,l].join('-');if(k===last)return;last=k;q.clearRect(0,0,1024,1024);q.lineCap='round';q.lineJoin='round';let sly=expr==='sly',shocked=expr==='surprised',happy=expr==='happy';
 const dark=spec.role==='baker'?'#1c0e0e':'#24141a';q.fillStyle=dark;q.strokeStyle=dark;
 if(spec.role==='baker'){const y=365;for(const sign of [-1,1]){const x=512+sign*105+l*19;q.lineWidth=13;q.beginPath();q.moveTo(x-23,y-72);q.quadraticCurveTo(x,y-80,x+24,y-70);q.stroke();if(closed){q.lineWidth=15;q.beginPath();q.moveTo(x-40,y+5);q.quadraticCurveTo(x,y-24,x+40,y+5);q.stroke();}else{q.beginPath();q.ellipse(x,y,shocked?47:35,shocked?50:34,0,0,TAU);q.fill();q.fillStyle='#fff';q.beginPath();q.ellipse(x-8,y-10,7,8,0,0,TAU);q.fill();q.fillStyle=dark;}}
  q.lineWidth=28;const yy=596;if(m>.24||shocked){q.beginPath();q.ellipse(514,yy,shocked?47:88,32+m*55,0,0,TAU);q.fill();q.fillStyle='#e9e4d6';q.fillRect(463,yy-32,102,16);}else{q.beginPath();q.moveTo(394,yy-13);q.quadraticCurveTo(512,yy+77,630,yy-16);q.stroke();}
 }else{for(const sign of [-1,1]){let x=512+sign*175,y=383+(sly?sign*8:0);q.lineWidth=31;q.beginPath();q.moveTo(x-67,y-98+(sly?9*sign:0));q.quadraticCurveTo(x,y-114,x+67,y-99);q.stroke();if(closed){q.lineWidth=13;q.beginPath();q.moveTo(x-53,y);q.quadraticCurveTo(x,y+10,x+54,y-2);q.stroke();continue;}
  const rx=67,ry=shocked?80:sly?47:57;q.fillStyle='#e9eafe';q.strokeStyle='#4c3a37';q.lineWidth=7;q.beginPath();q.ellipse(x,y,rx,ry,0,0,TAU);q.fill();q.stroke();q.save();q.clip();let ix=x+l*15,grad=q.createRadialGradient(ix-6,y-20,4,ix,y,43);grad.addColorStop(0,'#c9dcff');grad.addColorStop(.6,'#9dbaf1');grad.addColorStop(1,'#4c639a');q.fillStyle=grad;q.beginPath();q.ellipse(ix,y+4,43,48,0,0,TAU);q.fill();q.fillStyle='#202331';q.beginPath();q.ellipse(ix,y+5,14,23,0,0,TAU);q.fill();q.fillStyle='#fff';q.beginPath();q.ellipse(ix-6,y-7,6,10,0,0,TAU);q.fill();q.restore();q.strokeStyle=dark;q.lineWidth=11;q.beginPath();q.moveTo(x-rx,y-14);q.quadraticCurveTo(x,y-ry-4,x+rx,y-14);q.stroke();q.fillStyle=dark;q.strokeStyle=dark;}
  const yy=679;q.lineWidth=17;q.beginPath();if(m>.22){q.ellipse(514,yy,47+m*22,9+m*40,0,0,TAU);q.fill();}else{q.moveTo(445,yy);q.quadraticCurveTo(514,yy+25,570,yy-(sly?19:7));q.stroke();}
 }tex.needsUpdate=true;}
 draw('neutral',0,0,0);return {draw,decal};
}
function hairLock(parent,material,points,widths,seed){const curve=new T.CatmullRomCurve3(points.map(p=>V(...p))),N=28,S=28,F=curve.computeFrenetFrames(N,false),pos=[],uv=[],ix=[];for(let i=0;i<=N;i++){let u=i/N,q=curve.getPoint(u),x=u*(widths.length-1),j=Math.min(widths.length-2,Math.floor(x)),r=mix(widths[j],widths[j+1],x-j);for(let k=0;k<=S;k++){let an=k/S*TAU,wr=r*(1+.075*Math.cos(an*9+seed));const v=q.clone().addScaledVector(F.normals[i],Math.cos(an)*wr).addScaledVector(F.binormals[i],Math.sin(an)*wr*.53);pos.push(...v.toArray());uv.push(k/S,u);if(i<N&&k<S){let a=i*(S+1)+k;ix.push(a,a+1,a+S+1,a+1,a+S+2,a+S+1);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return add(parent,g,material);}
function buildHair(head,spec){const hairGrain=hairFiberMaps(),fiber={...hairGrain,normalScale:new T.Vector2(.14,.14),anisotropy:.08,anisotropyRotation:.05,clearcoat:0,clearcoatRoughness:.75,specularIntensity:.045,specularColor:new T.Color('#d6a78d')};const base=mat('#30201e',.93,fiber);const mid=mat('#482922',.92,fiber);const light=mat('#5c342c',.93,fiber);const w=spec.headW,d=spec.headD;
 if(spec.role==='baker'){add(head,loft(smoothProfile([[.19,0.01,.01],[.205,w*.99,d*.99],[.25,w*1.05,d*1.06],[.32,w*.85,d*.88],[.38,.01,.01]],4),40,.75),base);const cap=cloth('#f6f1e8','rib',.015);const capG=loft(smoothProfile([[.185,w*.96,d*.98],[.223,w*1.05,d*1.06],[.295,w*1.14,d*1.15],[.365,w*1.04,d*1.09],[.425,w*.78,d*.85],[.445,.015,.015]],5),56,.72),pp=capG.attributes.position;for(let i=0;i<pp.count;i++){let x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),a=Math.atan2(x,z),e=Math.sin(Math.PI*clamp((y-.185)/.26));pp.setXYZ(i,x*(1+.021*e*Math.sin(a*9)),y+.012*e*Math.cos(a*5),z*(1+.025*e*Math.sin(a*9)));}capG.computeVertexNormals();add(head,capG,cap);for(const sign of [-1,1])ellipsoid(head,base,[sign*w*.925,.147,d*.045],[.024,.063,d*.37]);return;}
 // Single sculpted continuous scalp. Broad flowing grooves follow the
 // crown's side part; there are no hollow stacked ribbons or floating locks.
 const prof=smoothProfile([[.115,w*.92,d*.91],[.185,w*1.04,d*1.03],[.30,w*1.07,d*1.07],[.405,w*1.01,d*1.01],[.49,w*.83,d*.86],[.55,w*.55,d*.58],[.565,.02,.02]],8),scalp=loft(prof,104,.72).rotateY(PI),verts=scalp.attributes.position,colors=[];
 for(let i=0;i<verts.count;i++){let x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i),th=Math.atan2(x/w,z/d),h=clamp((y-.115)/.45),ridge=.5+.5*Math.cos(th*19+8.1*h+.65*Math.sin(th*3+2.8*h)),broad=.5+.5*Math.sin(th*6+4.0*h);const amp=.007*ridge+.008*broad;
 const len=Math.hypot(x,z);if(len>.04){x+=amp*x/len*Math.sin(PI*h);z+=amp*z/len*Math.sin(PI*h);}
 // Raised swept ridges are sculpted into the continuous front of the hair,
 // bending upward from the left part and down over the right forehead.
 const frontal=clamp((z/d-.18)/.65),flow=y+.097*x/w-.067*Math.sin(x/w*PI),swell=.5+.5*Math.cos(flow*79+1.4*Math.sin(th)),lock=.5+.5*Math.cos(flow*32+.7*Math.sin(th));z+=frontal*Math.sin(PI*h)*(.012+.027*swell+.017*lock);y+=.026*Math.sin(PI*h)*(1-x/w)+.006*Math.sin(th*8+3*h)*Math.sin(PI*h)+frontal*Math.pow(1-h,3)*(.052*x/w+.018*Math.sin(th*2));x-=.035*h;verts.setXYZ(i,x,y,z);let c=.70+.16*ridge+.08*broad+frontal*(.09*swell+.04*lock);colors.push(c,c,c);}
 scalp.setAttribute('color',new T.Float32BufferAttribute(colors,3));scalp.computeVertexNormals();const sculptMat=mid.clone();sculptMat.vertexColors=true;sculptMat.roughness=.94;sculptMat.clearcoat=0;sculptMat.specularIntensity=.045;add(head,scalp,sculptMat);
 // The primary sweeping tuft follows the scalp's continuous surface.
 // Short raised folds are shaped over the crown, not free-standing hoops.
 const paths=[
 [[-w*.91,.205,d*.62],[-w*.85,.36,d*.86],[-w*.45,.485,d*.70],[w*.10,.505,d*.64],[w*.66,.420,d*.72],[w*.99,.235,d*.61]],
 [[-w*.93,.21,d*.27],[-w*.92,.41,d*.41],[-w*.47,.53,d*.32],[w*.08,.548,d*.33],[w*.68,.437,d*.42],[w*.99,.265,d*.34]],
 [[-w*.94,.21,-d*.16],[-w*.90,.405,-d*.16],[-w*.44,.54,-d*.16],[w*.10,.55,-d*.07],[w*.69,.43,.0],[w*.98,.25,.03]],
 [[-w*.92,.19,-d*.60],[-w*.88,.365,-d*.69],[-w*.43,.49,-d*.60],[w*.11,.515,-d*.55],[w*.68,.405,-d*.53],[w*.96,.23,-d*.55]]
 ];
 for(let i=0;i<paths.length;i++)hairLock(head,i===1?light:mid,paths[i],[.009,.029,.041,.043,.031,.008],i+18);
 // A single low diagonal fringe protects the hairline and turns into
 // the temple, preserving the original wide forehead and short eyes.
 hairLock(head,base,[[-w*.99,.084,d*.59],[-w*.74,.131,d*.91],[-w*.16,.173,d*.986],[w*.39,.189,d*.975],[w*.96,.13,d*.64]],[.012,.029,.035,.024,.009],5);
 for(let i=0;i<5;i++){let z=-d*.82+i*d*.37;hairLock(head,mid,[[-w*.86,.072,z],[-w*.99,.157,z],[-w*.94,.285,z-.025],[-w*.65,.42,z-.05]],[.010,.025,.029,.006],i+11);}

}
function boot(parent,spec,sign){const g=new T.Group();parent.add(g);const leather=mat(spec.role==='baker'?'#231d1b':'#67432b',.81,{...cinematicTextile('leather'),normalScale:new T.Vector2(.66,.66),clearcoat:.045,clearcoatRoughness:.55});const sole=mat('#171419',.89);const cuff=mat(spec.role==='baker'?'#19191b':'#39291d',.83);const w=spec.role==='baker'?.307:.392,d=spec.role==='baker'?.47:.56;
 box(g,sole,w*1.05,.064,d*1.03,[0,.034,.060],.027);box(g,leather,w,.175,d,[0,.135,.058],.085);add(g,loft(smoothProfile([[.10,w*.44,d*.34],[.19,w*.49,d*.34],[.30,w*.49,d*.33],[.36,w*.51,d*.35]],4),32,.76),leather,[0,0,-.015]);add(g,loft(smoothProfile([[.28,w*.51,d*.35],[.355,w*.53,d*.37],[.386,w*.49,d*.33]],3),32,.65),cuff,[0,0,-.015]);
 if(spec.role==='traveler'){let pts=[];for(let j=0;j<=40;j++){let a=j/40*TAU;pts.push([w*.51*Math.sin(a),.345,d*.35*Math.cos(a)-.015]);}tube(g,mat('#b59870',.83),pts,.010);}
 return g;
}
function hand(parent,spec,sign){const group=new T.Group();parent.add(group);const skin=spec.role==='baker'?cloth('#c9d0cf','rib',.01):mat(spec.skin,.73);let palm=ellipsoid(group,skin,[0,-.022,0],[.077,.102,.055]),digits=[];for(let i=0;i<4;i++){const f=new T.Group();group.add(f);f.position.set(-.054+i*.036,-.079,.005);const len=.054+(i===1||i===2?.018:0);ellipsoid(f,skin,[0,-len*.40,0],[.023,len*.65,.026]);const tip=new T.Group();f.add(tip);tip.position.y=-len*.73;ellipsoid(tip,skin,[0,-len*.25,.005],[.020,len*.45,.023]);digits.push({f,tip});}const thumb=new T.Group();group.add(thumb);thumb.position.set(sign*.063,-.018,.025);ellipsoid(thumb,skin,[sign*.021,-.039,0],[.028,.063,.030]);return {group,palm,digits,thumb,pose(mode){const curl=mode==='hold'?(spec.role==='baker'?1.24:.84):mode==='pocket'?-.50:.30;for(let i=0;i<digits.length;i++){digits[i].f.rotation.x=-curl;digits[i].tip.rotation.x=-curl*.7;}thumb.rotation.z=sign*(mode==='hold'?.57:.32);thumb.rotation.x=mode==='pocket'?.48:-.35;}};}
const profiles={
 traveler:{role:'traveler',skin:'#eac9c0',headW:.343,headH:.638,headD:.297,torsoWidth:.425,torsoDepth:.245,hipY:1.173,shoulderX:.449,shoulderY:.733,armWidth:.166,foreWidth:.143,hipX:.219,legWidth:.207,legDepth:.185,build:1,height:1},
 baker:{role:'baker',skin:'#a16544',headW:.334,headH:.65,headD:.294,torsoWidth:.333,torsoDepth:.192,hipY:1.125,shoulderX:.365,shoulderY:.724,armWidth:.117,foreWidth:.095,hipX:.165,legWidth:.137,legDepth:.129,build:1,height:1}
};
export function createStoryWardrobeActor(role){const spec={...profiles[role]};if(!spec.role)throw Error('Unknown tailored story role '+role);const hero=role==='traveler',root=new T.Group(),hip=new T.Group(),torso=new T.Group();root.name='tailored-'+role;root.add(hip);hip.add(torso);torso.scale.y=hero?1.12:1.10;
 const skin=mat(spec.skin,.68,{clearcoat:.025,clearcoatRoughness:.62,emissive:spec.skin,emissiveIntensity:.033});const top=cloth(hero?'#a0ad76':'#f4f0e9',hero?'knit':'linen',hero?.014:.008),pants=cloth(hero?'#6b4b37':'#222124',hero?'cord':'linen',hero?.018:.005),trim=cloth(hero?'#8b3228':'#e9e6dc','rib',.016),belt=mat(hero?'#784730':'#804d34',.85,{...cinematicTextile('leather'),normalScale:new T.Vector2(.58,.58)});
 const w=spec.torsoWidth,d=spec.torsoDepth;
 add(hip,loft(smoothProfile([[-.13,w*.75,d*.77],[-.08,w*.84,d*.90],[.02,w*.85,d*.90],[.085,w*.78,d*.84]],4),44,.71),pants);
 add(torso,loft(smoothProfile([[-.075,w*.82,d*.88],[.01,w*.89,d*.94],[.14,w*.93,d],[.31,w*.87,d*.98],[.53,w*.98,d*1.03],[.69,w*1.04,d*.97],[.80,w*.78,d*.84],[.84,w*.52,d*.61],[.865,.025,.025]],4),48,.70),top);
 add(torso,loft(smoothProfile([[-.063,w*.84,d*.92],[.014,w*.90,d*.96],[.047,w*.87,d*.94]],4),40,.69),hero?cloth('#51663d','rib',.014):top);
 const neck=ellipsoid(torso,skin,[0,.845,0],[.139,.145,.132]);const headPivot=new T.Group();torso.add(headPivot);headPivot.position.set(0,.86,0);const head=new T.Group();headPivot.add(head);head.scale.y=hero?.829:.86;head.position.y=spec.headH*.46*head.scale.y;
 const h=spec.headH*.5;
 const headSkin=skin.clone();headSkin.vertexColors=true;add(head,sculptHead(spec),headSkin);
 const facial=face(head,spec);buildHair(head,spec);
 const scarf=new T.Group();torso.add(scarf);scarf.position.set(0,.817,.025);let tail=new T.Group();scarf.add(tail);
 if(hero){add(scarf,loft(smoothProfile([[-.086,.255,.207],[-.040,.275,.227],[.055,.26,.22],[.113,.185,.17]],4),42,.77),trim);
  const sh=new T.Shape();sh.moveTo(-.16,.015);sh.quadraticCurveTo(.10,-.015,.14,-.075);sh.lineTo(-.055,-.35);sh.quadraticCurveTo(-.09,-.23,-.16,.015);const g=new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelSize:.019,bevelThickness:.018,bevelSegments:3});add(tail,g,trim,[0,-.03,.235]);ellipsoid(scarf,trim,[-.17,-.012,.20],[.095,.080,.056]);
  const band=add(torso,loft(smoothProfile([[-.062,w*.92,d*.96],[.029,w*.92,d*.96]],3),44,.67),belt);
  const pocket=box(torso,top,.14,.12,.018,[0,.25,d*.99+.012],.016);tube(torso,cloth('#9eb18c','rib',.004),[[-.065,.30,d+.018],[.005,.309,d+.021],[.069,.30,d+.018]],.006);
 // Two independent pouch pockets: a physically separate fabric front, open
 // outer slanted entrance, shadowed lining and raised welt. The hand is real.
 for(const sign of [-1,1]){
  const pouchShape=new T.Shape();pouchShape.moveTo(sign*.09,.07);pouchShape.quadraticCurveTo(sign*.14,.05,sign*.30,.08);pouchShape.lineTo(sign*.345,.18);pouchShape.quadraticCurveTo(sign*.29,.27,sign*.27,.34);pouchShape.lineTo(sign*.095,.33);pouchShape.closePath();
  const geo=new T.ExtrudeGeometry(pouchShape,{depth:.028,bevelEnabled:true,bevelThickness:.009,bevelSize:.010,bevelSegments:2,steps:1});const qp=geo.attributes.position;for(let k=0;k<qp.count;k++){let x=qp.getX(k),y=qp.getY(k),z=qp.getZ(k);qp.setZ(k,z+.012*Math.sin((Math.abs(x)-.09)*PI/.26)*Math.sin((y-.06)*PI/.28));}geo.computeVertexNormals();add(torso,geo,top,[0,0,d+.023]);
  const lining=mat('#303a24',.95),welt=cloth('#6b8050','rib',.009);
  tube(torso,lining,[[sign*.346,.18,d+.026],[sign*.326,.235,d+.037],[sign*.270,.34,d+.025]],.022);
  tube(torso,welt,[[sign*.347,.177,d+.062],[sign*.326,.235,d+.063],[sign*.270,.34,d+.060]],.012);
 }

 }else{
  const vshape=new T.Shape();vshape.moveTo(-.12,.025);vshape.lineTo(.12,.025);vshape.lineTo(0,-.211);vshape.closePath();add(torso,new T.ShapeGeometry(vshape),skin,[0,.82,d*.95+.016]);tube(torso,mat('#6f6664',.9),[[-.13,.85,d*.82],[0,.61,d+.026],[.13,.85,d*.82]],.009);
  const apron=cloth('#e9e8e0','woven',.021),seam=cloth('#f3e8d9','rib',.009);
  const bibGeo=new T.PlaneGeometry(w*1.49,.54,24,25),bp=bibGeo.attributes.position;for(let i=0;i<bp.count;i++){let x=bp.getX(i),y=bp.getY(i),yn=(y+.27)/.54;bp.setX(i,x*(1-.08*yn));bp.setZ(i,.028+.026*Math.cos(x/(w*.75)*PI/2)+.006*Math.sin(x*24+y*9));}bibGeo.computeVertexNormals();add(torso,bibGeo,apron,[0,.32,d+.018]);for(let sign of [-1,1])tube(torso,seam,[[sign*w*.72,.06,d+.045],[sign*w*.68,.32,d+.047],[sign*w*.66,.59,d+.045]],.006);
  for(let sign of [-1,1]){const strap=box(torso,apron,.071,.36,.037,[sign*.15,.685,d*.88+.017],.010);strap.rotation.z=-sign*.065;ellipsoid(torso,mat('#b19055',.36,{metalness:.72}),[sign*.19,.58,d+.060],[.014,.014,.008]);}
  const apronSkirt=new T.Group();torso.add(apronSkirt);add(apronSkirt,loft(smoothProfile([[-.30,w*.88,d*.98],[-.16,w*.88,d*1.04],[-.02,w*.96,d*1.07],[.12,w*.94,d]],5),42,.64),apron);
  for(let sign of [-1,1]){const flap=box(torso,apron,.23,.25,.04,[sign*.13,-.105,d*1.08+.025],.025);flap.rotation.z=sign*-.07;box(torso,belt,.22,.036,.029,[sign*.13,.012,d*1.1+.04],.010);}
  add(torso,loft(smoothProfile([[-.023,w*.98,d*1.10],[.04,w*.98,d*1.10]],3),38,.67),belt);
  box(torso,belt,.15,.31,.20,[w+.078,-.066,-.018],.042);box(torso,belt,.10,.085,.11,[w+.014,.029,-.018],.018);
 }
 const legs=[],arms=[];
 for(const sign of [-1,1]){
  const width=spec.legWidth,depth=spec.legDepth;
  const garment=limbSurface(root,pants,u=>[width*(1-.27*u+.04*Math.sin(PI*u)),depth*(1-.21*u)]);
  const foot=boot(root,spec,sign);
  legs.push({sign,foot,garment,gap:0});
  const sleeve=limbSurface(torso,top,u=>[mix(spec.armWidth,spec.foreWidth,u)*(1-.08*Math.sin(u*PI)),mix(spec.armWidth*.88,spec.foreWidth*.86,u)]);
  const shoulderCap=ellipsoid(torso,top,[sign*(spec.shoulderX-.045),spec.shoulderY,0],[spec.armWidth*.98,spec.armWidth*1.07,spec.armWidth*.88]);const cuff=new T.Group();torso.add(cuff);add(cuff,loft(smoothProfile([[-.045,spec.foreWidth*1.095,spec.foreWidth*.94],[.043,spec.foreWidth*1.095,spec.foreWidth*.95]],3),32,.74),hero?cloth('#4f6741','rib',.015):cloth('#d5d7d1','rib',.013));
  const hnd=hand(torso,spec,sign),arm={sign,sleeve,shoulderCap,cuff,hnd,center:hnd.group,gap:0};arms.push(arm);
 }
 function armLocal(a,target,mode){const sign=a.sign,A=V(sign*(spec.shoulderX-.045),spec.shoulderY-.015,0.003);const P=target.clone(),o=solve(A,P,V(sign*.78,-.03,.14),hero?.465:.43,(hero?.43:.40)+.083);const axis=o.end.clone().sub(o.mid).normalize(),wrist=o.end.clone().addScaledVector(axis,-.083);a.shoulderCap.position.copy(A);a.shoulderCap.quaternion.setFromUnitVectors(Y,o.mid.clone().sub(A).normalize());a.sleeve.update(A,o.mid,wrist.clone().addScaledVector(axis,-.008));a.cuff.position.copy(wrist).addScaledVector(axis,.014);a.cuff.quaternion.setFromUnitVectors(Y,axis);a.hnd.group.position.copy(o.end);a.hnd.group.quaternion.setFromUnitVectors(V(0,-1,0),axis);a.hnd.pose(mode);a.hnd.group.visible=true;a.hnd.group.scale.set(1,mode==='pocket'?.92:1,mode==='pocket'?.43:1);a.gap=a.hnd.group.position.distanceTo(target);return a.hnd.group;}
 let last;
 function pose(t,o={}){last=o;const {hipOffset=[0,0,0],footTargets={},armTargets={},handModes={},torsoYaw=0,headYaw=0,headNod=0,sideLean=0,look=0,expression='neutral',mouth=0,blink=0}=o;const thigh=hero?.48:.455,shin=hero?.46:.44,maxChain=thigh+shin-.006;let hY=spec.hipY+hipOffset[1];
 // Keep the pelvis high for an upright stance, only lowering it when the
 // actual horizontal stance/swing reach requires it. The boot pivot stays on
 // the planted contact; solve the real chain before skin deformation.
 for(const l of legs){const q=footTargets[l.sign<0?'left':'right']??[l.sign*spec.hipX,0,0,0,0],x=q[0]*(hero?.94:.76),dx=x-(l.sign*spec.hipX+hipOffset[0]),dz=q[2]-.025-hipOffset[2],maxY=.25+q[1]+Math.sqrt(Math.max(.16,maxChain*maxChain-dx*dx-dz*dz))-.011;hY=Math.min(hY,maxY);}
 hip.position.set(hipOffset[0],hY,hipOffset[2]);torso.rotation.set(.023+Math.abs(sideLean)*.4,torsoYaw,-sideLean*.85);headPivot.rotation.set(headNod,headYaw,sideLean*.35);facial.draw(expression,blink,mouth,look);
 for(const l of legs){const q=footTargets[l.sign<0?'left':'right']??[l.sign*spec.hipX,0,0,0,0];const x=q[0]*(hero?.94:.76),lift=q[1],z=q[2],A=V(l.sign*spec.hipX+hipOffset[0],hip.position.y+.01,hipOffset[2]),B=V(x,.25+lift,z-.025),o=solve(A,B,V(0,.025,1),thigh,shin);l.gap=o.gap;l.flex=180-(A.clone().sub(o.mid).angleTo(B.clone().sub(o.mid))*180/PI);l.garment.update(A,o.mid,B);l.foot.position.set(x,lift,z);l.foot.rotation.set(q[3]??0,q[4]??0,0);}
 for(const a of arms){const key=a.sign<0?'left':'right',q=armTargets[key]??[a.sign*.47,.02,.32];armLocal(a,V(...q),handModes[key]??'relax');}
 root.updateMatrixWorld(true);
 }
 function handWorld(side,point){const a=arms.find(o=>o.sign===side);root.updateMatrixWorld(true);armLocal(a,torso.worldToLocal(V(...point)),'hold');root.updateMatrixWorld(true);return a.center.getWorldPosition(V(0,0,0));}
 pose(0);return {root,spec,torso,hip,head,headPivot,legs,arms,scarf,clothTail:tail,pose,handWorld,facePoint(x,y){return new T.Vector3(x,y,headFront(x,y,spec)+.007);},get lastPose(){return last},handCenter(s){root.updateMatrixWorld(true);return arms.find(a=>a.sign===s).center.getWorldPosition(V(0,0,0));}};
}
