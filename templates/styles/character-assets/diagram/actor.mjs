import {resolveDiagramCharacter,drawDiagramHead,diagramFaces} from '../../diagram-motion/characters.mjs';

// A full-body Diagram rig using the same smooth cross-section and swept garment
// construction as Wojak Pro; the art, colors, expression paths and hairline are
// specifically Diagram Motion. No camera-dependent face swapping or flat cutout.
export function createDiagramAssetActor(T,id){
  const a=resolveDiagramCharacter(id),root=new T.Group(),core=new T.Group(),headPivot=new T.Group();root.add(core,headPivot);
  const V=(x,y,z)=>new T.Vector3(x,y,z),M=(color)=>new T.MeshStandardMaterial({color,roughness:.83,metalness:0});
  const skin=M(a.skin),skinShadow=M(a.shade),hair=M(a.hair),shirt=M(a.top),trim=M(a.shadow),accent=M(a.collar),pants=M(a.pants),shoe=M('#f1dfc9'),sole=M('#b49b81'),gold=M('#edb842');
  const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;};
  const oval=(p,m,x,y,z,rx,ry,rz)=>{const o=add(p,new T.SphereGeometry(1,36,24),m,x,y,z);o.scale.set(rx,ry,rz);return o;};
  const smooth=(profiles,y)=>{
    let i=profiles.findIndex(p=>p[0]>=y)-1;
    i=Math.max(0,Math.min(profiles.length-2,i<0&&(y>=profiles.at(-1)[0])?profiles.length-2:i));
    const p=profiles[i],q=profiles[i+1],pr=profiles[Math.max(0,i-1)],nx=profiles[Math.min(profiles.length-1,i+2)],t=Math.max(0,Math.min(1,(y-p[0])/(q[0]-p[0]))),t2=t*t,t3=t2*t;
    return [1,2,3].map(k=>{const x=p[k]||0,z=q[k]||0,m0=(z-(pr[k]||0))*(q[0]-p[0])/(q[0]-pr[0]),m1=((nx[k]||0)-x)*(q[0]-p[0])/(nx[0]-p[0]);return (2*t3-3*t2+1)*x+(t3-2*t2+t)*m0+(-2*t3+3*t2)*z+(t3-t2)*m1;});
  };
  function net(rows,cols,point,wrap=true){
    const pos=[],uv=[],idx=[];
    for(let r=0;r<rows;r++)for(let j=0;j<=cols;j++){const t=r/(rows-1),u=j/cols,p=point(t,u);pos.push(...p);uv.push(u,t);}
    for(let r=0;r<rows-1;r++)for(let j=0;j<cols;j++){const x=r*(cols+1)+j,y=x+cols+1;idx.push(x,x+1,y,y,x+1,y+1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    if(wrap){const n=g.attributes.normal;for(let r=0;r<rows;r++){const l=r*(cols+1),rr=l+cols,v=new T.Vector3().fromBufferAttribute(n,l).add(new T.Vector3().fromBufferAttribute(n,rr)).normalize();n.setXYZ(l,v.x,v.y,v.z);n.setXYZ(rr,v.x,v.y,v.z);}}
    return g;
  }
  function profilePoint(profile,y,theta,extra=0,cloth=0,round=.91){
    const [w,d,z]=smooth(profile,y),sn=Math.sin(theta),cs=Math.cos(theta),f=cloth*Math.sin(theta*5+y*16)*Math.sin(Math.PI*(y-profile[0][0])/(profile.at(-1)[0]-profile[0][0]))**2;
    return [(Math.max(.001,w)+extra)*Math.sign(sn)*Math.abs(sn)**round,y,z+(Math.max(.001,d)+extra+f)*Math.sign(cs)*Math.abs(cs)**round];
  }
  function rings(p,mat,profile,cloth=0,round=.91){
    return add(p,net(64,72,(f,u)=>profilePoint(profile,profile[0][0]+f*(profile.at(-1)[0]-profile[0][0]),u*Math.PI*2,0,cloth,round)),mat);
  }
  function tube(parent,material,points,radii){
    const curve=new T.CatmullRomCurve3(points,false,'centripetal'),frame=curve.computeFrenetFrames(40,false);
    return add(parent,net(41,32,(f,u)=>{const i=Math.round(f*40),v=curve.getPointAt(f),q=f*(radii.length-1),j=Math.min(radii.length-2,Math.floor(q)),k=q-j,r=radii[j]+(radii[j+1]-radii[j])*k;
      v.addScaledVector(frame.normals[i],Math.cos(u*Math.PI*2)*r);v.addScaledVector(frame.binormals[i],Math.sin(u*Math.PI*2)*r*.94);return v.toArray();}),material);
  }
  const sleeveProfile=[[0,.01,.01],[.025,.116,.111],[.09,.126,.119],[.31,.148,.133],[.53,.162,.144],[.65,.16,.15],[.72,.12,.116],[.755,.02,.02]];
  const lowerSleeve=[[0,.016,.016],[.018,.105,.096],[.12,.113,.101],[.33,.136,.125],[.53,.14,.128],[.59,.13,.117],[.62,.018,.018]];
  const arm=[];
  for(const side of [-1,1]){
    const upper=new T.Group(),lower=new T.Group(),hand=new T.Group();core.add(upper,lower,hand);
    const shell=new T.Mesh(new T.BufferGeometry(),shirt);core.add(shell);
    
    rings(lower,trim,[[.012,.105,.097],[.025,.111,.102],[.08,.111,.102],[.099,.106,.098]],0);
    oval(hand,skin,0,-.098,0,.095,.133,.068);oval(hand,skin,-side*.082,-.075,.035,.047,.067,.049);
    tube(hand,skinShadow,[V(-.045,-.137,.061),V(0,-.152,.067),V(.04,-.132,.058)],[.006,.008,.004]);
    arm.push({side,upper,lower,hand,shell,last:''});
  }
  const hips=[[1.65,.32,.17],[1.665,.48,.234],[1.7,.53,.255],[1.83,.51,.245],[1.91,.43,.20],[1.94,.02,.015]];
  rings(core,pants,hips,.005,.86);
  for(const side of [-1,1]){
    const leg=new T.Group();leg.position.x=side*.282;core.add(leg);
    rings(leg,pants,[[.19,.13,.12],[.24,.151,.144],[.42,.157,.151],[.64,.175,.163],[.81,.19,.189],[1.02,.225,.21],[1.27,.244,.236],[1.51,.257,.249],[1.74,.244,.236],[1.82,.18,.178],[1.85,.01,.01]],.013,.93);
    // Sole is a separate full-length grounded shoe last, not a ball.
    const foot=new T.Group();foot.position.set(0,0,.035);foot.rotation.y=side*.08;leg.add(foot);
    const shoeProfile=[[.015,.03,.05,.095],[.028,.184,.325,.095],[.084,.19,.327,.095],[.119,.19,.325,.095],[.144,.177,.30,.09],[.21,.157,.23,.025],[.275,.135,.135,-.03],[.30,.02,.02,-.04]];
    rings(foot,shoe,shoeProfile,0,.86);
    rings(foot,sole,[[.006,.015,.02,.095],[.015,.181,.315,.095],[.04,.19,.328,.095],[.075,.19,.328,.095],[.082,.182,.318,.095]],0,.78);
    for(let k=0;k<3;k++){const z=.16+k*.05; tube(foot,accent,[V(-.087,.221-k*.018,z),V(0,.235-k*.018,z+.01),V(.087,.221-k*.018,z)],[.007,.009,.007]);}
  }
  const torsoP=[[1.69,.04,.04],[1.72,.49,.254],[1.78,.60,.28],[1.91,.63,.29],[2.13,.64,.309],[2.37,.67,.31],[2.51,.69,.29],[2.63,.60,.252],[2.72,.40,.19],[2.78,.235,.135],[2.81,.16,.13]];
  rings(core,shirt,torsoP,.012,.86);
  rings(core,trim,[[1.723,.51,.26],[1.746,.604,.284],[1.785,.616,.29],[1.812,.607,.288]],0,.86);
  rings(core,skin,[[2.67,.16,.135],[2.74,.208,.166],[2.83,.212,.16],[2.95,.202,.153],[3.00,.18,.14]],0,.9);
  function clothLine(points,material,radius){tube(core,material,points.map(p=>V(...p)),[radius,radius,radius]);}
  if(a.garment==='hoodie'){
    // Native V-shaped folded hood, rear hood volume, two strings and pouch.
    oval(core,trim,0,2.64,-.235,.38,.253,.184);
    oval(core,shirt,0,2.65,-.288,.329,.206,.148);
    clothLine([[-.33,2.72,.175],[-.25,2.61,.255],[0,2.555,.314],[.25,2.61,.255],[.33,2.72,.175]],trim,.051);
    for(const side of [-1,1]){
      clothLine([[side*.16,2.58,.301],[side*.16,2.43,.333],[side*.16,2.26,.337]],accent,.012);
      clothLine([[side*.16,2.28,.336],[side*.16,2.245,.336]],accent,.023);
    }
    const pouch=net(17,32,(f,u)=>{const y=1.88+f*.25,x=(u*2-1)*(.34-.065*f),[w,d,z]=smooth(torsoP,y),surface=z+d*Math.sqrt(Math.max(0,1-(x/w)**2));return [x,y,surface+.009+.035*Math.sin(Math.PI*u)*Math.sin(Math.PI*f)];},false);add(core,pouch,trim);
  }else{
    clothLine([[-.27,2.75,.13],[-.19,2.65,.237],[0,2.61,.293],[.19,2.65,.237],[.27,2.75,.13]],trim,.035);
    clothLine([[-.26,2.752,.151],[-.16,2.664,.252],[0,2.625,.312],[.16,2.664,.252],[.26,2.752,.151]],accent,.014);
  }
  // Native Diagram head silhouette, with soft 3D jaw/cheeks, ears and separate
  // hair volume; precise front facial paths are surface-conforming decals.
  headPivot.position.set(0,3.41,.012);
  const hp=[[-.651,.015,.018,.09],[-.625,.20,.22,.035],[-.545,.37,.32,.006],[-.425,.49,.39,-.005],[-.26,.59,.45,-.014],[-.09,.642,.473,-.025],[.065,.65,.482,-.034],[.23,.635,.468,-.034],[.40,.594,.441,-.04],[.55,.518,.39,-.05],[.68,.398,.31,-.045],[.77,.245,.20,-.035],[.815,.10,.08,-.012],[.825,.008,.008,0]];
  rings(headPivot,skin,hp,0,.91);
  for(const side of [-1,1]){
    oval(headPivot,skin,side*.64,-.083,-.018,.106,.126,.083);
    oval(headPivot,skinShadow,side*.673,-.085,.036,.036,.063,.031);
    if(a.cut==='bun')oval(headPivot,gold,side*.659,-.235,.038,.04,.045,.034);
  }
  // Sculpted cap follows a native side-swept/bun boundary. Short fringe in
  // the front, lower temples and complete rear volume for all camera views.
  const hairline=theta=>{
    const facing=Math.cos(theta),x=Math.sin(theta);
    if(facing<0)return -.21+.18*Math.pow(Math.abs(x),3);
    if(a.cut==='bun')return .14+.19*Math.max(0,-x)-.38*Math.pow(Math.abs(x),5);
    return .215+.14*Math.max(0,x)-.42*Math.pow(Math.abs(x),5);
  };
  const cap=net(40,80,(f,u)=>{const th=u*Math.PI*2,y0=hairline(th),y=y0+(hp.at(-1)[0]-y0)*f,pt=profilePoint(hp,y,th,.025*(.66+.34*Math.sin(Math.PI*f)),0,.91);pt[1]+=.025*Math.sin(Math.PI*f/2);return pt;});add(headPivot,cap,hair);
  if(a.cut==='bun'){
    oval(headPivot,hair,-.30,.83,-.13,.285,.275,.26);
    oval(headPivot,hair,-.35,.70,-.25,.242,.19,.236);
  }
  const cvs=document.createElement('canvas');cvs.width=cvs.height=512;
  const ctx=cvs.getContext('2d'),tex=new T.CanvasTexture(cvs);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const faceMat=new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,alphaTest:.045,roughness:.95,side:T.DoubleSide});
  // Draw all features using the original native paths. Project X/Y onto the
  // actual sculpt surface. It stays in place and disappears in a true orbit.
  const face=net(48,56,(f,u)=>{
    const y=-.64+f*1.28,x=(u*2-1)*.68,[w,d,z]=smooth(hp,y),ratio=Math.min(.997,Math.abs(x)/Math.max(.001,w)),th=Math.asin(Math.pow(ratio,1/.91))*Math.sign(x),v=profilePoint(hp,y,th,.005,0,.91);return [v[0],v[1],v[2]+.001];
  },false);add(headPivot,face,faceMat);
  let last='';
  function paint(expression,blink,open,headTurn){const key=[expression,Math.round(blink*10),Math.round(open*10),Math.round(headTurn*5)].join('/');if(key===last)return;last=key;
    ctx.clearRect(0,0,512,512);ctx.save();ctx.translate(256,256);ctx.scale(512*.0087/1.36,512*.0087/1.28);drawDiagramHead(ctx,id,{expression,blink,open,glance:Math.sign(headTurn)*.35,faceOnly:true,showSweat:true});ctx.restore();tex.needsUpdate=true;
  }
  const up=V(0,1,0);
  const connect=(g,a,b,len)=>{const d=b.clone().sub(a);g.position.copy(a);g.quaternion.setFromUnitVectors(up,d.clone().normalize());g.scale.y=d.length()/len;};
  function pose({x=0,y=0,z=0,scale=1,turn=0,tilt=0,headTurn=0,front=0,expression='calm',blink=0,open=1,reach=0,rise=0,contacts={},armsVisible=true}={}){
    root.position.set(x,y,z);root.scale.setScalar(scale);root.rotation.y=turn;headPivot.position.y=3.41+Math.min(.10,Math.max(-.08,rise));headPivot.rotation.set(front,headTurn,tilt,'YXZ');
    paint(diagramFaces[expression]?expression:'calm',blink,open,headTurn);
    root.updateMatrixWorld(true);
    for(const piece of arm){const {side,upper,lower,hand,shell}=piece;upper.visible=lower.visible=hand.visible=shell.visible=armsVisible;
      const shoulder=V(side*.55,2.54,.015),target=V(side*(.687-.14*reach),1.57+.48*reach,.066+.80*reach),pole=V(side*.76,2.12,.075);
      if(contacts[side])target.lerp(root.worldToLocal(V(...contacts[side].at)),contacts[side].weight??1);
      const dir=target.clone().sub(shoulder),d=Math.max(.06,Math.min(1.035,dir.length()));dir.normalize();
      const L=.55,N=.49,axis=(L*L-N*N+d*d)/(2*d),perp=pole.sub(shoulder);perp.addScaledVector(dir,-perp.dot(dir));if(perp.lengthSq()<.00001)perp.set(side,0,0);
      const elbow=shoulder.clone().addScaledVector(dir,axis).addScaledVector(perp.normalize(),Math.sqrt(Math.max(0,L*L-axis*axis))),wrist=shoulder.clone().addScaledVector(dir,d);
      const k=[...shoulder,...elbow,...wrist].map(n=>Math.round(n*150)).join('/'); if(k!==piece.last){piece.last=k; const curve=tube(core,shirt,[shoulder.clone().add(V(-side*.032,.03,0)),shoulder,shoulder.clone().lerp(elbow,.52),elbow,elbow.clone().lerp(wrist,.46),wrist],[.126,.161,.153,.128,.12,.103]);shell.geometry.dispose();shell.geometry=curve.geometry;core.remove(curve);} connect(lower,wrist,elbow,.62);hand.position.copy(wrist);hand.quaternion.setFromUnitVectors(up,elbow.clone().sub(wrist).normalize());
    }
  }
  pose();return {root,headPivot,pose};
}



