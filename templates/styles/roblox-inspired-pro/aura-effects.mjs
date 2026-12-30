import * as T from 'three';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const rnd=i=>{const n=Math.sin(i*127.1+41.7)*43758.5453;return n-Math.floor(n);};
const col=(c)=>new T.Color(c);
const glow=(c)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
export function createAuraEffects(scene,{color='#70ccff',count=200,origin=[0,.2,0]}={}){
 const root=new T.Group();scene.add(root);root.position.set(...origin);
 const rings=Array.from({length:5},(_,i)=>{const m=new T.Mesh(new T.TorusGeometry(1,.017,10,100),glow(i===0?'#ffffff':color));m.rotation.x=-Math.PI/2;root.add(m);return m});
 const arcs=Array.from({length:14},(_,i)=>{const p=new Float32Array(33*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const l=new T.Line(g,new T.LineBasicMaterial({color:i%3===0?'#e8faff':color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));l.frustumCulled=false;root.add(l);return l});
 const tube=new T.InstancedMesh(new T.CylinderGeometry(.005,.005,1,6),glow('#57cdff'),arcs.length*32);tube.frustumCulled=false;root.add(tube);const dir=new T.Vector3(),up=new T.Vector3(0,1,0),p0=new T.Vector3(),p1=new T.Vector3();const dust=new T.InstancedMesh(new T.IcosahedronGeometry(.065,0),new T.MeshStandardMaterial({color:'#716b86',roughness:.96}),count), sparks=new T.InstancedMesh(new T.IcosahedronGeometry(.016,0),glow(color),count);root.add(dust,sparks);dust.frustumCulled=sparks.frustumCulled=false;
 const p=new T.Object3D(),light=new T.PointLight(color,0,20,2);light.position.y=1;root.add(light);
 const wave=new T.Mesh(new T.RingGeometry(.91,1,100),glow(color));wave.rotation.x=-Math.PI/2;root.add(wave);
 function draw(t,{charge=0,hit=-100,scale=1,after=0,halo=0}={}){
  const u=t-hit,rise=clamp(charge),pulse=u>=0?Math.exp(-u*2.8):0;root.visible=rise>0||u>=0&&u<6||halo>0;
  light.intensity=rise*16+pulse*72;light.distance=scale*18;
  for(let i=0;i<rings.length;i++){let q=u-i*.115,m=rings[i];m.visible=q>=0&&q<1.8;if(m.visible){let r=(.30+q*7.1)*scale;m.scale.setScalar(r);m.position.y=.035+i*.055;m.material.opacity=(1-clamp(q/1.8))*.9;}}
  wave.visible=u>=0&&u<.6;if(wave.visible){wave.scale.setScalar((.45+u*9)*scale);wave.position.y=.08;wave.material.opacity=.36*(1-u/.6);}
  for(let i=0;i<arcs.length;i++){let l=arcs[i],a=l.geometry.attributes.position.array,active=rise>0||u>=0&&u<1.4;l.visible=false;if(!active)continue;const base=i*Math.PI*2/arcs.length+t*.27,len=scale*(.55+rise*1.6+pulse*2.8);for(let j=0;j<=32;j++){let f=j/32,theta=base+f*.67+.06*Math.sin(j*3.13+i+t*18),r=len*(.63+.37*f)*(.92+.09*rnd(i*31+j));a.set([Math.cos(theta)*r,.16+f*(1.10*rise+.95*pulse)+.095*Math.sin(j*3+i+t*20),Math.sin(theta)*r],j*3);}l.geometry.attributes.position.needsUpdate=true;l.material.opacity=clamp(rise*.85+pulse);for(let j=0;j<32;j++){p0.fromArray(a,j*3);p1.fromArray(a,(j+1)*3);dir.subVectors(p1,p0);p.position.copy(p0).addScaledVector(dir,.5);p.quaternion.setFromUnitVectors(up,dir.clone().normalize());p.scale.set(1,dir.length(),1);p.updateMatrix();tube.setMatrixAt(i*32+j,p.matrix);}}tube.visible=rise>0||u>=0&&u<1.4;tube.material.opacity=clamp(rise*.9+pulse);tube.instanceMatrix.needsUpdate=true;
  for(let i=0;i<count;i++){const a=rnd(i*7+1)*Math.PI*2,s=rnd(i*7+2),q=u-.02*rnd(i+22),age=clamp(q,0,4),r=(.16+(3+8*s)*age)*scale,yy=.05+Math.max(0,(2.2+5*rnd(i+44))*age-4.9*age*age);p.position.set(Math.cos(a)*r,yy,Math.sin(a)*r);p.rotation.set(i+age*4,i*.3+age*2,i*2-age*5);p.scale.setScalar(q>=0&&q<3.3&&(root.position.z<0||p.position.z<2.9)&&p.position.y<2.75?(1-clamp((q-2.4)/.9))*(.4+s*1.5)*scale:0);p.updateMatrix();dust.setMatrixAt(i,p.matrix);
   const orbit=a+t*(.8+s),h=(rnd(i+51)*2.8+.10+t*.3)%3.1;p.position.set(Math.cos(orbit)*(.8+s*2.1)*scale,h,Math.sin(orbit)*(.8+s*2.1)*scale);if(u>=0&&u<1.1){p.position.set(Math.cos(a)*r,.08+(3+s*4)*q-2.1*q*q,Math.sin(a)*r);};p.scale.setScalar(Math.max(rise*.85,halo*.45,pulse*2)*(.45+s));p.updateMatrix();sparks.setMatrixAt(i,p.matrix);}
  dust.instanceMatrix.needsUpdate=sparks.instanceMatrix.needsUpdate=true;
 }
 return {root,draw};
}
export function inkFrame(ctx,w,h,frame,t){
 const pixels=ctx.getImageData(0,0,w,h),d=pixels.data,threshold=[82,132,55][frame]??90;
 for(let i=0;i<d.length;i+=4){const v=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2],k=v>threshold?245:10;d[i]=d[i+1]=d[i+2]=frame===1?255-k:k;}ctx.putImageData(pixels,0,0);
 ctx.save();ctx.strokeStyle=frame===1?'#111':'#fff';ctx.globalAlpha=.7;let x=w*.5,y=h*.5;for(let i=0;i<22;i++){const a=i*Math.PI*2/22+frame*.09;ctx.lineWidth=2+i%3;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*w*.37,y+Math.sin(a)*h*.25);ctx.lineTo(x+Math.cos(a)*w,y+Math.sin(a)*h);ctx.stroke();}ctx.restore();
}

// An opt-in world-space transfer ribbon. Both endpoints are measured on the
// actual animated objects, so color, width and travel are independent of shot.
export function createAnchoredRibbon(parent,{color='#fff8ed',width=.045,seed=0,speed=3.1,opacity=.92,segments=60}={}){
 const n=Math.max(12,Math.min(100,segments)),pos=new Float32Array((n+1)*6),ind=[];
 for(let i=0;i<n;i++){const a=i*2;ind.push(a,a+1,a+2,a+1,a+3,a+2);}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geom.setIndex(ind);
 const material=new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const mesh=new T.Mesh(geom,material);mesh.frustumCulled=false;parent.add(mesh);const direction=new T.Vector3(),axis=new T.Vector3(),p=new T.Vector3();
 function draw(A,B,t,power=1){power=clamp(power);mesh.visible=power>.004;if(!mesh.visible)return;direction.subVectors(B,A);if(direction.lengthSq()<1e-7){mesh.visible=false;return;}
  axis.set(1,.1,0).projectOnPlane(direction.clone().normalize());if(axis.lengthSq()<.0001)axis.set(0,0,1).projectOnPlane(direction.clone().normalize());axis.normalize();
  for(let j=0;j<=n;j++){const u=j/n*power,arc=Math.sin(Math.PI*u),phi=seed+u*6-t*speed;
   p.copy(A).addScaledVector(direction,u).addScaledVector(axis,arc*(.18+.22*Math.sin(phi)));p.y+=arc*.18*Math.cos(phi);p.z+=arc*.22*Math.cos(phi);
   const w=width*(.15+.85*Math.pow(Math.sin(Math.PI*u),.55))*(.68+.32*Math.cos(phi*1.5));
   pos.set([p.x+axis.x*w,p.y+axis.y*w,p.z+axis.z*w,p.x-axis.x*w,p.y-axis.y*w,p.z-axis.z*w],j*6);
  }geom.attributes.position.needsUpdate=true;
 }
 return {mesh,draw,dispose(){parent.remove(mesh);geom.dispose();material.dispose();}};
}
