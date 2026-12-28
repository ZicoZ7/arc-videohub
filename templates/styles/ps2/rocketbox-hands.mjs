/** Physically articulated Rocketbox hands. Native phalanx offsets never change.
 * Local +X runs along the hand/fingers; +Y is palm flexion; +Z is lateral.
 * Cylinder contact uses intersecting segment/chord geometry, not stretched bone offsets.
 */
export function createRocketboxHands(T){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),X=V(1),Z=V(0,0,1),wp=o=>o.getWorldPosition(V()),saved=new WeakMap();
 const rest=b=>{if(!saved.has(b))saved.set(b,b.quaternion.clone());return saved.get(b)};
 const norm=v=>v.clone().normalize(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const digit=(a,k,j=0)=>a.fingers.find(b=>new RegExp('finger'+k+(j?j:'')+'$','i').test(b.name.replace(/[ _]/g,'')));
 function orient(b,q){b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(q));b.updateWorldMatrix(false,true)}
 function turn(b,delta){orient(b,delta.clone().multiply(b.getWorldQuaternion(Q())))}
 function aim(b,point,child){let u=child?wp(child).sub(wp(b)):X.clone().applyQuaternion(b.getWorldQuaternion(Q())),d=point.clone().sub(wp(b));if(u.lengthSq()>1e-10&&d.lengthSq()>1e-10)turn(b,Q().setFromUnitVectors(u.normalize(),d.normalize()))}
 function reset(a){for(const b of a.fingers)b.quaternion.copy(rest(b));a.hand.updateWorldMatrix(false,true)}
 function flex(b,angle){if(!b)return;b.quaternion.copy(rest(b)).multiply(Q().setFromAxisAngle(Z,angle));b.updateWorldMatrix(false,true)}
 function face(a,dir,palmNormal){const x=norm(dir),y=palmNormal.clone().addScaledVector(x,-palmNormal.dot(x));if(y.lengthSq()<1e-6)y.copy(V(-a.sign,0,0)).addScaledVector(x,a.sign*x.x);y.normalize();const z=x.clone().cross(y).normalize();orient(a.hand,Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)));return{x,y,z}}
 function flat(a,dir=V(0,0,1),palmNormal=V(0,-1,0)){reset(a);face(a,dir,palmNormal);for(let k=1;k<=4;k++){const angles=[[-.11,-.13,-.08],[-.15,-.10,-.12],[-.19,-.07,-.04],[-.24,-.04,-.04]][k-1];for(let j=0;j<3;j++)flex(digit(a,k,j),angles[j])}flex(digit(a,0,1),-.14);flex(digit(a,0,2),-.11)}
 function relax(a,dir,palmNormal,curl=.18){reset(a);face(a,dir,palmNormal);for(let k=1;k<=4;k++){const f=curl*(.72+.10*k);for(let j=0;j<3;j++)flex(digit(a,k,j),f*[.85,1.38,.75][j])}flex(digit(a,0,1),curl*.42);flex(digit(a,0,2),curl*.55)}
 function wristForGrip(center,dir,normal,radius=.02){return center.clone().addScaledVector(norm(dir),-.080).addScaledVector(norm(normal),-(radius+.017))}
 function projection(p,c,ax){return c.clone().addScaledVector(ax,p.clone().sub(c).dot(ax))}
 function ringTarget(p,center,axis,radius,length,sign){const c=projection(p,center,axis),rad=p.clone().sub(c),rho=rad.length();if(rho<1e-7)rad.copy(V(0,1,0));else rad.multiplyScalar(1/rho);const cosine=clamp((rho*rho+radius*radius-length*length)/(Math.max(1e-8,2*rho*radius)),-1,1);return c.add(rad.applyAxisAngle(axis,sign*Math.acos(cosine)).multiplyScalar(radius))}
 function twoBone(b0,b1,b2,target,pole){const a=wp(b0),l=a.distanceTo(wp(b1)),m=wp(b1).distanceTo(wp(b2)),d=target.clone().sub(a),dist=clamp(d.length(),Math.abs(l-m)+.0001,l+m-.0001);if(d.lengthSq()<1e-9)return;d.normalize();const vv=pole.clone().sub(a).addScaledVector(d,-pole.clone().sub(a).dot(d));if(vv.lengthSq()<1e-8)vv.copy(V(0,0,1));vv.normalize();const cos=(l*l+dist*dist-m*m)/(2*dist),q=a.clone().addScaledVector(d,cos).addScaledVector(vv,Math.sqrt(Math.max(0,l*l-cos*cos)));aim(b0,q,b1);aim(b1,a.clone().addScaledVector(d,dist),b2)}
 function gripCylinder(a,center,axis,dir,palmNormal,radius=.02){
  reset(a);const basis=face(a,dir,palmNormal),ax=norm(axis),D=basis.x,N=basis.y;
  for(let k=1;k<=4;k++){const b0=digit(a,k),b1=digit(a,k,1),b2=digit(a,k,2);if(!b0||!b1||!b2)continue;const p=wp(b0),c=projection(p,center,ax),rad=p.clone().sub(c),sign=ax.clone().cross(rad).dot(D)>0?1:-1;const rr=radius+[.009,.010,.009,.008][k-1];const L0=wp(b1).distanceTo(p),L1=wp(b2).distanceTo(wp(b1));
   aim(b0,ringTarget(p,center,ax,rr,L0,sign),b1);aim(b1,ringTarget(wp(b1),center,ax,rr,L1,sign),b2);aim(b2,ringTarget(wp(b2),center,ax,rr,[.020,.022,.020,.017][k-1],sign));
  }
  // Opposing thumb wraps the underside of the cylinder toward the index finger.
  const th=digit(a,0),th1=digit(a,0,1),th2=digit(a,0,2),idx=digit(a,1,1);if(th&&th1&&th2&&idx){
   const tp=wp(th),ip=wp(idx),c=projection(tp,center,ax);const inward=clamp(ip.clone().sub(c).dot(ax),-.035,.035);c.addScaledVector(ax,inward*.83);
   const target=c.clone().addScaledVector(D,-(radius+.007)*.80).addScaledVector(N,(radius+.007)*.55);
   const pole=tp.clone().addScaledVector(N,-.036).addScaledVector(D,-.020);twoBone(th,th1,th2,target,pole);aim(th2,c.clone().addScaledVector(N,radius+.008).addScaledVector(D,-.004));
  }
 }
 return{flat,relax,face,gripCylinder,wristForGrip,digit,reset}
}
