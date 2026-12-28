import {resolveDiagramCharacter,diagramCast, drawDiagramHead, drawDiagramWardrobe, roundedHead, diagramHairPaths, diagramTorsoPath, diagramNeckPath} from './characters.mjs';
import {diagramLoft,createTurntableHead} from './volume-head.mjs';

export function createDiagramVolumeStage(T, W=720,H=1280) {
  const scene=new T.Scene();scene.background=new T.Color('#4f2e31');
  const camera=new T.OrthographicCamera(-3,3,3*H/W,-3*H/W,.1,60);
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(W,H,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.setClearColor('#54302d');
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const mat=(color)=>new T.MeshLambertMaterial({color});
  const mesh=(g,c,x,y,z,p=scene)=>{const o=new T.Mesh(g,typeof c==='string'?mat(c):c);o.position.set(x,y,z);p.add(o);return o;};
  const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
  const ball=(r,c,x,y,z,p,sx=1,sy=1,sz=1)=>{const o=mesh(new T.SphereGeometry(r,28,20),c,x,y,z,p);o.scale.set(sx,sy,sz);return o;};
  const cyl=(rt,rb,h,c,x,y,z,p,n=36)=>mesh(new T.CylinderGeometry(rt,rb,h,n),c,x,y,z,p);
  const ring=(r,d,c,x,y,z,p)=>{const o=mesh(new T.TorusGeometry(r,d,10,48),c,x,y,z,p);o.rotation.x=Math.PI/2;return o;};
  const ambient=new T.HemisphereLight('#fff0d8','#a090a5',2.1);scene.add(ambient);
  const sun=new T.DirectionalLight('#fff2d9',1.25);sun.position.set(-4,8,6);scene.add(sun);

  box(13,10,.25,'#55323b',0,4,-4.1);
  const back=box(13,6,.12,'#69433d',0,3.05,-3.89);
  const cream=new T.Color('#cda280'), night=new T.Color('#69433d');
  box(14,.16,16,'#97664c',0,-.12,1);
  for(let i=-9;i<=9;i++)box(.028,.016,15,'#70453b',i*.66,-.031,1);
  for(let row=0;row<7;row++)for(let n=-5;n<=5;n++){box(.72,.014,.032,'#80503c',n*1.42+(row%2)*.66,-.026,row*1.4-3);}
  for(let i=-4;i<=4;i++)box(.09,6,.17,'#4b2b32',i*1.45,3,-3.67);
  box(13,.18,.28,'#46242c',0,5.2,-3.58);
  for(let i=-3;i<=3;i++){
    const xx=i*1.48, yy=4.73+(i%2)*.12, z=-2.75;
    box(.034,.39,.034,'#352229',xx,yy+.52,z);
    ball(.38,i%2?'#c94435':'#d6573c',xx,yy,z,scene,1,.87,.80);
    cyl(.17,.17,.06,'#473142',xx,yy+.34,z);
    cyl(.16,.17,.058,'#473142',xx,yy-.34,z);
    for(let q=-2;q<=2;q++)ring(Math.sqrt(.142-(q*.112)**2)*.83,.012,'#a2372e',xx,yy+q*.1,z);
  }
  box(5.8,.13,.48,'#a56642',.66,3.08,-3.31);
  box(5.8,.12,.45,'#79523c',.66,2.48,-3.31);
  for(let i=0;i<16;i++){
    const x=-1.88+i*.33, hi=.23+((i*7)%4)*.056;
    cyl(.074,.10,hi,['#90a181','#daa94c','#ba634a','#799eae','#ebc38c'][i%5],x,3.16+hi*.5,-3.24);
    cyl(.045,.061,.055,'#e5c6a5',x,3.19+hi,-3.24);
  }
  for(let i=0;i<8;i++)cyl(.15,.086,.116,['#edcc9b','#b4c3ac','#edcc9b'][i%3],-1.61+i*.45,2.62,-3.23);
  box(12,.20,1.46,'#ad7046',0,1.13,1.04);
  box(12,1.17,.26,'#8e533c',0,.585,1.68);
  box(12,.08,.29,'#704035',0,1.02,1.68);
  for(const sign of [-1,1])box(.82,.47,.8,'#754334',sign*1.15,.235,-.37);
  for(let i=-10;i<=10;i++)box(.025,1,.024,'#734338',i*.48,.51,1.82);
  for(let i=0;i<18;i++)box(.26+(i%4)*.24,.006,.012,'#c18656',-3.75+(i*.49)%7.5,1.237,.45+(i%6)*.195);
  box(.69,.018,.43,'#f3dfb7',-1.19,1.244,1.17);
  for(let j=0;j<3;j++)box(.36-j*.048,.003,.016,'#a98064',-1.23,1.255,1.06+j*.068);

  const bowl=new T.Group();scene.add(bowl);
  cyl(.49,.28,.25,'#bb4d37',0,.13,0,bowl);
  ring(.476,.031,'#edc79b',0,.254,0,bowl);
  cyl(.446,.446,.03,'#f0b356',0,.245,0,bowl);
  const noodleMat=mat('#f8d385');
  for(let i=0;i<9;i++){
    const points=Array.from({length:31},(_,j)=>{const f=j/30;return v(-.28+.56*f,.269+Math.sin(f*23+i)*.0035,(i-4)*.056+Math.sin(f*13+i*1.7)*.027);});
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),26,.013,6,false),noodleMat,0,0,0,bowl);
  }
  for(let i=0;i<7;i++)ball(.025,'#558653',Math.sin(i*7.7)*.28,.282,Math.cos(i*2.4)*.28,bowl,1,.45,1.4);
  const egg=ball(.115,'#fff0cb',.16,.275,-.15,bowl,1,.26,.64);egg.rotation.y=.4;
  ball(.055,'#e9933a',.16,.305,-.15,bowl,1,.22,.72);
  const steamMat=new T.MeshBasicMaterial({color:'#fff3d3',transparent:true,opacity:.15,depthWrite:false});
  const vapor=Array.from({length:3},(_,i)=>ball(.034,steamMat,(i-1)*.17,.4,-.02,bowl,1,2.8,1));

  const kai=createDiagramVolumeActor(T,'kai'), ren=createDiagramVolumeActor(T,'ren'), sora=createDiagramVolumeActor(T,'sora');
  for(const a of [kai,ren,sora])scene.add(a.root);
  function draw({t,hero,guests,bowlZ=1.08,angle=0,wide=0,zoom=1,lean=0}){
    back.material.color.copy(cream).lerp(night,guests ? .81 : .33);
    const weight=hero.contact ?? 0;
    kai.pose({...hero,contacts:{[-1]:{at:[-.491,1.43,bowlZ+.24],weight},1:{at:[.611,1.43,bowlZ+.24],weight}}});
    ren.root.visible=!!guests;sora.root.visible=!!guests;
    if(guests){ren.pose(guests[0]);sora.pose(guests[1]);}
    bowl.position.set(.06,1.235,bowlZ);
    vapor.forEach((o,i)=>{const lift=((t*.54+i*.29)%1);o.position.x=(i-1)*.18+Math.sin(t*1.9+i)*.06;o.position.y=.40+lift*.48;o.position.z=-.08;o.scale.set(1+(lift*.35),2.5-lift,1);});
    const framing=2.42+wide*.63;
    camera.left=-framing;camera.right=framing;camera.top=framing*H/W;camera.bottom=-framing*H/W;
    camera.position.set(angle,2.99+lean,11);camera.lookAt(0,2.00,0);
    camera.zoom=zoom;camera.updateProjectionMatrix();renderer.render(scene,camera);
    return renderer.domElement;
  }
  return {draw,dispose(){renderer.dispose();}};
}

// Reusable rig for any set. Units are world units; an optional contacts map supplies wrist targets.
export function createDiagramVolumeActor(T,id,{fullBody=false}={}){
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const mat=(color)=>new T.MeshLambertMaterial({color});
  const mesh=(g,c,x,y,z,p)=>{const o=new T.Mesh(g,typeof c==='string'?mat(c):c);o.position.set(x,y,z);p.add(o);return o;};
  const ball=(r,c,x,y,z,p,sx=1,sy=1,sz=1)=>{const o=mesh(new T.SphereGeometry(r,28,20),c,x,y,z,p);o.scale.set(sx,sy,sz);return o;};
  const cyl=(rt,rb,h,c,x,y,z,p,n=36)=>mesh(new T.CylinderGeometry(rt,rb,h,n),c,x,y,z,p);

  const segment=(r,c,p)=>cyl(r,r,1,c,0,0,0,p,22);
  const elbowJoint=(r,c,p)=>ball(r,c,0,0,0,p);
  const up=v(0,1,0);
  // Build the solid from the same M/L/Q/Z outline used by Canvas, not from a replacement sphere.
  const unit=2.16/256;
  function relief(path,color,z,depth,p,originY=0,scale=1){
    const tokens=path.match(/[MLQZ]|-?\d+(?:\.\d+)?/g), sh=new T.Shape(); let i=0;
    const get=()=>[Number(tokens[i++])*unit*scale,originY-Number(tokens[i++])*unit*scale];
    while(i<tokens.length){const k=tokens[i++];if(k==='M')sh.moveTo(...get());else if(k==='L')sh.lineTo(...get());else if(k==='Q')sh.quadraticCurveTo(...get(),...get());else sh.closePath();}
    const geo=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:.021,bevelSize:.018,bevelSegments:3,curveSegments:20});
    return mesh(geo,color,0,0,z,p);
  }
  function bone(o,a,b){
    const d=b.clone().sub(a);
    o.position.copy(a).addScaledVector(d,.5);
    o.quaternion.setFromUnitVectors(up,d.clone().normalize());
    o.scale.y=d.length();
  }
  function textured(sizeX,sizeY,paint,p,x,y,z){
    const cvs=document.createElement('canvas');cvs.width=512;cvs.height=512;
    const c=cvs.getContext('2d');const map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace;
    const o=mesh(new T.PlaneGeometry(sizeX,sizeY),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.035,depthWrite:true}),x,y,z,p);
    return {update(data){c.clearRect(0,0,512,512);paint(c,data);map.needsUpdate=true;},o};
  }
  function actor(id){
    const spec=resolveDiagramCharacter(id),root=new T.Group(),headPivot=new T.Group();root.add(headPivot);
    const lift=fullBody ? .89 : 0;
    const spine=new T.Group();spine.position.y=lift;if(fullBody)spine.scale.set(.93,1,.79);root.add(spine);
    headPivot.position.set(0,2.42+lift,fullBody ? .074 : .165);
    // Full solid contour with a shallow bevel. Art on the front preserves the exact cheek, fringe and neckline.
    let face;
    if(fullBody){
      const sculpt=createTurntableHead(T,id);sculpt.object.scale.z=.89;headPivot.add(sculpt.object);face={update:sculpt.update};
      const torso=diagramLoft(T,[[.98,.39,.05,-.13],[1.02,.68,.211,-.23],[1.16,.72,.246,-.27],[1.40,.76,.188,-.22],[1.58,.69,.16,-.20],[1.71,.47,.11,-.15],[1.82,.22,.09,-.12],[1.85,.01,.025,-.035]]);
      const bodyMat=new T.MeshLambertMaterial({color:spec.top,side:T.DoubleSide});mesh(torso,bodyMat,0,0,0,spine);
    }else{
      relief(roundedHead,spec.shade,-.24,.44,headPivot,0,.975);
      relief(diagramHairPaths[spec.cut],spec.hair,-.29,.47,headPivot,0,.985);
      face=textured(2.16,2.16,(c,opts)=>{c.save();c.translate(256,256);c.scale(2,2);drawDiagramHead(c,id,opts);c.restore();},headPivot,0,0,.244);
      relief(diagramTorsoPath,spec.top,-.253,.43,spine,2.76,.994);
    }
    const neck=relief(diagramNeckPath,spec.skin,fullBody ? -.12 : -.033,fullBody ? .244 : .194,spine,2.76);
    if(fullBody)neck.material=new T.MeshBasicMaterial({color:spec.skin});
    const shirt=textured(2.16,2.16,c=>{c.save();c.translate(256,0);c.scale(2,2);drawDiagramWardrobe(c,id);c.restore();},spine,0,1.68,.220);shirt.update();
    if(fullBody){
      const hood=textured(1.42,.90,c=>{c.save();c.translate(256,238);c.scale(2.3,2.3);c.fillStyle=spec.shadow;c.fill(new Path2D('M -72 -24 Q 0 -41 72 -24 Q 66 18 32 34 Q 0 44 -32 34 Q -66 18 -72 -24 Z'));c.strokeStyle=spec.top;c.lineWidth=2.5;c.stroke(new Path2D('M -52 -12 Q 1 30 52 -12'));c.restore();},spine,0,1.64,-.224);
      hood.o.rotation.y=Math.PI;hood.update();
      const hipGeo=diagramLoft(T,[[1.66,.30,.125,-.20],[1.70,.52,.144,-.205],[1.79,.55,.155,-.21],[1.87,.52,.15,-.20],[1.90,.33,.12,-.16]]);
      mesh(hipGeo,new T.MeshLambertMaterial({color:spec.pants,side:T.DoubleSide}),0,0,0,root);
      for(const x of [-.329,.329]){
        cyl(.282,.178,1.72,spec.pants,x,1.00,-.074,root);
        ball(.268,'#eadac6',x,.122,.035,root,.86,.435,1.34);
        ball(.268,'#b78e78',x,.036,.067,root,.90,.13,1.36);
      }
    }else for(const x of [-.32,.32]){cyl(.235,.197,.79,spec.pants,x,.56,-.05,root);ball(.26,'#3e2d30',x,.165,.055,root,.83,.49,1.15);}
    const arms=[-1,1].map(side=>({side,upper:segment(.116,spec.top,root),fore:segment(.103,spec.top,root),elbow:elbowJoint(.106,spec.top,root),hand:ball(.113,spec.skin,0,0,0,root,1.06,.69,.94)}));
    let last='';
    return {root, headPivot, pose({x=0,y=0,z=0,scale=1,turn=0,tilt=0,headTurn=0,expression='calm',blink=0,open=1,reach=0,front=0,rise=0,contacts={},armsVisible=true}){
      root.position.set(x,y,z);root.scale.setScalar(scale);root.rotation.y=turn;
      headPivot.rotation.set(front,headTurn,tilt);headPivot.position.y=2.42+lift+rise;
      const data={expression,blink,open,glance:Math.sign(headTurn)*.65,view:turn+headTurn};
      const k=[expression,Math.floor(blink*9),Math.floor(open*9),data.glance,fullBody ? Math.round(data.view*90) : 0].join(',');
      if(k!==last){last=k;face.update(data);}
      root.updateMatrixWorld(true);
      for(const {side,upper,fore,elbow,hand} of arms){
        upper.visible=fore.visible=elbow.visible=hand.visible=armsVisible;
        if(!armsVisible)continue;
        const shoulder=v(side*(fullBody?.515:.565),1.48+lift,.012), pole=v(side*(fullBody?.635:.71),1.04+lift,.11);
        const desired=v(side*((fullBody?.60:.67)-.21*reach),.57+lift+.43*reach,(fullBody?.08:.14)+.85*reach);
        const contact=contacts[side];
        if(contact)desired.lerp(root.worldToLocal(v(...contact.at)),contact.weight ?? 1);
        // The two segments share one elbow and keep their lengths even at a prop target.
        const dir=desired.clone().sub(shoulder);
        const d=Math.min(.988,Math.max(.08,dir.length()));
        if(dir.lengthSq()<1e-8)dir.set(0,-1,0);else dir.normalize();
        const l=.52,m=.47,axis=(l*l-m*m+d*d)/(2*d);
        const perp=pole.sub(shoulder);perp.addScaledVector(dir,-perp.dot(dir));
        if(perp.lengthSq()<1e-8){perp.set(0,0,1).addScaledVector(dir,-dir.z);if(perp.lengthSq()<1e-8)perp.set(1,0,0);}
        const joint=shoulder.clone().addScaledVector(dir,axis).addScaledVector(perp.normalize(),Math.sqrt(Math.max(0,l*l-axis*axis)));
        const wrist=shoulder.clone().addScaledVector(dir,d);
        bone(upper,shoulder,joint);bone(fore,joint,wrist);elbow.position.copy(joint);hand.position.copy(wrist);
      }
    }};
  }

  return actor(id);
}
