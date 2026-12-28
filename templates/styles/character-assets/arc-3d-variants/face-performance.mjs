
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import {ARC_FACES} from '../../arc-lockin-assets/app-art.mjs';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const SX=.000397,SY=.0003647,X0=511.5,Y0=137.5,TOP=1.8;
const xy=(x,y)=>[(x-X0)*SX,TOP-(y-Y0)*SY];
const svg=(x,y)=>[x/SX+X0,(TOP-y)/SY+Y0];
function lowerBound(a,x){let l=0,r=a.length;while(l<r){const m=(l+r)>>1;if(a[m]<x)l=m+1;else r=m;}return l;}
function interpolate(a,b,x){if(x<=a[0])return b[0];if(x>=a[a.length-1])return b[b.length-1];const i=lowerBound(a,x);return b[i-1]+(b[i]-b[i-1])*(x-a[i-1])/(a[i]-a[i-1]);}
function frontSurface(head){
 const p=head.geometry.attributes.position,by=new Map();
 for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i),z=p.getZ(i);if(!by.has(y))by.set(y,[]);by.get(y).push([x,z]);}
 const ys=[...by.keys()].sort((a,b)=>a-b),rings=ys.map(y=>{
  const pts=by.get(y),zs=pts.map(p=>p[1]).sort((a,b)=>a-b),med=(zs[Math.floor((zs.length-1)/2)]+zs[Math.ceil((zs.length-1)/2)])/2;
  const m=new Map();for(const [x,z] of pts){if(z>=med-.0001)m.set(x,Math.max(m.get(x)??-Infinity,z));}
  const xx=[...m.keys()].sort((a,b)=>a-b);return [xx,xx.map(x=>m.get(x))];
 });
 return (x,y)=>{const yy=clamp(y,ys[0],ys.at(-1));const i=Math.max(1,Math.min(ys.length-1,lowerBound(ys,yy)));const k=(yy-ys[i-1])/(ys[i]-ys[i-1]||1);return interpolate(...rings[i-1],x)*(1-k)+interpolate(...rings[i],x)*k;};
}
function bounds(pts){let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;for(const p of pts){xmin=Math.min(xmin,p.x);xmax=Math.max(xmax,p.x);ymin=Math.min(ymin,p.y);ymax=Math.max(ymax,p.y);}return {xmin,xmax,ymin,ymax,cx:(xmin+xmax)/2,cy:(ymin+ymax)/2,w:xmax-xmin,h:ymax-ymin};}
function getShapeInfo(name){
 const loader=new SVGLoader(),src=loader.parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+ARC_FACES[name]+'" fill="#090909" fill-rule="evenodd"/></svg>').paths[0];
 const shapes=SVGLoader.createShapes(src).map(shape=>({shape,outer:shape.getPoints(8),...bounds(shape.getPoints(8))}));
 // Original native eye art has two main outlines. Separate pupil geometry in
 // wideEyed is retained as its own component; holes stay a part of the eye.
 for(const o of shapes){
  const nearCenter=Math.abs(o.cx-X0)<135;
  if(o.ymin>=545&&nearCenter)o.kind='mouth';
  else if(o.ymax<=430&&o.ymin<365)o.kind='brow';
  else if(o.w<=112&&o.h<=112&&o.ymin>395&&o.ymax<571)o.kind='pupil';
  else if(o.ymax<593&&Math.abs(o.cx-X0)>35)o.kind='eye';
  else o.kind='detail';
  o.side=o.cx<X0?-1:1;
 }
 return shapes;
}
function distOutline(x,y,points){let best=Infinity;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],dx=b.x-a.x,dy=b.y-a.y;const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1));const d=(x-a.x-t*dx)**2+(y-a.y-t*dy)**2;if(d<best)best=d;}return Math.sqrt(best);}
function makeMeta(x,y,s,profile,z,front){
 // Only inner pupil/notch triangles move. The exact outer eyelid rim is
 // anchored through distance-to-outer-boundary; attached pupil art can glide.
 const surface=front(...xy(x,y)),offset=z-surface;
 const weight=s.kind==='pupil'?1:s.kind==='eye'?smooth(distOutline(x,y,s.outer)/45):0;
 return {x,y,z,offset,kind:s.kind,side:s.side,eyeCX:profile.cx,eyeCY:profile.cy,pupilCX:s.cx,pupilCY:s.cy,weight,mouthCX:s.cx,mouthCY:s.cy};
}
function eyeProfile(shapes,side){return shapes.filter(s=>s.kind==='eye'&&s.side===side).sort((a,b)=>b.w*b.h-a.w*a.h)[0]??{cy:480,cx:side<0?367:657,w:220,h:150};}
function nativeGeometry(T,original,shapes,front){
 const geom=original.clone(),p=geom.attributes.position,metas=[];
 for(let i=0;i<p.count;i++){
  const x3=p.getX(i),y3=p.getY(i),z=p.getZ(i),[x,y]=svg(x3,y3),side=x<X0?-1:1;
  const o=y>580?(shapes.find(s=>s.kind==='mouth')??{kind:'mouth',cx:515,cy:616,side}):eyeProfile(shapes,side);
  metas.push(makeMeta(x,y,o,o,z,front));
 }
 return {geometry:geom,metas};
}
function variantGeometry(T,shapes,front){
 const vertices=[],indices=[],metas=[];
 for(const s of shapes){
  const geo=new T.ShapeGeometry(s.shape,12),p=geo.attributes.position,idx=geo.index?.array??Array.from({length:p.count},(_,i)=>i);
  const cache=new Map(),profile=eyeProfile(shapes,s.side);
  function vid(x,y){
   const key=x.toFixed(5)+','+y.toFixed(5);if(cache.has(key))return cache.get(key);
   const [xx,yy]=xy(x,y),z=front(xx,yy)+.0035,k=vertices.length/3;
   cache.set(key,k);vertices.push(xx,yy,z);metas.push(makeMeta(x,y,s,profile,z,front));return k;
  }
  function tri(a,b,c,n=0){
   const dist=(u,v)=>Math.hypot((u[0]-v[0])*SX,(u[1]-v[1])*SY);
   if(n<7&&Math.max(dist(a,b),dist(b,c),dist(c,a))>.006){
    const ab=[(a[0]+b[0])/2,(a[1]+b[1])/2],bc=[(b[0]+c[0])/2,(b[1]+c[1])/2],ca=[(c[0]+a[0])/2,(c[1]+a[1])/2];
    tri(a,ab,ca,n+1);tri(ab,b,bc,n+1);tri(ca,bc,c,n+1);tri(ab,bc,ca,n+1);return;
   }
   // SVG Y is down; reverse winding toward front after mapping to head.
   if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)[b,c]=[c,b];
   indices.push(vid(...a),vid(...b),vid(...c));
  }
  for(let i=0;i<idx.length;i+=3)tri([p.getX(idx[i]),p.getY(idx[i])],[p.getX(idx[i+1]),p.getY(idx[i+1])],[p.getX(idx[i+2]),p.getY(idx[i+2])]);
  geo.dispose();
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();return {geometry,metas};
}
/**
 * Real surface-conforming native ink rig for Arc Classic. Original default face
 * geometry remains identical at zero controls; other faces are the app's actual
 * vector art triangulated and mapped over the actual curved head, not decals.
 * Caller controls emotional beat, gaze, blink, and word-timed articulation.
 */
function closedLids(T,profiles,front,material,parent){
 const vertices=[],indices=[];
 for(const profile of profiles){
  const n=24,span=profile.w*.88,mid=profile.cy;
  for(let j=0;j<=n;j++){
   const u=j/n*2-1,x=profile.cx+span*.5*u,y=mid+7*(1-u*u),w=2+5.5*Math.pow(Math.max(0,1-u*u),.38);
   for(const k of [-1,1]){const [xx,yy]=xy(x,y+k*w);vertices.push(xx,yy,front(xx,yy)+.0049);}
   if(j){const a=vertices.length/3-4;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mat=new T.MeshBasicMaterial({color:material.color?.clone()??new T.Color('#090909'),side:T.DoubleSide,toneMapped:false});
 const lid=new T.Mesh(geo,mat);lid.name='Native Arc closed eyelids';lid.visible=false;lid.frustumCulled=false;parent.add(lid);return lid;
}
export function createClassicArcFacePerformance(T,actor,{expressions=['default','smirk','annoyed','wideEyed','pleased','unimpressed'],expressiveSpeech=false}={}){
 const face=actor.getObjectByName('Arc_native_default_face'),head=actor.getObjectByName('Arc_modeled_hexagonal_head');
 if(!face?.geometry||!head?.geometry||face.parent!==head.parent)throw Error('Classic Arc native rigid head/face topology expected');
 const original=face.geometry,front=frontSurface(head),models={};
 for(const name of expressions){
  if(!ARC_FACES[name])throw Error('Unknown native expression '+name);
  const shapes=getShapeInfo(name);
  models[name]=name==='default'?nativeGeometry(T,original,shapes,front):variantGeometry(T,shapes,front); models[name].lids=closedLids(T,[-1,1].map(side=>eyeProfile(shapes,side)),front,face.material,face.parent);
 }
 // Optional open-mouth ink for presenter shots, conformed to the same native head surface.
 let speechInk=null;
 if(expressiveSpeech){const n=32,verts=new Float32Array((n+1)*3),inds=[];for(let i=1;i<=n;i++)inds.push(0,i,i===n?1:i+1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(verts,3));g.setIndex(inds);
  speechInk=new T.Mesh(g,new T.MeshBasicMaterial({color:'#090909',side:T.DoubleSide,toneMapped:false}));speechInk.name='Arc expressive open mouth';speechInk.visible=false;speechInk.frustumCulled=false;face.parent.add(speechInk);}
 let last={expression:'default',gazeX:0,gazeY:0,blink:0,mouth:0},active=null;
 face.frustumCulled=false;
 function apply({expression='default',gazeX=0,gazeY=0,blink=0,mouth=0,round=0,wide=0}={}){
  const model=models[expression]??models.default;
  gazeX=clamp(gazeX,-1,1);gazeY=clamp(gazeY,-1,1);blink=clamp(blink);mouth=clamp(mouth);round=clamp(round);
  if(active!==model){if(active)active.lids.visible=false;face.geometry=model.geometry;active=model;}
  const closed=blink>=.82;model.lids.visible=closed;
  const pos=model.geometry.attributes.position;
  const mouths=model.metas.filter(m=>m.kind==='mouth');const open=!!speechInk&&mouth>.085&&mouths.length>0;
  if(speechInk){speechInk.visible=open;if(open){const m=mouths[0],cx=m.mouthCX??515,cy=m.mouthCY??616;
   const rr=clamp(round),ww=clamp(wide),rx=(26+mouth*(25+18*ww))*(1-.35*rr),ry=5+mouth*(35+8*rr);
   const a=speechInk.geometry.attributes.position;const put=(i,u,v)=>{const [x,y]=xy(u,v);a.setXYZ(i,x,y,front(x,y)+.0057);};put(0,cx,cy+3);
   for(let j=0;j<32;j++){let q=j/32*2*Math.PI;put(j+1,cx+rx*Math.cos(q),cy+3+ry*Math.sin(q));}a.needsUpdate=true;}}

  for(let i=0;i<model.metas.length;i++){
   const m=model.metas[i];let x=m.x,y=m.y;
   if(m.kind==='eye'||m.kind==='pupil'){
    if(closed){x=m.eyeCX;y=m.eyeCY;} // collapse ink polygons only when the curved closed-lid mesh takes over
    else{
     if(m.kind==='pupil'){x+=m.eyeCX-m.pupilCX+28*gazeX;y+=m.eyeCY-m.pupilCY+11*gazeY;}
     else{x+=m.weight*25*gazeX;y+=m.weight*10*gazeY;}
     y=m.eyeCY+(y-m.eyeCY)*(1-.935*blink);
    }
   }else if(m.kind==='mouth'){
    if(open){x=m.mouthCX;y=m.mouthCY;}else{
    x=m.mouthCX+(x-m.mouthCX)*(1-.10*mouth-.12*round*mouth);
    y=m.mouthCY+(y-m.mouthCY)*(1+(expression==='default'?1.30:.72)*mouth+.22*round*mouth);}
   }
   const [xx,yy]=xy(x,y),zz=(x===m.x&&y===m.y)?m.z:front(xx,yy)+Math.max(m.offset,.00435);
   pos.setXYZ(i,xx,yy,zz);
  }
  pos.needsUpdate=true;last={expression,gazeX,gazeY,blink,mouth,round,wide,openMouth:open};
 }
 return {apply,state:()=>({...last}),counts:()=>Object.fromEntries(Object.entries(models).map(([key,m])=>[key,m.metas.length])),dispose(){if(speechInk){speechInk.removeFromParent();speechInk.geometry.dispose();speechInk.material.dispose();}face.geometry=original;for(const m of Object.values(models)){m.geometry.dispose();m.lids.geometry.dispose();m.lids.material.dispose();m.lids.removeFromParent();}}};
}

