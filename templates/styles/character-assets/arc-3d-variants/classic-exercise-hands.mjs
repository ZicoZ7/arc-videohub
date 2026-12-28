/** Native Quaternius Classic hands: use each original bind knuckle and bone
 * length. Rotate physical phalanges toward a cylinder, never translate them. */
export function createClassicHands(T){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),wp=o=>o.getWorldPosition(V()),unit=a=>a.clone().normalize(),cl=(x,a,b)=>Math.max(a,Math.min(b,x));
 function orient(b,q){b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(q));b.updateWorldMatrix(false,true)}
 function turn(b,q){orient(b,q.clone().multiply(b.getWorldQuaternion(Q())))}
 function aim(b,child,to){let a=wp(b),u=wp(child).sub(a),v=to.clone().sub(a);if(u.lengthSq()>1e-9&&v.lengthSq()>1e-9)turn(b,Q().setFromUnitVectors(u.normalize(),v.normalize()))}
 function reset(a){for(const b of a.fingers)b.quaternion.copy(a.fingerRest.get(b));a.hand.updateWorldMatrix(false,true)}
 function calibrate(a){
  let dir=wp(a.digits[1][1]).sub(wp(a.hand)).normalize(),side=wp(a.digits[0][1]).sub(wp(a.digits[3][1])).normalize();
  let norm=dir.clone().cross(side).normalize(),thumb=wp(a.thumb[1]).sub(wp(a.hand));if(norm.dot(thumb)<0)norm.negate();
  const q=a.hand.getWorldQuaternion(Q()).invert();const d=dir.applyQuaternion(q),n=norm.applyQuaternion(q);n.addScaledVector(d,-n.dot(d)).normalize();a.bindHandBasis=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(d,n,d.clone().cross(n)));a.fingerRest=new Map(a.fingers.map(b=>[b,b.quaternion.clone()]));a.palmReach=wp(a.hand).distanceTo(wp(a.digits[1][1]))*.83;
 }
 function face(a,dir,normal){let x=unit(dir),y=normal.clone().addScaledVector(x,-normal.dot(x));if(y.lengthSq()<1e-6)y=V(-a.sign,0,0).addScaledVector(x,a.sign*x.x);y.normalize();const z=x.clone().cross(y).normalize();orient(a.hand,Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)).multiply(a.bindHandBasis.clone().invert()));return{x,y,z};}
 function relax(a,dir,normal,curl=.2){reset(a);const b=face(a,dir,normal);for(const d of a.digits){turn(d[1],Q().setFromAxisAngle(b.z,curl*.55));turn(d[2],Q().setFromAxisAngle(b.z,curl*.75));}turn(a.thumb[1],Q().setFromAxisAngle(b.z,curl*.25));}
 function wristForGrip(center,dir,normal,radius,a){return center.clone().addScaledVector(unit(dir),-(a?.palmReach??.125)).addScaledVector(unit(normal),-(radius+.011));}
 function projection(p,c,ax){return c.clone().addScaledVector(ax,p.clone().sub(c).dot(ax));}
 function ring(p,c,ax,r,L,sign){let center=projection(p,c,ax),rad=p.clone().sub(center),rho=rad.length();if(rho<1e-7)rad=V(0,1,0);else rad.multiplyScalar(1/rho);const cos=cl((rho*rho+r*r-L*L)/Math.max(.00000001,2*rho*r),-1,1);return center.add(rad.applyAxisAngle(ax,sign*Math.acos(cos)).multiplyScalar(r));}
 function gripCylinder(a,center,axis,dir,normal,radius=.019){reset(a);const b=face(a,dir,normal),ax=unit(axis);for(const d of a.digits){const k=d[1],j=d[2],tip=d[3],p=wp(k),rad=p.clone().sub(projection(p,center,ax)),sign=ax.clone().cross(rad).dot(b.x)>0?1:-1,rr=radius+.007;aim(k,j,ring(p,center,ax,rr,wp(j).distanceTo(p),sign));aim(j,tip,ring(wp(j),center,ax,rr,wp(tip).distanceTo(wp(j)),sign));}const [root,mid,tip]=a.thumb;const pp=wp(mid),base=projection(pp,center,ax);const target=base.addScaledVector(b.x,-radius*.75).addScaledVector(b.y,radius*.65);aim(mid,tip,target);}
 return{calibrate,face,relax,gripCylinder,wristForGrip};
}
