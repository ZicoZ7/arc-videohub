import * as T from 'three';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),v=a=>new T.Vector3(...a),mix=(a,b,t)=>a.clone().lerp(b,t);
const smooth=u=>u*u*(3-2*u);
// Camera move is designed once per shot using its stable cast envelope, never
// attached to the actor's head bob, gait, repetitive sine or frame-to-frame correction.
export function classifyShot(s){
 if(s.framing)return s.framing;
 if(/glove macro|leather and memory|hospital monitor|boot and moving|boots trample|real picnic objects|ball flies|floor-level|eyes open/.test(s.name.toLowerCase()))return 'insert';
 if(/packed stadium aerial|stadium under golden|castle looms|beautiful valley closing|blanket swells across|cloth starts to move|arena scale/.test(s.name.toLowerCase()))return 'establish';
 if(/reaction after impact|rival reacts|rival in the locker|breathe and smile|sweat in the ring|relief, not a statue|king loses|regent on|her answer|girl answers|girl accepts|he has to apologize/.test(s.name.toLowerCase()))return 'reaction';
 if((s.actors?.length??0)>1)return 'group';
 if(['track','crane','drop','rise'].includes(s.camera)||s.action==='kick'||s.action==='dribble')return 'action';
 return 'medium';
}
function boundsAt(shot,seconds,movement,specOf,floor){
 const points=[],policy=classifyShot(shot);
 for(const cue of shot.actors??[]){
  const spec=specOf(cue),p=movement(cue,seconds).p,k=cue.scale??1,b=(spec.build??1)*k,h=(spec.height??1)*k,z=p[2],y=p[1]+floor,x=p[0],fallen=cue.action==='fallen'||Math.abs(cue.roll??0)>1,ground=cue.action==='sitGround',sit=cue.action==='sit',kneeling=cue.action==='injured'||cue.action==='kneel'||cue.action==='crouch';
  let top=fallen?.65*h:ground?1.52*h:kneeling?2.12*h:sit?2.10*h:2.75*h;
  if(spec.outfit==='royal'&&!fallen)top+=.14*h;if(!fallen)top+=((spec.body?.legLength??1)-1)*.84*h;
  // Broad guard/celebrating arm envelope includes hands and head; shots with a
  // deliberate facial insert bypass whole-body framing.
  let radius=fallen?1.22*b:cue.guard?.90*b:cue.action==='celebrate'||cue.action==='wave'||cue.action==='shout'?1.0*b:.80*b;
  let base=policy==='group'||policy==='action'?y+.02:y+.02;
  for(const xx of [x-radius,x+radius])for(const zz of [z-.34*b,z+.42*b]){points.push(new T.Vector3(xx,base,zz));points.push(new T.Vector3(xx,y+top,zz));}
 }
 // Explicit story object anchors may be used alongside the actors.
 for(const point of shot.framePoints??[])points.push(v(point));
 return points;
}
const limits={home:{x:5.45,z:[-4.3,5.55],y:4.15},gym:{x:5.4,z:[-5.4,7.4],y:4.0},locker:{x:4.1,z:[-5.6,7.5],y:4.0},clinic:{x:4.6,z:[-4.2,4.55],y:3.9},palace:{x:5.25,z:[-6.4,8.8],y:6.25}};
function roomClamp(eye,world){const r=limits[world];if(!r)return eye;eye.x=clamp(eye.x,-r.x,r.x);eye.y=clamp(eye.y,.20,r.y);eye.z=clamp(eye.z,r.z[0],r.z[1]);return eye;}
function projectFit(eye,aim,fov,aspect,points,world){
 const camera=new T.PerspectiveCamera(fov,aspect,.05,120);camera.position.copy(eye);camera.lookAt(aim);camera.updateMatrixWorld(true);
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(const point of points){const q=point.clone().project(camera);minX=Math.min(minX,q.x);maxX=Math.max(maxX,q.x);minY=Math.min(minY,q.y);maxY=Math.max(maxY,q.y);}
 if(!points.length)return {fit:1,rect:[0,0,0,0]};
 return {fit:Math.max(Math.abs(minX)/.91,Math.abs(maxX)/.91,Math.abs(minY)/.82,Math.abs(maxY)/.86),rect:[minX,minY,maxX,maxY]};
}
export function planCamera(shot,d,aspect,movement,specOf,floor=0){
 const policy=classifyShot(shot),E=(shot.eye??[[1,2,6],[.8,2,5.8]]).map(v),A=(shot.aim??[[0,1.4,0],[0,1.4,0]]).map(v);
 const frameSubjects=['group','action'].includes(policy)||shot.framing==='hero-wide';const pts=[boundsAt(shot,0,movement,specOf,floor),boundsAt(shot,d,movement,specOf,floor)];let fov=shot.fov??42;
 // Reframe an actual moving subject from its start/end position rather than a
 // stale world aim point. For an intentionally expansive world view, use the
 // authored establishing composition.
 if(frameSubjects&&pts[0].length){
  for(let i=0;i<2;i++){const box=new T.Box3().setFromPoints(pts[i]),center=box.getCenter(new T.Vector3()),offset=E[i].clone().sub(A[i]);A[i].copy(center);E[i].copy(center).add(offset);}
  for(let pass=0;pass<4;pass++){
   let ratio=1;for(let i=0;i<2;i++)ratio=Math.max(ratio,projectFit(roomClamp(E[i].clone(),shot.world),A[i],fov,aspect,pts[i],shot.world).fit);
   if(ratio<=1.025)break;
   // Retain the angle and perspective; back off in open space. Indoors, choose
   // a wider physical lens instead of moving through a wall.
   if(limits[shot.world])fov=Math.min(64,2*Math.atan(Math.tan(fov*Math.PI/360)*ratio*1.02)*180/Math.PI);
   else for(let i=0;i<2;i++){const offset=E[i].clone().sub(A[i]).multiplyScalar(Math.min(1.44,ratio*1.02));E[i].copy(A[i]).add(offset);}
  }
 }
 const e0=roomClamp(E[0].clone(),shot.world),e1=roomClamp(E[1].clone(),shot.world);
 // At very short cuts, camera motion is restrained; a tracking move follows
 // the travel path at linear speed, while an emotional dolly eases once.
 const moved=shot.camera!=='locked'&&(!!shot.camera||shot.eye&&e0.distanceTo(e1)>.025);
 if(!moved&&!shot.orbit){e1.copy(e0);A[1].copy(A[0]);}
 return {policy,fov,eye:[e0,e1],aim:A,frameSubjects,audit:pts.map((p,i)=>projectFit(i?e1:e0,A[i],fov,aspect,p,shot.world))};
}
export function sampleCamera(camera,shot,plan,t,d,hit=0){
 const u=clamp(t/d),moving=shot.camera==='track',q=moving?u:.60*u+.40*smooth(u);camera.fov=plan.fov;camera.updateProjectionMatrix();
 if(shot.orbit){const a=u*2*Math.PI,y=shot.orbitCenter??1.37;camera.position.set(Math.sin(a)*6.4,y+.85,Math.cos(a)*6.4);camera.lookAt(0,y,0);camera.updateMatrixWorld(true);return v([0,y,0]);}
 const eye=mix(plan.eye[0],plan.eye[1],q),aim=mix(plan.aim[0],plan.aim[1],q);
 if(shot.camera==='impact'&&hit>0){const right=new T.Vector3().subVectors(eye,aim).cross(new T.Vector3(0,1,0)).normalize();eye.addScaledVector(right,.018*hit).add(new T.Vector3(0,.023*hit,0));}
 camera.position.copy(eye);camera.lookAt(aim);camera.updateMatrixWorld(true);return aim;
}
