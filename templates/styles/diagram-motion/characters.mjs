// The reference-based Diagram Motion people. All art is original paths and geometry.
export const diagramCast = Object.freeze({
  kai:   { skin:'#f5c8a5', shade:'#efbb9b', hair:'#241f29', cut:'side', top:'#287b82', shadow:'#236970', collar:'#c0e2dc', garment:'hoodie', pants:'#294548' },
  mina:  { skin:'#e1a274', shade:'#bf8056', hair:'#392725', cut:'bun', top:'#e8a92e', shadow:'#c38d26', collar:'#fff0c7', garment:'crew', pants:'#61464a' },
  ren:   { skin:'#c78962', shade:'#a97155', hair:'#382520', cut:'bun', top:'#de77a0', shadow:'#be5b85', collar:'#f7cede', garment:'crew', pants:'#664252' },
  sora:  { skin:'#f1c497', shade:'#d39c72', hair:'#29222b', cut:'side', top:'#dca642', shadow:'#bb8131', collar:'#fff1c2', garment:'hoodie', pants:'#514041' },
});
// Named cast entries demonstrate the style; production passes an original story-specific spec.
export function resolveDiagramCharacter(character){
  const spec=typeof character==='string'?diagramCast[character]:character;
  if(!spec||!['skin','shade','hair','top','shadow','collar','pants'].every(k=>typeof spec[k]==='string')||!['side','bun','curl','part'].includes(spec.cut)||!['hoodie','crew'].includes(spec.garment))throw new Error('Diagram Motion requires a valid character specification.');
  return spec;
}
const frame = (brow, eyes, mouth, cheek, sweat = false) => ({brow,eyes,mouth,cheek,sweat});
export const diagramFaces = Object.freeze({
  calm: frame('flat','open','smile','#ec986e'),
  unsure: frame('pinch','open','crook','#df947d',true),
  curious: frame('rise','open','oh','#ef9a71'),
  relieved: frame('flat','arc','smile','#f0a184'),
  delighted: frame('rise','arc','laugh','#ed7c6b'),
});
export const diagramEase = (a,b,t) => { const n=Math.max(0,Math.min(1,(t-a)/(b-a)));return n*n*(3-2*n); };
const ink='#302329';
export const roundedHead='M -72 -28 Q -71 -74 -33 -88 Q 7 -95 40 -84 Q 74 -70 76 -28 L 72 24 Q 69 39 54 52 Q 39 64 24 70 Q 7 77 -8 75 Q -29 74 -46 62 Q -65 48 -72 25 Z';
export const diagramHairPaths = {
  side:'M -79 3 Q -89 -38 -71 -61 Q -54 -86 -21 -93 Q 9 -104 44 -90 Q 74 -81 82 -50 Q 88 -26 80 6 L 72 11 Q 67 -16 59 -25 Q 53 -34 49 -45 Q 19 -25 -10 -24 Q -40 -21 -67 -24 Q -70 -9 -76 5 Z',
  bun:'M -79 4 Q -87 -48 -60 -70 Q -70 -103 -44 -118 Q -21 -133 -4 -109 Q 6 -103 6 -93 Q 58 -102 77 -64 Q 86 -43 80 10 L 71 4 Q 58 -16 55 -37 Q 35 -19 10 -16 Q -22 -16 -49 -39 Q -64 -24 -73 9 Z',
  curl:'M -88 11 Q -97 -40 -79 -63 Q -88 -84 -64 -91 Q -58 -113 -35 -100 Q -22 -120 -2 -105 Q 13 -121 30 -105 Q 60 -115 67 -91 Q 96 -86 88 -63 L 86 12 Q 72 0 62 -35 Q 26 -30 2 -51 Q -34 -30 -63 -42 L -76 18 Z',
  part:'M -86 15 Q -98 -64 -47 -95 Q -15 -112 9 -98 Q 39 -109 64 -88 Q 91 -64 84 13 L 74 13 Q 63 -27 54 -41 Q 18 -44 1 -68 Q -24 -41 -63 -38 L -75 16 Z',
};
function fill(c, p, col){c.fillStyle=col;c.fill(new Path2D(p));}
function oval(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=col;c.fill();}
function stroke(c,p,col=ink,w=4){c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(new Path2D(p));}
export function drawDiagramHead(c, id, {expression='calm', glance=0, blink=0, open=1, speechOpen=0, speechRound=0, hairOnly=false, faceOnly=false, sweatProgress=1, showSweat=true, shortNeck=false}={}){
  const a=resolveDiagramCharacter(id), f=diagramFaces[expression];
  if(!faceOnly){
    if(a.cut==='bun') fill(c,'M -73 -41 Q -83 -11 -75 21 L -70 64 L -36 67 L 39 64 L 74 65 L 78 16 Q 84 -13 71 -42 Z',a.hair);
    oval(c,-73,10,12,15,a.skin);oval(c,73,10,12,15,a.skin);
    oval(c,-77,11,4.2,7,a.shade);oval(c,77,11,4.2,7,a.shade);
    fill(c,roundedHead,a.skin);
    if(!shortNeck)fill(c,'M 75 15 Q 72 48 56 59 Q 34 75 5 78 Q 31 71 51 58 Q 67 47 75 15 Z',a.shade);
    fill(c,diagramHairPaths[a.cut],a.hair);
    if(a.cut==='bun'){oval(c,-75,29,4.8,5.2,'#edb842');oval(c,75,29,4.8,5.2,'#edb842');oval(c,-76,27,1.6,1.7,'#fff0ac');oval(c,74,27,1.6,1.7,'#fff0ac');}

  }
  if(hairOnly)return;
  const b=f.brow;
  stroke(c,b==='pinch'?'M -51 -16 Q -43 -17 -33 -23 M 33 -23 Q 42 -18 51 -16':
    b==='rise'?'M -52 -20 Q -44 -26 -34 -23 M 33 -25 Q 43 -29 52 -24':
    'M -52 -19 Q -44 -24 -34 -20 M 33 -20 Q 44 -24 52 -19',ink,3.25);
  for(const x of [-36,36]){
    if(blink>.68)stroke(c,'M '+(x-7)+' 1 Q '+x+' 4 '+(x+7)+' 1',ink,3.8);
    else if(f.eyes==='arc')stroke(c,'M '+(x-11)+' 3 Q '+x+' -12 '+(x+11)+' 3',ink,3.8);
    else oval(c,x+glance*4,0,4.8,6.2*(1-.72*blink),ink);
  }
  stroke(c,'M 1 11 Q -3 17 0 19 L 3 20',a.shade,2.05);
  c.save();c.globalAlpha=expression==='delighted'?.77:.52;
  oval(c,-50,25,11,5.8,f.cheek);oval(c,50,25,11,5.8,f.cheek);c.restore();
  if(speechOpen>.08){const rx=(10+speechOpen*6)*(1-.32*speechRound),ry=3+speechOpen*11;oval(c,0,43,rx,ry,'#732d35');if(speechOpen>.55)oval(c,0,43+ry*.43,rx*.58,ry*.23,'#e57271');}else if(f.mouth==='laugh'){
    c.save();c.translate(0,45);c.scale(1,.74+open*.26);c.translate(0,-45);
    fill(c,'M -27 34 Q 0 40 27 33 Q 26 62 2 64 Q -21 63 -27 34 Z','#732d35');
    fill(c,'M -24 35 Q 1 40 25 34 L 19 43 Q 1 48 -19 43 Z','#fff4e6');
    fill(c,'M -10 58 Q 0 52 13 57 Q 7 62 0 62 Z','#e57271');c.restore();
  }else if(f.mouth==='crook')stroke(c,'M -17 44 Q -10 34 -2 42 Q 5 51 17 42','#7f4640',3.8);
  else if(f.mouth==='oh'){oval(c,1,43,9,10,'#7f4640');oval(c,1,48,5,3,'#dd827a');}
  else stroke(c,'M -14 40 Q 0 53 15 40','#82443f',3.5);
  if(f.sweat&&showSweat&&sweatProgress>0){
    c.save();c.globalAlpha=Math.min(1,sweatProgress*2);c.translate(82,-41+8*sweatProgress);const pop=.76+.24*Math.min(1,sweatProgress*2);c.scale(pop,pop);c.translate(-82,41);
    fill(c,'M 83 -56 Q 80 -44 74 -38 Q 69 -27 81 -25 Q 99 -25 83 -56 Z','#58add0');
    stroke(c,'M 81 -45 Q 76 -36 77 -33','#afe5ed',2.3);c.restore();
  }
}
export const diagramNeckPath='M -27 60 Q -2 64 26 60 L 24 88 Q 24 97 32 102 Q 15 116 0 115 Q -15 115 -32 102 Q -24 96 -24 87 Z';
export const diagramTorsoPath="M -94 210 L -91 159 Q -88 140 -71 131 L -24 103 L 24 103 L 71 131 Q 88 140 91 159 L 94 210 Z";
export function drawDiagramWardrobe(c,id,{shortNeck=false}={}){
  const a=resolveDiagramCharacter(id);
  fill(c,diagramTorsoPath,a.top);
  fill(c,shortNeck?'M -27 77 Q 0 81 27 77 L 24 96 Q 26 101 30 103 Q 16 114 0 114 Q -16 114 -30 103 Q -25 100 -24 96 Z':diagramNeckPath,a.skin);
  if(a.garment==='hoodie'){
    fill(c,'M -35 113 Q -29 106 -23 104 Q -11 118 0 118 Q 12 117 23 104 Q 30 105 36 113 Q 24 128 0 129 Q -23 128 -35 113 Z',a.shadow);
    stroke(c,'M -16 124 L -16 162 M 16 124 L 16 162',a.collar,3.1);
  }else{
    stroke(c,'M -28 111 Q 0 133 28 111',a.shadow,5);
    stroke(c,'M -27 109 Q 0 130 27 109',a.collar,2.8);
  }
}
export function drawDiagramArm(c,id,side,wristX,wristY,gesture='grip'){
  const a=resolveDiagramCharacter(id),x=side*73,y=141;
  const dx=wristX-x,dy=wristY-y,d0=Math.hypot(dx,dy)||1,d=Math.min(101,Math.max(8,d0));
  const u=dx/d0,v=dy/d0,upper=54,lower=49;
  const axis=(upper*upper-lower*lower+d*d)/(2*d),bow=Math.sqrt(Math.max(0,upper*upper-axis*axis));
  const bx=x+u*axis-v*bow*side,by=y+v*axis+u*bow*side;
  wristX=x+u*d;wristY=y+v*d;
  const arm='M '+x+' '+y+' L '+bx+' '+by+' L '+wristX+' '+wristY;
  stroke(c,arm,a.shadow,37);
  stroke(c,arm,a.top,29);
  oval(c,wristX,wristY,15,12,a.skin);
  if(gesture==='point'){
    const dx=side===1?-1:1;
    stroke(c,'M '+wristX+' '+wristY+' l '+(24*dx)+' -4',a.skin,9);
    stroke(c,'M '+(wristX+dx*2)+' '+(wristY+4)+' l '+(7*dx)+' -1',a.shade,1.6);
  }else stroke(c,'M '+(wristX-5)+' '+(wristY+5)+' q 6 2 10 -2',a.shade,1.5);
}
export function drawDiagramPerson(c,id,x,y,s,{tilt=0,expression='calm',glance=0,blink=0,open=1,speechOpen=0,speechRound=0,arms=[],shortNeck=false,sweatProgress=1}={}){
  c.save();c.translate(x,y);c.scale(s,s);
  drawDiagramWardrobe(c,id,{shortNeck});
  for(const [side,wx,wy,gesture] of arms)drawDiagramArm(c,id,side,wx,wy,gesture);
  if(shortNeck){c.translate(0,83);c.rotate(tilt);c.translate(0,-65);}else c.rotate(tilt);
  drawDiagramHead(c,id,{expression,glance,blink,open,speechOpen,speechRound,shortNeck,sweatProgress});c.restore();
}
