import {resolveDiagramCharacter,diagramCast, drawDiagramHead, diagramTorsoPath, diagramNeckPath} from './characters.mjs';

export const diagramProfileFace="M -52 3 Q -67 -34 -40 -64 Q -22 -88 21 -83 Q 50 -79 53 -42 Q 53 -23 54 -12 L 66 4 Q 70 11 59 17 L 57 37 Q 50 64 20 70 Q -2 74 -22 56 Q -39 45 -47 31 Z";
export const diagramProfileHair="M -55 18 Q -73 -10 -62 -37 Q -52 -68 -30 -82 Q -3 -99 30 -87 Q 52 -78 55 -53 Q 49 -45 40 -45 Q 22 -30 1 -27 L -15 -19 Q -26 -9 -27 13 Q -37 23 -47 30 Z";

export const diagramTurnAngles=[0,Math.PI/4,Math.PI/2,3*Math.PI/4,Math.PI,5*Math.PI/4,3*Math.PI/2,7*Math.PI/4];
const fill=(c,p,color)=>{c.fillStyle=color;c.fill(new Path2D(p));};
const stroke=(c,p,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(p));};
const ellipse=(c,x,y,rx,ry,color)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();};
export const drawDiagramHeadAtAngle=(c,id,angle,expression,blink)=>{
  const a=resolveDiagramCharacter(id), sn=Math.sin(angle), co=Math.cos(angle), dir=sn<0?-1:1, side=Math.abs(sn);
  if(co>.965){drawDiagramHead(c,id,{expression,blink});return;}
  c.save();c.scale(dir,1);
  if(co<-.32){
    if(a.cut==='bun')ellipse(c,co<-.9?31:23,-77,33,32,a.hair);
    const k=co<-.9?1:.89;
    c.scale(k,1);
    ellipse(c,-75,12,12,17,a.skin);ellipse(c,75,12,12,17,a.skin);
    fill(c,'M -77 0 Q -83 -48 -61 -69 Q -42 -95 -5 -96 Q 54 -102 75 -59 Q 86 -27 75 17 Q 72 49 48 64 Q 25 75 4 69 Q -30 75 -53 58 Q -74 34 -77 0 Z',a.hair);
    fill(c,'M -76 -8 Q -63 39 -28 51 Q 21 66 64 47 Q 46 71 5 69 Q -25 75 -54 57 Q -73 33 -76 -8 Z','#31242b');
    c.restore();return;
  }
  if(side>.94){
    if(a.cut==='bun')ellipse(c,-42,-70,34,31,a.hair);
    fill(c,diagramProfileFace,a.skin);
    fill(c,diagramProfileHair,a.hair);
    ellipse(c,-22,15,10,13,a.skin);ellipse(c,-22,16,3.5,5,a.shade);
    if(a.cut==='bun')ellipse(c,-22,30,4,5,'#edb842');
    if(blink>.68)stroke(c,'M 40 1 Q 45 4 51 1',a.hair,3.5);else ellipse(c,43,0,3.6,5.4,a.hair);
    stroke(c,'M 37 -17 Q 44 -22 52 -17',a.hair,3.3);
    ellipse(c,35,23,7,4,'#e8ab8d');stroke(c,'M 49 36 Q 54 40 58 36','#82443f',2.8);
  }else{
    if(a.cut==='bun')ellipse(c,-46,-76,33,32,a.hair);
    fill(c,'M -76 -17 Q -79 -67 -34 -89 Q 5 -102 46 -81 Q 70 -68 72 -24 Q 77 1 70 33 Q 61 61 38 72 Q 17 82 -6 77 Q -35 75 -58 55 Q -74 38 -76 -17 Z',a.skin);
    fill(c,'M -82 4 Q -93 -41 -66 -72 Q -43 -96 -5 -98 Q 37 -100 61 -74 Q 74 -57 73 -25 L 65 -16 Q 59 -26 56 -41 Q 24 -31 12 -24 Q -24 -17 -58 -24 Q -73 -16 -77 6 Z',a.hair);
    ellipse(c,-74,11,12,17,a.skin);ellipse(c,-77,12,4.1,6.8,a.shade);
    if(a.cut==='bun')ellipse(c,-73,28,4,5,'#edb842');
    stroke(c,'M -34 -18 Q -23 -24 -14 -18 M 26 -19 Q 38 -24 44 -19',a.hair,3.4);
    if(blink>.68)stroke(c,'M -30 1 h 10 M 31 1 h 7',a.hair,3.6);else{ellipse(c,-25,0,4.3,5.3,a.hair);ellipse(c,34,0,3.7,5.1,a.hair);}
    stroke(c,'M 9 10 Q 8 15 16 18 Q 18 20 13 22',a.shade,2.6);
    ellipse(c,-43,26,10,4.8,'#eb9f7e');ellipse(c,47,25,7,4.7,'#eb9f7e');
    stroke(c,'M -5 40 Q 11 55 28 39','#82443f',3.3);
  }
  c.restore();
};

export function drawDiagramFullBody(c,id,x,ground,s,angle,{expression='calm',blink=0}={}){
  const a=resolveDiagramCharacter(id), sn=Math.sin(angle), co=Math.cos(angle), facing=Math.abs(sn)>.001?Math.sign(sn):1;
  const turn=Math.abs(sn), far=co<-.34, bw=.85-.295*turn;
  const ox=sn*7;
  c.save();c.translate(x,ground);c.scale(s,s);
  ellipse(c,3,0,102,12,'#5b454826');
  c.translate(0,-469);
  const pant=a.pants, pshade='#294145', sole='#f5ddbc';
  const legSpread=1-.9*turn;
  const knees=[{x:-35*bw*legSpread+ox*.4,y:345,foot:-41*bw*legSpread+ox*.35},{x:35*bw*legSpread+ox*.4,y:345,foot:41*bw*legSpread+ox*.35}];
  for(let j=0;j<2;j++){
    const {x:k,foot}=knees[j],hip=(j===0?-32:32)*bw*legSpread;
    const col=turn>.9&&j===0?pshade:pant;
    fill(c,'M '+(hip-24)+' 222 L '+(hip+24)+' 222 L '+(k+21)+' 341 L '+(foot+16)+' 442 L '+(foot-17)+' 443 L '+(k-22)+' 345 Z',col);
    const toe=foot+(far?-10:16)*facing;
    fill(c,'M '+(foot-18)+' 434 Q '+foot+' 428 '+(foot+15)+' 437 Q '+(toe+25)+' 447 '+(toe+23)+' 466 L '+(foot-22)+' 466 L '+(foot-21)+' 448 Z','#f0dfc9');
    stroke(c,'M '+(foot-19)+' 466 H '+(toe+20),'#856754',3);
    stroke(c,'M '+(foot-8)+' 446 Q '+foot+' 443 '+(foot+12)+' 447 M '+(foot-8)+' 450 Q '+foot+' 447 '+(foot+13)+' 451',sole,2.1);
  }
  c.save();c.translate(0,0);c.scale(bw,1);
  if(turn>.90){
    c.save();c.scale(facing,1);
    fill(c,'M -26 50 Q -9 59 13 57 Q 9 71 9 87 Q 10 96 20 105 Q 4 112 -15 105 Q -17 89 -21 71 Z',a.skin);
    c.restore();
  }else fill(c,diagramNeckPath,a.skin);
  // Arm silhouettes begin inside the shoulder and end at the matching wrist.
  const sleeves=[-1,1].filter(side=>turn<.89||side===facing);
  for(const side of sleeves){
    const x=side*59, e=side*80,w=side*77;
    stroke(c,'M '+x+' 140 Q '+e+' 182 '+e+' 220 L '+w+' 270',a.shadow,31);
    stroke(c,'M '+x+' 140 Q '+e+' 182 '+e+' 219 L '+w+' 266',a.top,25);
    ellipse(c,w,272,10,12,a.skin);
    stroke(c,'M '+(w-4)+' 272 q 5 5 6 0',a.shade,1.6);
  }
  const torso=turn>.90?'M -79 242 L -75 176 Q -75 154 -62 141 L -24 104 L 24 104 L 64 140 Q 80 156 81 176 L 78 242 Q 0 248 -79 242 Z':'M -82 242 L -79 176 Q -78 154 -63 144 L -24 104 L 24 104 L 63 144 Q 78 156 79 176 L 82 242 Q 0 248 -82 242 Z';
  fill(c,torso,a.top);
  fill(c,'M -81 238 Q 0 246 81 238 L 82 242 Q 0 248 -82 242 Z',a.shadow);
  if(a.garment!=='hoodie'){
    stroke(c,far?'M -26 109 Q 0 119 26 109':'M -27 108 Q -8 127 27 109',a.collar,4);
  }else if(far){
    fill(c,'M -43 112 Q -29 102 0 103 Q 29 102 43 112 Q 37 133 21 143 Q 0 150 -21 142 Q -37 133 -43 112 Z',a.shadow);
    stroke(c,'M -30 121 Q -2 143 29 120','#276c76',2.3);
  }else if(turn>.90){
    fill(c,'M -27 112 Q 1 113 25 101 L 37 117 Q 19 131 -21 132 Z',a.shadow);
    stroke(c,'M '+(facing*21)+' 125 v 25',a.collar,3);
  }else{
    fill(c,'M -35 113 Q -29 106 -23 104 Q -11 118 0 118 Q 12 117 23 104 Q 30 105 36 113 Q 24 128 0 129 Q -23 128 -35 113 Z',a.shadow);
    stroke(c,'M -16 124 L -16 162 M 16 124 L 16 162',a.collar,3.1);
    fill(c,'M -30 202 Q 0 207 30 202 L 35 222 Q 2 226 -34 222 Z',a.shadow);
  }
  c.restore();
  c.translate(ox,15+3*turn);drawDiagramHeadAtAngle(c,id,angle,expression,blink);
  c.restore();
}
