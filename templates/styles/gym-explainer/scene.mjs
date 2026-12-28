
const ink='#161718',paper='#e4e5e5',gray='#989a98',rust='#bf572d';
export const outfits={black:'#1b1b1f',blue:'#254e86',orange:'#c56536',red:'#a5363c','dark-green':'#264e43',pink:'#b95579'};
export const exercises={
 'cable-pushdown':['CABLE RATIO','1:1','2:1','1:1 VS 2:1'],
 'bench-split':['BENCH PRESS','MALE','FEMALE','BENCH PRESS'],
 'curl-nordic':['HAMSTRING CURL','SEATED CURL','NORDIC CURL','SEATED VS NORDIC'],
 'pull-up':['PULL-UP RANGE','SHORTER REACH','LONGER REACH','PULL-UP RANGE'],
 'dumbbell-press':['DUMBBELL PRESS','STANDING','SEATED','STANDING VS SEATED'],
};
const mix=(a,b,q)=>a+(b-a)*q, clamp=x=>Math.max(0,Math.min(1,x));
const P=(x,y,z=0)=>[x,y,z], V=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
function tone(hex,d){const k=parseInt(hex.slice(1),16);return 'rgb('+[k>>16,(k>>8)&255,k&255].map(x=>Math.max(0,Math.min(255,x+d))).join(',')+')';}
function panel(g,x,y,w,h,lab,hot=false){g.save();g.fillStyle=hot?rust:ink;g.fillRect(x-w/2,y-h/2,w,h);g.font='800 20px "Arial Narrow", Arial';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(lab,x,y+1,w-17);g.restore()}
function world(g,cx,cy,K,yaw) {
 const sn=Math.sin(yaw),cs=Math.cos(yaw),jobs=[];
 const project=([x,y,z])=>[cx+K*(x*cs-z*sn),cy-K*(y-(z*cs+x*sn)*.16),z*cs+x*sn];
 function oval(a,rx,ry,rz,base,tilt=0,depth=0) {
  const [x,y,z]=project(a),w=K*Math.hypot(rx*cs,rz*sn),h=K*ry;
  jobs.push([z+depth,()=>{g.save();g.translate(x,y);g.rotate(tilt);const grad=g.createRadialGradient(-w*.35,-h*.40,0,w*.17,h*.10,Math.hypot(w,h)*.9);grad.addColorStop(0,tone(base,43));grad.addColorStop(.48,base);grad.addColorStop(.81,tone(base,-26));grad.addColorStop(1,tone(base,-44));g.fillStyle=grad;g.beginPath();g.ellipse(0,0,w,h,0,0,Math.PI*2);g.fill();g.restore()}]);
 }
 function rod(a,b,ra,rb,base,depth=0){
  const [x,y,z]=project(a),[X,Y,Z]=project(b),len=Math.hypot(X-x,Y-y),r=K*ra,R=K*rb;
  jobs.push([(z+Z)/2+depth,()=>{g.save();g.translate(x,y);g.rotate(Math.atan2(Y-y,X-x));const grad=g.createLinearGradient(0,-Math.max(r,R),0,Math.max(r,R));grad.addColorStop(0,tone(base,-34));grad.addColorStop(.31,tone(base,36));grad.addColorStop(.65,base);grad.addColorStop(1,tone(base,-42));g.fillStyle=grad;g.beginPath();g.moveTo(0,-r);g.lineTo(len,-R);g.quadraticCurveTo(len+R,0,len,R);g.lineTo(0,r);g.quadraticCurveTo(-r,0,0,-r);g.fill();g.restore()}]);
 }
 function limb(a,b,r,s,color,depth=0){
  const [x,y,z]=project(a),[X,Y,Z]=project(b),len=Math.hypot(X-x,Y-y);
  r*=K;s*=K;
  jobs.push([(z+Z)/2+depth,()=>{g.save();g.translate(x,y);g.rotate(Math.atan2(Y-y,X-x));
   const m=Math.max(r,s),q=g.createLinearGradient(0,-m,0,m);
   q.addColorStop(0,tone(color,-35));q.addColorStop(.26,tone(color,17));q.addColorStop(.45,tone(color,22));q.addColorStop(.72,color);q.addColorStop(1,tone(color,-33));g.fillStyle=q;g.beginPath();
   g.moveTo(-r*.34,-r*.76);g.bezierCurveTo(len*.19,-r*1.04,len*.31,-r*1.13,len*.52,-r*.84);
   g.quadraticCurveTo(len*.81,-s*.91,len+s*.30,-s*.73);g.quadraticCurveTo(len+s*.70,0,len+s*.27,s*.80);
   g.bezierCurveTo(len*.78,s*.90,len*.43,r*.85,len*.29,r*.84);g.quadraticCurveTo(-r*.37,r*.77,-r*.34,-r*.76);g.fill();g.restore();
  }]);
 }
 function line(a,b,color=ink,width=1,depth=.2){const A=project(a),B=project(b);jobs.push([(A[2]+B[2])/2+depth,()=>{g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()}]);}
 function body(S,H,width,skin,cloth,female){
  const A=project(S),B=project(H),D=Math.hypot(B[0]-A[0],B[1]-A[1]),W=K*Math.hypot(width*cs,width*.69*sn),L=Math.max(D,W*1.45),a=Math.atan2(B[1]-A[1],B[0]-A[0])-Math.PI/2;
  jobs.push([(A[2]+B[2])/2+.045,()=>{
   g.save();g.translate(A[0],A[1]);g.rotate(a);g.scale(W,L);
   const bg=g.createLinearGradient(-1,0,1,.15);bg.addColorStop(0,tone(skin,-34));bg.addColorStop(.22,tone(skin,1));bg.addColorStop(.47,tone(skin,25));bg.addColorStop(.74,skin);bg.addColorStop(1,tone(skin,-34));
   g.beginPath();g.moveTo(-.18,-.092);g.bezierCurveTo(-.53,-.06,-.73,-.035,-.91,.04);g.bezierCurveTo(-1.06,.105,-.91,.277,-.83,.37);g.bezierCurveTo(-.72,.54,-.61,.72,-.69,.85);g.quadraticCurveTo(-.82,.96,-.68,1.08);g.quadraticCurveTo(0,1.19,.68,1.08);g.quadraticCurveTo(.82,.96,.69,.85);g.bezierCurveTo(.61,.72,.72,.54,.83,.37);g.bezierCurveTo(.91,.277,1.06,.105,.91,.04);g.bezierCurveTo(.73,-.035,.53,-.06,.18,-.092);g.quadraticCurveTo(0,-.015,-.18,-.092);g.closePath();g.fillStyle=bg;g.fill();g.clip();
   function relief(x,y,rw,rh,opacity){
    g.save();g.translate(x,y);g.scale(rw,rh);const q=g.createRadialGradient(-.27,-.33,.08,.05,.09,1);
    q.addColorStop(0,'rgba(249,247,239,'+opacity+')');q.addColorStop(.59,'rgba(211,212,205,'+opacity*.60+')');q.addColorStop(.88,'rgba(64,66,62,'+opacity*.40+')');q.addColorStop(1,'rgba(65,66,64,0)');
    g.fillStyle=q;g.beginPath();g.ellipse(0,0,1,1,0,0,Math.PI*2);g.fill();g.restore();
   }
   for(const u of [-1,1]){
    relief(u*.43,.211,.52,.168,.33);
    g.save();g.translate(u*.226,.45);g.fillStyle='rgba(245,244,233,.085)';g.beginPath();g.moveTo(-.185,-.062);g.quadraticCurveTo(-.21,.02,-.174,.341);g.quadraticCurveTo(-.012,.405,.15,.366);g.quadraticCurveTo(.192,.17,.174,-.048);g.quadraticCurveTo(0,-.092,-.185,-.062);g.fill();g.strokeStyle='rgba(69,72,64,.20)';g.lineWidth=.014;for(let n=1;n<3;n++){g.beginPath();g.moveTo(-.171,n*.114);g.quadraticCurveTo(.015,n*.114+.021,.174,n*.114-.002);g.stroke();}g.restore();for(let j=0;j<3;j++)relief(u*(.67-j*.046),.373+j*.112,.146,.084,.17-j*.026);
   }
   const clothGrad=g.createLinearGradient(-.9,0,.9,0);
   clothGrad.addColorStop(0,tone(cloth,-14));clothGrad.addColorStop(.34,tone(cloth,23));clothGrad.addColorStop(.70,cloth);clothGrad.addColorStop(1,tone(cloth,-13));
   g.fillStyle=clothGrad;
   if(female){
    g.beginPath();g.moveTo(-.83,.052);g.lineTo(-.55,-.033);g.lineTo(-.39,.158);g.quadraticCurveTo(0,.231,.39,.158);g.lineTo(.55,-.033);g.lineTo(.83,.052);g.lineTo(.81,.364);g.quadraticCurveTo(0,.437,-.81,.364);g.closePath();g.fill();
    g.fillStyle=tone(cloth,-9);g.beginPath();g.moveTo(-.82,.34);g.quadraticCurveTo(0,.423,.82,.34);g.lineTo(.81,.383);g.quadraticCurveTo(0,.447,-.81,.383);g.closePath();g.fill();
   }
   g.fillStyle=clothGrad;g.beginPath();g.moveTo(-1,.898);g.quadraticCurveTo(0,.948,1,.898);g.lineTo(1,1.24);g.lineTo(-1,1.24);g.closePath();g.fill();
   g.strokeStyle=tone(cloth,24);g.lineWidth=.018;g.beginPath();g.moveTo(-.73,.928);g.quadraticCurveTo(0,.969,.73,.928);g.stroke();g.restore();
  }]);
 } function head(p,skin,female,tilt){
  const [x,y,z]=project(p),d=K,w=d*(female?.067:.075),h=d*.108;
  jobs.push([z+.07,()=>{g.save();g.translate(x,y);g.rotate(tilt);
   g.scale(w,h);
   g.beginPath();g.moveTo(-.85,-.48);g.bezierCurveTo(-.76,-.82,-.47,-1.05,.12,-1.02);g.bezierCurveTo(.63,-.98,.86,-.67,.86,-.22);g.quadraticCurveTo(.88,-.08,.99,.08);g.quadraticCurveTo(1.01,.14,.77,.22);g.quadraticCurveTo(.76,.48,.62,.61);g.quadraticCurveTo(.48,.88,.11,.91);g.quadraticCurveTo(-.45,.82,-.68,.52);g.quadraticCurveTo(-.95,.14,-.85,-.48);
   const v=g.createLinearGradient(-1,-.8,1,1);v.addColorStop(0,tone(skin,35));v.addColorStop(.56,skin);v.addColorStop(1,tone(skin,-39));g.fillStyle=v;g.fill();
   if(female){g.save();g.clip();g.fillStyle='#6c6e69';g.beginPath();g.moveTo(-1,-1.12);g.lineTo(1,-1.12);g.lineTo(.84,-.57);g.quadraticCurveTo(.05,-.48,-.45,.02);g.lineTo(-1,.22);g.closePath();g.fill();g.restore()}
   g.restore();
  }]);
 }
 function foot(p,skin){
  const A=project(P(p[0],p[1]-.055,p[2]-.057)),B=project(P(p[0],p[1]-.055,p[2]+.139)),d=K;
  jobs.push([(A[2]+B[2])/2+.035,()=>{g.save();g.translate(A[0],A[1]); const span=(B[0]-A[0])||8;
   g.beginPath();g.moveTo(-d*.017,0);g.quadraticCurveTo(-d*.024,-d*.035,0,-d*.064);
   g.quadraticCurveTo(span*.45,-d*.048,span*.72,-d*.026);g.quadraticCurveTo(span*1.1,-d*.027,span*1.12,-d*.005);g.quadraticCurveTo(span,0,-d*.017,0);
   const v=g.createLinearGradient(0,-d*.064,0,0);v.addColorStop(0,tone(skin,18));v.addColorStop(1,tone(skin,-26));g.fillStyle=v;g.fill();g.restore();
  }]);
 } return {project,oval,rod,limb,line,body,head,foot,paint(){jobs.sort((a,b)=>a[0]-b[0]).forEach(j=>j[1]());}};
}
function solveElbow(s,h,guide,upper=.242,lower=.224){
 const raw=h.map((v,i)=>v-s[i]), n=Math.hypot(...raw)||1, axis=raw.map(v=>v/n), d=Math.min(n,upper+lower-.002);
 const projection=guide.reduce((total,v,i)=>total+(v-s[i])*axis[i],0), tan=guide.map((v,i)=>v-s[i]-projection*axis[i]);
 const tn=Math.hypot(...tan)||1, x=(upper*upper-lower*lower+d*d)/(2*d), r=Math.sqrt(Math.max(0,upper*upper-x*x));
 return s.map((v,i)=>v+x*axis[i]+r*tan[i]/tn);
}function mannequin(w,A,female,cloth,scale=1,tilt=0){
 const {oval:o,limb,rod,body,head,foot}=w,s=scale,skin='#a6a6a3',S=A.shoulder,H=A.hip,N=A.head;
 const width=(female?.171:.211)*s; body(S,H,width,skin,cloth,female);
 const n=V(S,N,.90);
 rod(V(S,n,.07),V(S,n,.76),.056*s,.054*s,skin,-.014);
 head(n,skin,female,tilt);
 for(const i of [0,1]){
  const side=i?1:-1,outer=A.sh?.[i]??P(S[0]+side*width,S[1],S[2]),sh=V(outer,P(S[0],S[1]-.076*s,S[2]),.23),hp=A.hp[i],el=solveElbow(sh,hp,A.el[i],.242*s,.224*s),th=A.th?.[i]??P(H[0]+side*.085*s,H[1]-.03*s,H[2]),k=A.k[i],f=A.f[i];

  limb(V(sh,P(S[0],S[1]-.071*s,S[2]),.40),V(sh,el,.40),.071*s,.061*s,skin,.022);
  limb(sh,el,(female?.062:.074)*s,.046*s,skin,.020);
  o(el,.045*s,.044*s,.044*s,skin,0,.016);
  limb(el,hp,.049*s,.027*s,skin,.028);
  o(hp,.037*s,.049*s,.030*s,skin,0,.047);
  const cuff=V(th,k,.51);
  limb(th,cuff,.092*s,.073*s,cloth,.029);
  limb(cuff,k,.078*s,.049*s,skin,.030);

  o(k,.049*s,.049*s,.045*s,skin,0,.017);
  limb(k,f,.054*s,.031*s,skin,.021);
  foot(f,skin);
 }
}
function makePose(ex,i,q){
 const pair=(fn)=>[-1,1].map(s=>fn(s));
 const standing=()=>({hip:P(0,.89),shoulder:P(0,1.37),head:P(0,1.61),k:pair(s=>P(s*.1,.48,.02)),f:pair(s=>P(s*.11,.064)),el:[],hp:[]});
 let a=standing();
 if(ex==='bench-split'){
  a={hip:P(0,.44,-.27),shoulder:P(0,.54,.25),head:P(0,.53,.46),sh:pair(s=>P(s*.19,.54,.24)),th:pair(s=>P(s*.09,.44,-.27)),
  k:pair(s=>P(s*.16,.47,-.49)),f:pair(s=>P(s*.17,.065,-.60)),el:pair(s=>P(s*mix(.29,.16,q),mix(.54,.88,q),.22)),hp:pair(s=>P(s*.245,mix(.72,.995,q),.23))};
 }else if(ex==='curl-nordic'){
  if(i===0){a.hip=P(0,.70,.01);a.shoulder=P(0,1.14,-.08);a.head=P(0,1.38,-.11);a.k=pair(s=>P(s*.106,.66,.36));a.f=pair(s=>P(s*.106,mix(.55,.18,q),mix(.78,.36,q)));}
  else {a.hip=P(0,mix(.74,.46,q),mix(.12,.44,q));a.shoulder=P(0,mix(1.18,.55,q),mix(.22,.85,q));a.head=P(0,mix(1.42,.62,q),mix(.24,1.04,q));a.k=pair(s=>P(s*.10,.16,.31));a.f=pair(s=>P(s*.10,.064,-.11));}
  a.el=pair(s=>P(s*.20,a.shoulder[1]-.22,a.shoulder[2]+.06));a.hp=pair(s=>P(s*.10,a.shoulder[1]-.13,a.shoulder[2]+.22));
 }else if(ex==='pull-up'){
  const d=i===0?.08:0, offset=.36+q*.18;
  a.hip=P(0,.90+offset-d);a.shoulder=P(0,1.34+offset-d);a.head=P(0,1.56+offset-d);
  a.k=pair(s=>P(s*.096,.44+offset-d,-.05));a.f=pair(s=>P(s*.095,.09+offset-d,-.09));
  a.el=pair(s=>P(s*mix(.24,.31,q),mix(1.85,1.67,q),-.02));a.hp=pair(s=>P(s*.27,2.16,.02));
 }else if(ex==='dumbbell-press'){
  if(i===1){a.hip=P(0,.53);a.shoulder=P(0,.98);a.head=P(0,1.20);a.k=pair(s=>P(s*.132,.49,.34));a.f=pair(s=>P(s*.137,.066,.43));}
  const y=a.shoulder[1];
  a.el=pair(s=>P(s*mix(.35,.18,q),y+mix(-.09,.34,q),.02));a.hp=pair(s=>P(s*mix(.37,.17,q),y+mix(.16,.44,q),.06));
 }else{
  a.el=pair(s=>P(s*.153,1.04,.12));a.hp=pair(s=>P(s*.112,mix(1.21,.79,q),mix(.36,.19,q)));
 }
 return a;
}
function equipment(w,ex,i,a,q){
 const {rod:r,oval:o,line:l}=w,frame='#a3a4a0',steel='#56595a';
 if(ex==='bench-split'){
  r(P(0,.37,-.51),P(0,.37,.53),.052,.048,ink,-.10);
  for(const x of [-.53,.53]){
   r(P(x,.06,-.39),P(x,.06,.52),.028,.028,frame,-.10);r(P(x,.08,.29),P(x,1.06,.29),.032,.032,frame);
   for(let j=0;j<9;j++)o(P(x,.59+j*.04,.32),.005,.008,.003,steel);
  }
  const y=a.hp[0][1], z=a.hp[0][2];
  r(P(-.67,y,z),P(.67,y,z),.016,.016,ink,.075);
  for(const x of [-.51,-.56,.51,.56]){o(P(x,y,z),.025,.139,.139,ink,0,.08);o(P(x,y,z),.028,.035,.035,steel,0,.085);}
 }else if(ex==='cable-pushdown'){
  const x=-.60, z=.26;
  for(const v of [-.14,.14])r(P(x+v,.065,z),P(x+v,1.98,z),.018,.018,frame);
  r(P(x-.25,.06,z),P(x+.19,.06,z),.022,.022,frame);r(P(x,1.99,z),P(.01,1.99,z),.024,.024,frame);
  for(let j=0;j<8;j++){const y=.14+j*.046+(j>2?q*(i===0?.22:.11):0);r(P(x-.106,y,z),P(x+.106,y,z),.019,.019,ink);}
  const grip=V(a.hp[0],a.hp[1],.5);r(a.hp[0],a.hp[1],.014,.014,ink,.1);
  l(P(.01,1.97,z),grip,ink,2,.19);l(P(x,1.97,z),P(x,.47+q*(i===0?.22:.11),z),ink,2,.10);
  if(i===1){o(P(x,.57+q*.11,z),.048,.048,.020,ink,0,.05);l(P(x+.07,1.94,z),P(x+.07,.58+q*.11,z),ink,1.5,.10)}
 }else if(ex==='pull-up'){
  for(const x of [-.62,.62]){r(P(x,.04,.016),P(x,2.17,.016),.027,.027,frame);r(P(x,.045,-.32),P(x,.045,.31),.027,.027,frame);}
  r(P(-.62,2.16,.02),P(.62,2.16,.02),.019,.019,ink,.10);
 }else if(ex==='dumbbell-press'){
  if(i===1){r(P(0,.42,-.25),P(0,.43,.23),.055,.056,ink,-.12);r(P(0,.45,-.24),P(0,.94,-.27),.062,.062,ink,-.12);r(P(0,.095,-.17),P(0,.42,-.17),.031,.031,frame,-.10);}
  for(const h of a.hp){r(P(h[0]-.13,h[1],h[2]),P(h[0]+.13,h[1],h[2]),.016,.016,ink,.085);for(const x of [-.12,.12])o(P(h[0]+x,h[1],h[2]),.031,.067,.064,ink,0,.09);}
 }else{
  const y=i===0?.57:.09;
  r(P(0,y,-.23),P(0,y,.31),.057,.057,ink,-.13);
  r(P(0,.08,-.14),P(0,y,-.14),.032,.032,frame,-.15);
  if(i===0){r(P(0,.64,-.18),P(0,1.02,-.29),.066,.066,frame,-.15);for(const f of a.f)o(P(f[0],f[1]+.075,f[2]+.035),.075,.044,.044,ink,0,.044);}
  else r(P(-.26,.105,-.11),P(.26,.105,-.11),.039,.039,ink,.07);
 }
}
export function makeGymExplainer({exercise='bench-split',gender='male',outfit='black',duration=27,background='milky'}={}){
 const spec=exercises[exercise]??exercises['bench-split'], scenes=[{name:'Compare',t0:0,t1:duration*.35},{name:'First movement',t0:duration*.35,t1:duration*.56},{name:'Second movement',t0:duration*.56,t1:duration*.79},{name:'Result',t0:duration*.79,t1:duration}];
 const ready=Promise.resolve();
 function draw(g,w,h,t){
  const q=.5-.5*Math.cos(t*Math.PI*2/3.85), compare=t<duration*.35||t>=duration*.79, focus=t<duration*.56?0:1;
  g.save();g.fillStyle=background==='cream'?'#eee1c6':paper;g.fillRect(0,0,w,h);const scale=Math.min(w/720,h/1280);g.translate((w-720*scale)/2,(h-1280*scale)/2);g.scale(scale,scale);
  function shot(i,base,factor){
   const yaw=(exercise==='bench-split'?-1.08:exercise==='curl-nordic'?-1.08:-.36)+(compare?0:Math.sin(t*.43)*.045),K=(exercise==='bench-split'?211:141)*factor,W=world(g,355,base,K,yaw);
   const p=makePose(exercise,i,q);
   const female=exercise==='bench-split'?i===1:gender==='female';
   const color=outfits[outfit]??outfits.black;
   g.beginPath();g.ellipse(355,base+4,92*factor,11*factor,0,0,7);
   const sh=g.createRadialGradient(355,base+4,1,355,base+4,92*factor);sh.addColorStop(0,'#47463f34');sh.addColorStop(1,'#47463f00');g.fillStyle=sh;g.fill();
   equipment(W,exercise,i,p,q);mannequin(W,p,female,color,1,exercise==='bench-split'?-1.22:0);W.paint();
   if(compare)panel(g,563,base-(exercise==='bench-split'?139:184)*factor,165,34,spec[i+1]);
  }
  if(compare){g.strokeStyle='#b7b7af';g.lineWidth=2;g.beginPath();g.moveTo(42,613);g.lineTo(678,613);g.stroke();shot(0,555,1.17);shot(1,1002,1.17);}
  else {panel(g,360,166,216,40,spec[focus+1],true);shot(focus,exercise==='curl-nordic'?917:1010,exercise==='bench-split'?1.86:exercise==='curl-nordic'?2.62:2.45); const up=focus===0?-.6:0;g.strokeStyle=rust;g.fillStyle=rust;g.lineWidth=8;let y=725+q*52+up;g.beginPath();g.moveTo(590,y+50);g.lineTo(590,y);g.lineTo(578,y+12);g.moveTo(590,y);g.lineTo(602,y+12);g.stroke();}
  g.fillStyle='#b7b7ad';g.fillRect(273,1243,174,1);g.restore();
 }
 return {ready,draw,scenes};
}
export const gymStudies=Object.fromEntries(Object.keys(exercises).map(exercise=>[exercise,{exercise,duration:27,durationInFrames:810,fps:30}]));
export function createGymStudioScene(canvas,settings){ const scene=makeGymExplainer(settings);return {ready:scene.ready,drawFrame(frame){scene.draw(canvas.getContext('2d'),canvas.width,canvas.height,frame/30)}};}

export function gymSilence(study){
 const seconds=gymStudies[study]?.duration??27,rate=8000,n=Math.ceil(seconds*rate)*2,b=new Uint8Array(44+n),d=new DataView(b.buffer);
 for(const [i,s] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])for(let j=0;j<s.length;j++)b[i+j]=s.charCodeAt(j);
 d.setUint32(4,n+36,true);d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,rate,true);d.setUint32(28,rate*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);d.setUint32(40,n,true);return b;
}