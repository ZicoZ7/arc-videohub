// Deterministic shot QA. Declared proxy shapes, not a physics simulation.
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]);
const mul=(a,s)=>a.map(x=>x*s), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const len=(v)=>Math.hypot(...v), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>add(a,mul(sub(b,a),t));
const v3=(v)=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const basis=[[1,0,0],[0,1,0],[0,0,1]];
function metric(a){return a.every(v3)&&a.every((v,i)=>Math.abs(len(v)-1)<.0001&&a.every((w,j)=>i===j||Math.abs(dot(v,w))<.0001));}
function validateBox(box){
 if(!v3(box.center)||!v3(box.half)||box.half.some(x=>x<=0)||!metric(box.axes??basis))throw Error('Invalid oriented box: '+box.id);
}
function validateCapsule(c){
 if(!v3(c.a)||!v3(c.b)||!Number.isFinite(c.radius)||c.radius<=0)throw Error('Invalid body capsule: '+c.id);
}
export function orientedBoxFromMesh(mesh,id){
 mesh.updateWorldMatrix(true,false);mesh.geometry.computeBoundingBox();
 const e=mesh.matrixWorld.elements,{min,max}=mesh.geometry.boundingBox;
 const local=[(min.x+max.x)/2,(min.y+max.y)/2,(min.z+max.z)/2],cols=[e.slice(0,3),e.slice(4,7),e.slice(8,11)].map(x=>Array.from(x));
 const scale=cols.map(len),half=[(max.x-min.x)/2,(max.y-min.y)/2,(max.z-min.z)/2].map((x,i)=>x*scale[i]);
 const center=cols.reduce((c,x,i)=>add(c,mul(x,local[i])),[e[12],e[13],e[14]]);
 const box={id,center,half,axes:cols.map((x,i)=>mul(x,1/scale[i]))};validateBox(box);return box;
}
function pointBox(p,b){
 const d=sub(p,b.center),q=(b.axes??basis).map((axis,i)=>Math.abs(dot(d,axis))-b.half[i]);
 return Math.hypot(...q.map(x=>Math.max(0,x)))+Math.min(0,Math.max(...q));
}
function minSegment(a,b,f){
 let lo=0,hi=1;
 for(let i=0;i<34;i++){const l=(2*lo+hi)/3,r=(lo+2*hi)/3;if(f(mix(a,b,l))<=f(mix(a,b,r)))hi=r;else lo=l;}
 return Math.min(f(a),f(b),f(mix(a,b,(lo+hi)/2)));
}
export function capsuleBoxClearance(c,b){validateCapsule(c);validateBox(b);return minSegment(c.a,c.b,p=>pointBox(p,b))-c.radius;}
export function capsuleClearance(a,b){
 validateCapsule(a);validateCapsule(b);const d=sub(b.b,b.a),d2=dot(d,d);
 return minSegment(a.a,a.b,p=>len(sub(p,add(b.a,mul(d,d2>1e-12?clamp(dot(sub(p,b.a),d)/d2,0,1):0)))))-a.radius-b.radius;
}
// sampleAt(t) returns {bodies,solids,separatePairs,allow}. Allow entries explicitly name contact
// pairs and tolerated penetration, e.g. {body:'pelvis',solid:'cushion',maxDepth:.012}.
// Only annotate legitimate contacts; a nearby armrest or door remains a separate solid.
export function auditShotClearance(sampleAt,{start,end,fps=30,substeps=3,tolerance=.008}){
 if(![start,end,fps,substeps,tolerance].every(Number.isFinite)||start<0||end<start||fps<=0||substeps<1||tolerance<0||!Number.isInteger(substeps))throw Error('Invalid clearance sample range');
 const count=Math.ceil((end-start)*fps*substeps), violations=new Map();let samples=0;
 for(let i=0;i<=count;i++){
  const t=Math.min(end,start+i/(fps*substeps));
  const {bodies=[],solids=[],separatePairs=[],allow=[]}=sampleAt(t);
  const body=new Map(bodies.map(x=>[x.id,x])),pairs=new Map();
  for(const x of allow){if(typeof x.body!=='string'||typeof x.solid!=='string'||!Number.isFinite(x.maxDepth)||x.maxDepth<0)throw Error('Invalid contact exception');pairs.set(x.body+'|'+x.solid,x.maxDepth);}
  const record=(key,clearance,limit)=>{
   if(clearance>=-limit)return;
   const old=violations.get(key);
   if(!old)violations.set(key,{pair:key,first:t,last:t,worstAt:t,depth:-clearance,samples:1});
   else{old.last=t;old.samples++;if(-clearance>old.depth){old.depth=-clearance;old.worstAt=t;}}
  };
  for(const a of bodies)for(const b of solids){const key=a.id+'|'+b.id;record(key,capsuleBoxClearance(a,b),pairs.get(key)??tolerance);}
  for(const [a,b] of separatePairs){if(!body.has(a)||!body.has(b))throw Error('Unknown body in separation test');const k=a+'|'+b;record(k,capsuleClearance(body.get(a),body.get(b)),pairs.get(k)??tolerance);}
  samples++;
 }
 return {ok:violations.size===0,samples,violations:[...violations.values()].sort((a,b)=>b.depth-a.depth)};
}
