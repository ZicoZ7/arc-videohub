
import * as T from 'three';
// Native Classic facial overlays on the actual source head surface and original head joint.
// The original face primitives are hidden only on the actors which opt into this module.
export function classicHumanFace(actor){
 let src=null;actor.actor.traverse(o=>{if(o.isSkinnedMesh&&/^Skin$/i.test(o.material?.name??'')&&/head/i.test(o.name+' '+o.parent?.name))src=o;});
 if(!src)return null;
 for(const f of [...actor.eyes,...actor.brows,...actor.mouth])f.o.visible=false;
 const g=src.geometry,pa=g.attributes.position,index=g.index?.array??Uint32Array.from({length:pa.count},(_,i)=>i),tris=[];
 for(let k=0;k<index.length;k+=3){let ids=[index[k],index[k+1],index[k+2]],v=ids.map(i=>[pa.getX(i),pa.getY(i),pa.getZ(i)]);if(Math.max(...v.map(x=>x[2]))<.09)continue;tris.push(v);}
 const cache=new Map(),head=src.skeleton.bones.indexOf(actor.bones.Head),headIndex=head<0?src.skeleton.bones.findIndex(x=>x.name==='Head'):head;
 function surface(x,y){const key=Math.round(x*1800)+':'+Math.round(y*1800);if(cache.has(key))return cache.get(key);let z=-1;for(const [a,b,c] of tris){const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-10)continue;const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/d;if(u>=-.002&&v>=-.002&&u+v<=1.002)z=Math.max(z,u*a[2]+v*b[2]+(1-u-v)*c[2]);}if(z<0)z=.142;cache.set(key,z);return z;}
 const N=24,black=new T.MeshBasicMaterial({color:0x312018,side:T.DoubleSide,toneMapped:false}),white=new T.MeshBasicMaterial({color:0xf0ece1,side:T.DoubleSide,toneMapped:false}),iris=new T.MeshBasicMaterial({color:0x3d2b20,side:T.DoubleSide,toneMapped:false}),pupil=new T.MeshBasicMaterial({color:0x15161a,side:T.DoubleSide,toneMapped:false}),lip=new T.MeshBasicMaterial({color:0x542622,side:T.DoubleSide,toneMapped:false}),mouthInside=new T.MeshBasicMaterial({color:0x261b1b,side:T.DoubleSide,toneMapped:false});
 function oval(name,material,layer){const geo=new T.BufferGeometry(),a=new Float32Array((N+1)*3),j=new Uint16Array((N+1)*4),w=new Float32Array((N+1)*4),idx=[];for(let i=0;i<=N;i++){j[i*4]=headIndex;w[i*4]=1;if(i<N)idx.push(0,i+1,(i+1)%N+1);}geo.setAttribute('position',new T.BufferAttribute(a,3));geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(j,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));geo.setIndex(idx);const o=new T.SkinnedMesh(geo,material);o.name='Classic performance '+name;o.position.copy(src.position);o.quaternion.copy(src.quaternion);o.scale.copy(src.scale);src.parent.add(o);o.updateMatrixWorld(true);o.bind(src.skeleton,src.bindMatrix.clone());o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;
 return {o,set(x,y,rx,ry,angle=0,curve=0){const ag=geo.attributes.position,put=(i,px,py)=>ag.setXYZ(i,px,py,surface(px,py)+layer);put(0,x,y);for(let i=0;i<N;i++){let t=2*Math.PI*i/N,dx=rx*Math.cos(t),dy=ry*Math.sin(t),co=Math.cos(angle),si=Math.sin(angle);put(i+1,x+dx*co-dy*si,y+dx*si+dy*co+curve*(dx/Math.max(.0001,rx))**2);}ag.needsUpdate=true;}};}
 const eyes=[-1,1].map(s=>({s,outline:oval('eye ink',black,.0023),sclera:oval('sclera',white,.0034),iris:oval('iris',iris,.0048),pupil:oval('pupil',pupil,.0060),shine:oval('catchlight',white,.0067),brow:oval('brow',black,.003)}));
 const lips=oval('lips',lip,.003),open=oval('mouth opening',mouthInside,.0044),teeth=oval('upper teeth',white,.0056);
 let state={};
 function apply({expression='neutral',gazeX=0,gazeY=0,blink=0,mouth=0,round=.25}={}){state={expression,gazeX,gazeY,blink,mouth,round};const worry=expression==='worried'?1:0,firm=expression==='firm'?1:0,smile=expression==='pleased'?1:0,surprise=expression==='surprised'?1:0;
 for(const e of eyes){const x=e.s*.041,y=1.696,rx=.0195,ry=Math.max(.0012,(.0084+.0038*surprise-.0016*firm-.0014*smile)*(1-blink*.92)),roll=e.s*(.04+.09*firm-.10*worry);e.outline.set(x,y,rx+.0016,ry+.0015,roll);e.sclera.set(x,y,rx,ry,roll);const gx=gazeX*.0068,gy=gazeY*ry*.24;e.iris.set(x+gx,y+gy,.0063,Math.min(ry*.86,.008));e.pupil.set(x+gx,y+gy,.0038,Math.min(ry*.66,.0055));e.shine.set(x+gx-.0016,y+gy+.002,.00135,Math.min(.0015,ry*.33));for(const q of [e.iris,e.pupil,e.shine])q.o.visible=blink<.76;e.brow.set(x,1.716+.010*surprise+.006*worry-.003*firm+.002*smile,.0215,.0032,e.s*(.04+.31*firm-.29*worry));}
 const mx=.000,my=1.615+.001*smile,rx=.020+.006*smile-.006*round*mouth,ry=.0023+.011*mouth+.003*surprise;lips.set(mx,my,rx,ry,smile*.03,.0042*smile-.0047*worry);open.set(mx,my-.0007,Math.max(.005,rx*.89),Math.max(.0008,ry*.78),0,.0035*smile-.0038*worry);open.o.visible=mouth>.045||surprise>.5;teeth.set(mx,my+ry*.43,rx*.68,.0016+.001*mouth);teeth.o.visible=mouth>.46&&round<.62;}
 return {apply,state:()=>({...state})};
}

