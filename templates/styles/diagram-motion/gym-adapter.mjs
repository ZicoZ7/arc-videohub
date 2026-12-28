import {resolveDiagramCharacter,diagramCast,diagramHairPaths,roundedHead,drawDiagramHead} from './characters.mjs';
import {diagramLoft} from './volume-head.mjs';
import {diagramProfileFace,diagramProfileHair,drawDiagramHeadAtAngle} from './turntable.mjs';

// Gym supplies the joint chain and footwear. The silhouette, head, and wardrobe
// are modeled from the approved flat cast, not from the Gym athlete's look.
export function createDiagramGymActor(T,{makeAthlete,setAthletePose,bindBones},id){
 const a=resolveDiagramCharacter(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),root=new T.Group();
 const actor=makeAthlete({gender:'male',outfit:'black',hands:'open'}),body=actor.mesh,head=actor.bones[1];
 root.add(body);body.scale.setScalar(2.03);body.material=new T.MeshBasicMaterial({visible:false});
 for(const o of body.children)if(o.isMesh)o.visible=false;
 head.clear();
 const mat=(color)=>new T.MeshLambertMaterial({color,side:T.DoubleSide});
 const top=mat(new T.Color(a.top).multiplyScalar(1.14)), trim=mat(a.shadow), pant=mat(a.pants), skin=mat(a.skin);
 for(const k of ['shoe-1','shoe1']){
   const shoe=actor.bones[bindBones.findIndex(b=>b.id===k)];
   for(const o of shoe.children)if(o.isMesh)o.material=mat('#f1dfc7');
 }
 function loft(rows,m,parent){const o=new T.Mesh(diagramLoft(T,rows,72),m);parent.add(o);return o;}
 function egg(m,sz,parent){const o=new T.Mesh(new T.SphereGeometry(1,24,18),m);o.scale.set(...sz);parent.add(o);return o;}
 function line(points,r,m,parent){
   const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),25,r,8,false),m);parent.add(o);return o;
 }
 const trunk=actor.bones[0];
 loft([[-.003,.231,.155,-.158],[.020,.240,.166,-.170],[.13,.232,.167,-.159],[.23,.231,.168,-.151],
   [.35,.238,.178,-.148],[.46,.243,.170,-.143],[.52,.229,.144,-.135],[.565,.188,.132,-.118],[.595,.117,.091,-.085],[.60,.102,.082,-.076]],top,trunk);
 loft([[-.006,.230,.154,-.158],[.010,.241,.168,-.170],[.035,.240,.166,-.169]],trim,trunk);
 const hood=egg(trim,[.127,.050,.035],trunk);hood.position.set(0,.549,-.116);hood.rotation.x=.18;
 if(a.garment!=='hoodie')hood.visible=false;
 const collar=line([[-.089,.596,.047],[-.053,.575,.092],[0,.566,.107],[.053,.575,.092],[.089,.596,.047]],.008,trim,trunk);
 if(a.garment==='hoodie')for(const s of [-1,1]) line([[s*.050,.574,.103],[s*.056,.536,.158],[s*.056,.489,.175]],.0036,mat(a.collar),trunk);
 const pocketGeo=new T.PlaneGeometry(.17,.055,9,4);
 const po=pocketGeo.attributes.position;
 for(let i=0;i<po.count;i++){
   const y=po.getY(i),x=po.getX(i)*(1-.20*(y/.055+.5));
   po.setXYZ(i,x,y,.169-1.10*x*x);
 }
 pocketGeo.computeVertexNormals();
 const pocket=new T.Mesh(pocketGeo,trim);pocket.position.y=.142;pocket.visible=a.garment==='hoodie';trunk.add(pocket);
 const neck=loft([[.490,.070,.066,-.062],[.559,.069,.066,-.061],[.619,.059,.057,-.057],[.686,.071,.053,-.065]],skin,trunk);
 const waist=egg(pant,[.191,.071,.127],trunk);waist.position.y=.020;
 const proxy=[];
 function tapered(r0,r1,m){const o=new T.Mesh(new T.CylinderGeometry(r0,r1,1,32),m);body.add(o);return o;}
 for(const s of [-1,1]){
  proxy.push({s,upper:tapered(.052,.069,top),lower:tapered(.034,.053,top),elbow:egg(top,[.054,.050,.054],body),
    shoulder:egg(top,[.070,.069,.068],body),wrist:egg(trim,[.038,.025,.037],body),
    hand:egg(skin,[.029,.046,.024],body),thumb:egg(skin,[.011,.019,.011],body),
    femur:tapered(.066,.085,pant),shin:tapered(.053,.066,pant),knee:egg(pant,[.067,.065,.066],body)});
 }
 const H=new T.Group();H.position.set(0,-.013,.010);H.scale.set(1.13,1.03,.983);head.add(H);
 // Calibrate the volume to the actual 2D profile: sample its cheek, nose,
 // rounded crown and nape contours as the front-to-back limits of each ring.
 const profile=document.createElement('canvas');profile.width=profile.height=512;
 const pc=profile.getContext('2d',{willReadFrequently:true}),facePath=new Path2D(diagramProfileFace),hairPath=new Path2D(diagramProfileHair);
 pc.translate(256,256);pc.scale(2.4,2.4);
 pc.fill(facePath);pc.fill(hairPath);
 const alpha=pc.getImageData(0,0,512,512).data;
 const sections=[];
 for(let y=0;y<512;y++){
  let l=512,r=-1;
  for(let x=0;x<512;x++)if(alpha[(y*512+x)*4+3]>127){l=Math.min(l,x);r=x;}
  if(r>=l)sections.push({y:(y+.5-256)/2.4,l:(l+.5-256)/2.4,r:(r+.5-256)/2.4});
 }
 const toZ=x=>x*.00395-.010, toY=y=>.260-y*.00358;
 // The same art defines the frontal breadth as well as the profile depth.
 const frontShape=document.createElement('canvas');frontShape.width=frontShape.height=512;
 const fc=frontShape.getContext('2d',{willReadFrequently:true});fc.translate(256,256);fc.scale(2.4,2.4);
 fc.fill(new Path2D(roundedHead));fc.fill(new Path2D(diagramHairPaths[a.cut==='bun'?'side':a.cut]));
 const frontalAlpha=fc.getImageData(0,0,512,512).data;
 const spanAt=y=>{
  const row=Math.max(0,Math.min(511,Math.round(256+y*2.4)));
  let left=512,right=-1;
  for(let x=0;x<512;x++)if(frontalAlpha[(row*512+x)*4+3]>127){left=Math.min(left,x);right=x;}
  return right>=left ? (right-left+1)*.00330/4.8 : .001;
 };
  const rows=[];
 for(let j=0;j<=82;j++){
  const frac=j/82, ix=(1-frac)*(sections.length-1), lo=Math.floor(ix), hi=Math.min(sections.length-1,lo+1), h=ix-lo;
  const a=sections[lo],b=sections[hi],mix=T.MathUtils.lerp;
  let left=toZ(mix(a.l,b.l,h)),right=toZ(mix(a.r,b.r,h));
  if(j===0||j===82){const middle=(left+right)/2;left=middle-.001;right=middle+.001;}
  const y=mix(a.y,b.y,h);
  const top=T.MathUtils.smoothstep(1-frac,0,.075), bottom=T.MathUtils.smoothstep(frac,0,.056);
  const traced=(spanAt(y-.8)+2*spanAt(y)+spanAt(y+.8))*.25;
  const sphere=.271*Math.pow(Math.max(0,Math.sin(Math.PI*frac)),.49);
  const rx=Math.max(.002,Math.min(traced,sphere)*Math.sqrt(top*bottom));
  rows.push([toY(y),rx,right,left]);
 }
 pc.setTransform(1,0,0,1,0,0); pc.clearRect(0,0,512,512);
 pc.translate(256,256);pc.scale(2.4,2.4);drawDiagramHeadAtAngle(pc,id,Math.PI/2,'calm',0);
 const profileMap=new T.CanvasTexture(profile);
  const rgb=h=>new T.Vector3(parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255);
 // World-independent, sewn scalp edge. Vary the forehead cut across the part;
 // carry the same cap around both temples with a rounded nape.
 const marks=document.createElement('canvas');marks.width=marks.height=512;const mc=marks.getContext('2d');
 const markMap=new T.CanvasTexture(marks);
 const hCanvas=document.createElement('canvas');hCanvas.width=hCanvas.height=512;const hc=hCanvas.getContext('2d');
 hc.translate(256,256);hc.scale(2,2);hc.fillStyle=a.hair;hc.fill(new Path2D(diagramHairPaths[a.cut]));
 const hairMap=new T.CanvasTexture(hCanvas);
 const cap=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{skin:{value:rgb(a.skin)},hair:{value:rgb(a.hair)},marks:{value:markMap},hairMap:{value:hairMap},profileMap:{value:profileMap},sideView:{value:0}},
   vertexShader:'varying vec3 p;varying vec3 n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 p;varying vec3 n;uniform vec3 skin;uniform vec3 hair;uniform sampler2D marks;uniform sampler2D hairMap;uniform sampler2D profileMap;uniform float sideView;
     void main(){
       float f=smoothstep(.015,.178,p.z);
       float r=1.-smoothstep(-.183,-.039,p.z);
       float swept=.376+p.x*.21+.015*sin(13.*p.x-.50);
       float temples=.192+.108*smoothstep(-.058,.108,p.z)+.035*(1.-smoothstep(.135,.218,abs(p.x)));
       float rim=mix(mix(temples,.087,r),swept,f);
       vec2 uv=vec2(.5+p.x/.8448,.5+(p.y-.260)/.91648);
       float cap=smoothstep(rim-.003,rim+.003,p.y);
       float edge=smoothstep(.036,.162,p.z)*(1.-smoothstep(.235,.269,abs(p.x)));
       float exact=texture2D(hairMap,uv).a;
       cap=mix(cap,exact,smoothstep(.16,.74,edge)*(1.-smoothstep(.495,.535,p.y)));
       vec3 norm=normalize(n);
       float shade=.93+.057*max(0.,norm.y)+.028*max(0.,dot(norm,normalize(vec3(-.65,.21,1.))));
       vec2 profileUV=vec2(.5+(p.z+.010)/.8426667,.5+(p.y-.260)/.7637333);
       float side=smoothstep(.72,.98,abs(normalize(n).x))*(1.-smoothstep(.100,.185,p.z));
       vec4 profileArt=texture2D(profileMap,profileUV);
       vec4 ink=texture2D(marks,uv);
       vec3 color=mix(skin,hair,cap);
       color=mix(color,ink.rgb,ink.a*smoothstep(.075,.155,p.z));
       float match=sideView*profileArt.a;
       gl_FragColor=vec4(mix(color*shade,profileArt.rgb,match),1.);
     }`});
 const face=loft(rows,cap,H);
 let bun;
 if(a.cut==='bun'){
  bun=egg(mat(a.hair),[.091,.097,.095],H);bun.position.set(-.104,.552,-.133);
 }
 const ears=[];
 for(const s of [-1,1]){
   const ear=egg(skin,[.020,.034,.023],H);ear.position.set(s*.252,.205,-.010);ears.push(ear);
   if(a.cut==='bun'){const gold=egg(mat('#edb842'),[.010,.011,.010],H);gold.position.set(s*.250,.171,.012);ears.push(gold);}
 }
 const dropShape=new T.Shape();
 dropShape.moveTo(0,.032);dropShape.bezierCurveTo(-.006,.010,-.025,-.004,-.017,-.020);dropShape.bezierCurveTo(-.012,-.033,.018,-.031,.019,-.013);dropShape.bezierCurveTo(.019,.001,.007,.019,0,.032);
 const sweat=new T.Mesh(new T.ShapeGeometry(dropShape,16),new T.MeshBasicMaterial({color:'#58add0',side:T.DoubleSide,transparent:true}));H.add(sweat);
 const glint=egg(new T.MeshBasicMaterial({color:'#afe5ed'}),[.003,.011,.002],sweat);glint.position.set(-.007,-.005,.002);glint.rotation.z=-.35;
 let faceKey='';
  const iOf=k=>bindBones.findIndex(b=>b.id===k), up=V(0,1,0);
 const len=k=>bindBones[iOf(k)].r;
 const next=(from,to,r)=>from.clone().add(to.clone().sub(from).normalize().multiplyScalar(r));
 function span(o,from,to){const d=to.clone().sub(from);o.position.copy(from).addScaledVector(d,.5);o.scale.y=d.length()+.012;o.quaternion.setFromUnitVectors(up,d.normalize());}
 return {root,pose({turn=0,expression='calm',blink=0,glance=0,tilt=0,beat=1,open=1}={}){
  root.rotation.y=turn;const joints={trunk:[V(0,.87,0),V(0,1.53,0)],head:[V(0,1.49,0),V(0,1.79,0)]};
  for(const p of proxy){
   const s=p.s,sh=V(s*.211,1.375,.002), e=next(sh,V(s*.273,1.09,.011),len('upper'+s)*.90),w=next(e,V(s*.280,.86,.045),len('lower'+s)*.92);
   const hip=V(s*.103,.86,0),knee=V(s*.124,.468,.009),ankle=V(s*.138,.104,.003);
   joints['upper'+s]=[sh,e];joints['lower'+s]=[e,w];joints['hand'+s]=[w,next(w,V(s*.249,.84,.065),len('hand'+s))];
   joints['thigh'+s]=[hip,knee];joints['shin'+s]=[knee,ankle];joints['shoe'+s]=[ankle,V(s*.143,.068,.145)];
   p.shoulder.position.copy(sh);p.elbow.position.copy(e);p.wrist.position.copy(w);
   span(p.upper,sh,e);span(p.lower,e,w);p.hand.position.copy(w).add(V(0,-.038,.006));
   p.thumb.position.copy(p.hand.position).add(V(-s*.020,.007,.011));p.thumb.rotation.z=s*.16;
   span(p.femur,hip,knee);span(p.shin,knee,ankle);p.knee.position.copy(knee);
  }
  setAthletePose(actor,joints);
  H.rotation.z=tilt;
  const profileMix=T.MathUtils.smoothstep(Math.abs(Math.sin(turn)),.77,.998);
  cap.uniforms.sideView.value=profileMix;
  for(const ear of ears)ear.visible=profileMix<.78;
  if(bun){bun.position.set(-.104,T.MathUtils.lerp(.552,.511,profileMix),T.MathUtils.lerp(-.133,-.176,profileMix));bun.scale.set(.091,T.MathUtils.lerp(.097,.108,profileMix),T.MathUtils.lerp(.095,.132,profileMix));}
  const key=[expression,blink.toFixed(2),glance.toFixed(2),open.toFixed(2)].join(':');
  if(key!==faceKey){faceKey=key;mc.setTransform(1,0,0,1,0,0);mc.clearRect(0,0,512,512);mc.translate(256,256);mc.scale(2,2);drawDiagramHead(mc,id,{expression,blink,open,glance,faceOnly:true,showSweat:false});markMap.needsUpdate=true;}
  sweat.visible=expression==='unsure'&&beat>0;
  sweat.position.set(.268,.401-.037*beat,.164);sweat.rotation.y=.23;sweat.rotation.z=.18;
  sweat.material.opacity=Math.min(1,beat*1.9);sweat.scale.setScalar(.74+.26*Math.min(1,beat*2));
 }};
}
