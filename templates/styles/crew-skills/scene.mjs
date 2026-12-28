// BEGIN GENERATED CREW BREAKDOWN (canonical: breakdown.mjs)
const {drawCrewBreakdown}=(()=>{
// Source-derived, deterministic Crew Skills analysis carousel. Never modifies source or sketch.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const PAUSE=5, TRANSITION=.38, FONT='Arial,sans-serif';
async function loadCrewBreakdown(url){
 const manifest=await fetch(url).then(r=>{if(!r.ok)throw Error('Crew breakdown manifest not found');return r.json()});
 if(!Array.isArray(manifest.cards)||!manifest.cards.length)throw Error('Crew breakdown requires reviewed source categories.');
 const cards=await Promise.all(manifest.cards.map(async card=>({...card,items:await Promise.all(card.items.slice(0,8).map(async item=>{
  const image=new Image();image.src=new URL(item.file,new URL('.',url)).href;await image.decode();return {...item,image};
 }))})));
 return {...manifest,cards};
}
function crewBreakdownState(t,count){const safe=Math.max(0,t),slot=Math.floor(safe/PAUSE),phase=safe-slot*PAUSE;return {index:slot%count,previous:(slot+count-1)%count,phase,transition:slot===0?1:ease(phase/TRANSITION)}}
function txt(c,s,x,y,px,color='#f2f5f8',weight=700,align='left',max=1e4){c.font=`${weight} ${px}px ${FONT}`;while(px>11&&c.measureText(s).width>max){px--;c.font=`${weight} ${px}px ${FONT}`};c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}
function fit(c,img,x,y,w,h){const scale=Math.min(w/(img.naturalWidth||img.width),h/(img.naturalHeight||img.height)),ww=(img.naturalWidth||img.width)*scale,hh=(img.naturalHeight||img.height)*scale;c.drawImage(img,x+(w-ww)/2,y+(h-hh)/2,ww,hh)}
// Each visual asset is an independent glass card. Entrances are serial, never a group pop.
const STAGGER=.30, ENTER=.25, EXIT=.17;
function crewBreakdownItems(card,t){if(card.id==='styles')return card.items.slice(0,8);if(card.id==='characters')return card.items.slice(0,4);const eligible=card.items.filter(i=>(i.revealAt??0)<=t+1e-8);return card.id==='objects'?eligible.slice(-4):card.id==='camera'?eligible.slice(0,6):eligible.slice(0,4)}
function tile(c,it,x,y,w,h,phase,i,glass){
 const enter=ease((phase-i*STAGGER)/ENTER);if(enter<=0)return;
 const dy=(1-enter)*12,scale=.96+.04*enter,swatchH=it.swatches?.length?17:0;
 c.save();c.globalAlpha*=enter;c.translate(x+w/2,y+h/2+dy);c.scale(scale,scale);c.translate(-x-w/2,-y-h/2);
 if(glass)glass(c,x,y,w,h,16);else{rr(c,x,y,w,h,16);c.fillStyle='rgba(5,10,17,.78)';c.fill();c.strokeStyle='rgba(218,233,247,.33)';c.lineWidth=1;c.stroke()}
 c.save();rr(c,x+5,y+5,w-10,h-swatchH-10,11);c.clip();c.fillStyle='rgba(6,12,18,.60)';c.fillRect(x+5,y+5,w-10,h-swatchH-10);fit(c,it.image,x+6,y+6,w-12,h-swatchH-12);c.restore();
 if(it.swatches?.length){const sw=it.swatches.slice(0,3),ss=12,gap=5,start=x+(w-(sw.length*ss+(sw.length-1)*gap))/2;for(const [j,color] of sw.entries()){rr(c,start+j*(ss+gap),y+h-14,ss,10,3);c.fillStyle=color;c.fill()}}
 c.restore();
}
function storyboard(c,sketch,x,y,w,h,glass){if(!sketch)return;if(glass)glass(c,x,y,w,h,19);else{rr(c,x,y,w,h,19);c.fillStyle='rgba(8,12,18,.85)';c.fill()}c.save();rr(c,x+6,y+6,w-12,h-12,12);c.clip();c.fillStyle='rgba(8,12,18,.85)';c.fillRect(x+6,y+6,w-12,h-12);fit(c,sketch,x+7,y+7,w-14,h-14);c.restore()}
function styleTile(c,it,x,y,w,h,phase,i,glass){
 const entry=ease((phase-i*.19)/.27);if(entry<=0)return;
 const labelLines=it.label==='Quaternius Classic'&&w<120?['Quaternius','Classic']:[it.label],labelH=labelLines.length===2?30:20,visualH=h-labelH;
 c.save();c.globalAlpha*=entry;c.translate(x+w/2,y+visualH/2+11*(1-entry));c.scale(.95+.05*entry,.95+.05*entry);c.translate(-x-w/2,-y-visualH/2);
 if(glass)glass(c,x,y,w,visualH,13);else{rr(c,x,y,w,visualH,13);c.fillStyle='rgba(5,10,17,.8)';c.fill();c.strokeStyle='rgba(218,233,247,.33)';c.stroke()}
 c.save();rr(c,x+4,y+4,w-8,visualH-8,9);c.clip();c.fillStyle='rgba(6,12,18,.62)';c.fillRect(x+4,y+4,w-8,visualH-8);fit(c,it.image,x+5,y+5,w-10,visualH-10);c.restore();
 labelLines.forEach((line,j)=>txt(c,line,x+w/2,y+visualH+10+12*j,w>130?15:13,'#fff',750,'center',w-2));c.restore();
}
function cardContent(c,card,x,y,w,h,slotStart,phase,glass,sketch){
 if(card.id==='storyline'){storyboard(c,sketch,x,y,w,h,glass);return}
 const items=crewBreakdownItems(card,slotStart);if(!items.length){storyboard(c,sketch,x,y,w,h,glass);return}
 if(card.id==='styles'){const cols=w>400?4:2,rows=Math.ceil(items.length/cols),gap=10,tw=(w-gap*(cols-1))/cols,th=(h-gap*(rows-1))/rows;items.forEach((it,i)=>styleTile(c,it,x+(i%cols)*(tw+gap),y+Math.floor(i/cols)*(th+gap),tw,th,phase,i,glass));return}
 const wide=w>400,gap=12,cols=wide?Math.min(items.length,6):(items.length===1||(h>w*1.3&&items.length===2)?1:(items.length>4&&w>h?3:2)),rows=wide?1:Math.ceil(items.length/cols),tw=(w-gap*(cols-1))/cols,th=Math.min((h-gap*(rows-1))/rows,cols>=2&&h>w*1.3?tw*1.25:Infinity);
 items.forEach((it,i)=>{let col=i%cols,row=Math.floor(i/cols);const count=Math.min(cols,items.length-row*cols),offset=(cols-count)*(tw+gap)/2;tile(c,it,x+offset+col*(tw+gap),y+row*(th+gap),tw,th,phase,i,glass)});
}
function drawCrewBreakdown(c,b,breakdown,t,{glass,accent='#9aceef',sketch=null,styleBox=null}={}){
 const cards=breakdown?.cards;if(!cards?.length)return;const s=crewBreakdownState(t,cards.length),bounds=card=>card.id==='styles'&&styleBox?styleBox:b,slotStart=Math.floor(Math.max(0,t)/PAUSE)*PAUSE;
 const old=slotStart>0&&s.phase<EXIT,shown=cards[old?s.previous:s.index],heading=shown.id==='storyline'?'STORYBOARD':shown.title;
 const titleBox=bounds(shown);txt(c,heading,titleBox.x+titleBox.w/2,titleBox.y-18,17,'#fff',750,'center',titleBox.w);
 // Outgoing cards fade/translate individually as a category changes. The new cards have their own outer frames and enter in order.
 if(old){const gone=ease(s.phase/EXIT);c.save();c.globalAlpha=1-gone;c.translate(0,-8*gone);const pb=bounds(cards[s.previous]);cardContent(c,cards[s.previous],pb.x,pb.y,pb.w,pb.h,slotStart-PAUSE,PAUSE,glass,sketch);c.restore()}
 const incomingPhase=slotStart===0?s.phase:s.phase-EXIT;if(incomingPhase>=0){const cb=bounds(cards[s.index]);cardContent(c,cards[s.index],cb.x,cb.y,cb.w,cb.h,slotStart,incomingPhase,glass,sketch)}
}

return {drawCrewBreakdown};})();
// END GENERATED CREW BREAKDOWN
// Crew Skills: original surrounding editor/presentation UI; the media source is never redrawn or filtered.
const W=720,H=1280,FPS=30,SAFE=883,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,p)=>a+(b-a)*p;
const mono='Consolas,monospace',sans='Arial,sans-serif';
const defs=[
 ['workspace','Editor Workspace',9,'Daymark • Product showcase','Review the product reveal, typography and color transitions.','graphite'],
 ['stack','Floating Stack',10,'Up the Hill','One cable, two cars, a clear visual explanation.','dusk'],
 ['comparison','Before → After',10,'Lighthouse Signals','Compare the storyboard and finished cut.','paper'],
 ['showcase','Showcase Fan',10,'Paper That Remembers Light','Five moving views of the original cut.','dusk']
];
export const crewSkillsStudies=Object.fromEntries(defs.map(([study,label,duration,title,prompt,theme])=>[study,{study,label,duration,durationInFrames:duration*FPS,fps:FPS,title,prompt,theme}]));
function rnd(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
// Crew frosted glass: the actual scene behind the UI is sampled once, then blurred in screen space.
// Arc glass starts at 36% dark backing; 12/18/22 radii preserve visual hierarchy.
const glassSamples=new WeakMap(),glassPixels=new WeakMap();
const headerFills=new Set(['#202125','#24262a','#222428','#232529','#24262b','#1c1d20','#23252a']);
const insetFills=new Set(['#121316','#131519','#141619','#101216','#15171a','#17191c','#151619','#1a1b1d']);
const tintMap={'#22252a':'rgba(7,14,22,.40)','#6a7e9b':'rgba(108,148,190,.58)','#59758e':'rgba(89,132,174,.56)','#668c73':'rgba(112,176,150,.56)','#294c3a':'rgba(85,170,123,.23)','#1d1f23':'rgba(17,30,41,.56)'};
function glassPath(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}
function prepareCrewGlass(c){
 let b=glassSamples.get(c);if(!b){b=makeCanvas(240,427);glassSamples.set(c,b)}
 const g=b.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,b.width,b.height);g.filter='blur(4px)';g.drawImage(c.canvas,-5,-5,b.width+10,b.height+10);g.filter='none';glassPixels.set(c,g.getImageData(0,0,b.width,b.height));
}
// Read backdrop luminance where the panel actually sits, not a single hardcoded theme.
function glassTone(c,x,y,w,h){
 const image=glassPixels.get(c);if(!image)return .25;const m=c.getTransform();let max=0,avg=0;
 for(const [fx,fy] of [[.17,.17],[.83,.17],[.5,.5],[.17,.83],[.83,.83]]){
  let sx=x+w*fx,sy=y+h*fy;
  const px=clamp(Math.floor((m.a*sx+m.c*sy+m.e)/c.canvas.width*image.width),0,image.width-1);
  const py=clamp(Math.floor((m.b*sx+m.d*sy+m.f)/c.canvas.height*image.height),0,image.height-1);
  const q=(py*image.width+px)*4;
  const v=(image.data[q]*.2126+image.data[q+1]*.7152+image.data[q+2]*.0722)/255;avg+=v/5;max=Math.max(max,v);
 }
 return clamp((Math.max(avg,max*.84)-.19)/.52);
}
function glassShell(c,x,y,w,h,r=18,{inset=false}={}){
 if(w<=0||h<=0)return;const rr=Math.min(r,w/2,h/2),tone=glassTone(c,x,y,w,h);
 c.save();glassPath(c,x,y,w,h,rr);c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=inset?7:21;c.shadowOffsetY=inset?2:9;c.fillStyle='rgba(0,0,0,.32)';c.fill();c.restore();
 c.save();glassPath(c,x,y,w,h,rr);c.clip();
 const sample=glassSamples.get(c);if(sample){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(sample,0,0,c.canvas.width,c.canvas.height);c.restore()}
 const body=c.createLinearGradient(x,y,x+w*.25,y+h);
 body.addColorStop(0,'rgba(9,18,27,'+(inset?.61+.18*tone:.38+.39*tone)+')');
 body.addColorStop(.49,'rgba(7,15,24,'+(inset?.66+.17*tone:.46+.34*tone)+')');
 body.addColorStop(1,'rgba(5,12,20,'+(inset?.73+.15*tone:.57+.28*tone)+')');
 c.fillStyle=body;c.fillRect(x,y,w,h);
 const glow=c.createLinearGradient(x,y,x+w*.40,y+h*.74);glow.addColorStop(0,'rgba(238,248,255,'+(.15-.075*tone)+')');glow.addColorStop(.40,'rgba(170,211,239,.027)');glow.addColorStop(1,'rgba(148,196,225,0)');c.fillStyle=glow;c.fillRect(x,y,w,h);
 c.restore();
 c.save();glassPath(c,x+.55,y+.55,w-1.1,h-1.1,Math.max(1,rr-.55));const edge=c.createLinearGradient(x,y,x+w,y+h);edge.addColorStop(0,'rgba(242,249,255,.48)');edge.addColorStop(.29,'rgba(190,216,237,.23)');edge.addColorStop(.75,'rgba(206,231,247,.10)');edge.addColorStop(1,'rgba(207,235,255,.20)');c.strokeStyle=edge;c.lineWidth=1.1;c.stroke();c.restore();
}
function rect(c,x,y,w,h,r,fill,stroke,lw=1){
 if(w<=0||h<=0)return;
 if(headerFills.has(fill)&&h<=31)return;
 if(insetFills.has(fill)&&h>45){glassShell(c,x,y,w,h,w>500?18:Math.min(w,h)>110?16:12,{inset:true});return}
 if(tintMap[fill])fill=tintMap[fill];
 glassPath(c,x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function text(c,v,x,y,size,color='#f0f2f3',weight=600,font=sans,align='left'){c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(String(v),x,y)}
function line(c,x,y,x2,y2,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()}
function poly(c,points,fill){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
function crop(c,x,y,w,h,r,fn){c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn();c.restore()}
function label(c,str,x,y,{bg='#20272d',fg='#e4e8eb',size=12,pad=9}={}){c.font='700 '+size+'px '+mono;const w=c.measureText(str).width+2*pad;rect(c,x,y-11,w,22,5,bg);text(c,str,x+pad,y,size,fg,700,mono);return w}
function limit(c,str,max,size,weight=600,font=sans){c.font=weight+' '+size+'px '+font;let out=String(str);while(out.length>0&&c.measureText(out+(out===str?'':'…')).width>max)out=out.slice(0,-1);return out===str?out:out+'…'}
function wrap(c,s,x,y,max,size,fg,spacing=21,maxRows=2){c.font='500 '+size+'px '+sans;let rows=[],part='';for(const word of String(s).split(/\s+/)){if(part&&c.measureText(part+' '+word).width>max){rows.push(part);part=word}else part+=(part?' ':'')+word}if(part)rows.push(part);rows=rows.slice(0,maxRows);rows.forEach((r,i)=>text(c,limit(c,r,max,size,500),x,y+i*spacing,size,fg,500));return rows.length}

function shadow(c,x,y,w,h,r,fill,edge='#383b40'){glassShell(c,x,y,w,h,h>250?(w>250?22:16):w>500?18:15)}
const backgrounds=new Map();
function backdrop(c,theme,t,accent){
 let bg=backgrounds.get(theme);if(!bg){bg=makeCanvas(W,H);const b=bg.getContext('2d'),rand=rnd(982);
 const dark=theme==='graphite'||theme==='black',snow=theme==='paper',land=theme==='dusk';
 if(dark){
  const g=b.createLinearGradient(0,0,720,1280);g.addColorStop(0,'#101419');g.addColorStop(.5,'#080b10');g.addColorStop(1,'#121922');b.fillStyle=g;b.fillRect(0,0,W,H);
  // Render a continuous graphite surface: narrow machined ribs above, diagonal satin folds below.
  // A height-field normal and off-axis lighting produce real continuous specular falloff, no stacked polygons.
  const im=b.createImageData(W,H),dat=im.data;
  const smooth=(a,b,v)=>{let p=clamp((v-a)/(b-a));return p*p*(3-2*p)};
  const hash=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
  function ns(x,y){const xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi,uu=u*u*(3-2*u),vv=v*v*(3-2*v);return lerp(lerp(hash(xi,yi),hash(xi+1,yi),uu),lerp(hash(xi,yi+1),hash(xi+1,yi+1),uu),vv)}
  function height(x,y){const v=y/H,blend=smooth(.48,.94,v),u=x+4*Math.sin(y*.0028),phase=(u%68+68)%68/68,rib=Math.pow(Math.max(0,Math.sin(phase*Math.PI)),.45)*9;
    const p=(x*.018+y*.012+2.1*Math.sin(x*.005-y*.004)+1.05*ns(x*.013,y*.012));const fold=Math.sin(p)*13+Math.sin(p*1.93+.8)*4+Math.sin(p*3.7)*1.8+ns(x*.026,y*.023)*4;
    return lerp(rib,fold,blend)+ns(x*.11,y*.1)*.33;
  }
  const pitch=W+2,field=new Float32Array(pitch*(H+2));for(let y=-1;y<=H;y++)for(let x=-1;x<=W;x++)field[(y+1)*pitch+x+1]=height(x,y);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y+1)*pitch+x+1;let pos=(y*W+x)*4,dx=(field[k+1]-field[k-1])*.52,dy=(field[k+pitch]-field[k-pitch])*.52,n=Math.hypot(dx,dy,1),nx=-dx/n,ny=-dy/n,nz=1/n;
   let a=Math.max(0,nx*(-.57)+ny*(-.47)+nz*.64),spec=Math.pow(Math.max(0,nx*(-.36)+ny*(-.24)+nz*.9),19),spot=Math.exp(-((x-145)**2/220**2+(y-220)**2/455**2)),lower=Math.exp(-((x-490)**2/490**2+(y-1150)**2/235**2)),side=Math.exp(-((x-555)**2/145**2+(y-800)**2/440**2)),vign=1-.34*Math.hypot((x-360)/470,(y-640)/950),grain=(rand()-.5)*4+ns(x*.22,y*.23)*2;let l=(9+a*(13+32*spot+14*lower)+spec*(31*spot+58*lower+18*side))*vign+grain;dat[pos]=l*.84;dat[pos+1]=l*.96;dat[pos+2]=l*1.13;dat[pos+3]=255;
  }b.putImageData(im,0,0);
 }else if(snow||land){
  // Original procedural atmosphere, fine terrain + grass detail (not a flat polygon gradient).
  const sky=b.createLinearGradient(0,0,0,900);const cols=snow?['#07162d','#183d69','#547aa0','#b6d1e6']:['#738eae','#a8bed0','#f8d4a0','#c8c4a0'];[0,.37,.75,1].forEach((p,i)=>sky.addColorStop(p,cols[i]));b.fillStyle=sky;b.fillRect(0,0,W,H);
  if(snow){for(let i=0;i<270;i++){b.globalAlpha=.15+rand()*.4;b.fillStyle='#c8e1f7';b.fillRect(rand()*W,rand()*650,.7+rand()*1.4,.7+rand());}b.globalAlpha=1;}
  else{let g=b.createRadialGradient(155,555,0,155,555,440);g.addColorStop(0,'rgba(255,235,177,.76)');g.addColorStop(1,'rgba(255,235,177,0)');b.fillStyle=g;b.fillRect(0,0,W,900);}
  const cloud=makeCanvas(240,330),cc=cloud.getContext('2d'),ci=cc.createImageData(240,330);
  const noise=(x,y)=>{const h=(a,z)=>{const f=Math.sin(a*127.1+z*311.7)*43758.5453;return f-Math.floor(f)};let a=Math.floor(x),z=Math.floor(y),u=x-a,v=y-z,u2=u*u*(3-2*u),v2=v*v*(3-2*v);return lerp(lerp(h(a,z),h(a+1,z),u2),lerp(h(a,z+1),h(a+1,z+1),u2),v2)};
  for(let y=0;y<330;y++)for(let x=0;x<240;x++){const o=(y*240+x)*4,m=.53*noise(x/40,y/12)+.24*noise(x/17+30,y/6)+.14*noise(x/7,y/2.5)+.09*noise(x/3,y);const a=clamp((m-.37)*2.2)*Math.sin(Math.PI*y/330);ci.data[o]=snow?149:250;ci.data[o+1]=snow?179:228;ci.data[o+2]=snow?216:195;ci.data[o+3]=a*(snow?54:83);}cc.putImageData(ci,0,0);b.drawImage(cloud,0,0,W,855);
  for(let k=0;k<5;k++){const y=755+k*70,pts=[[0,H]];for(let x=0;x<=W;x+=5){const a=Math.sin(x*.008+k*2)*(+snow*22+17)+Math.sin(x*.022+k)*12+Math.sin(x*.051+k*2)*4;pts.push([x,y+a+rand()*4]);}pts.push([W,H]);let g=b.createLinearGradient(0,y-60,0,H),p=snow?['#6583a6','#42648a','#294b71','#1d3c60','#122d4d']:['#8c9a8d','#566c59','#3a513c','#233b29','#14281f'];g.addColorStop(0,p[k]);g.addColorStop(1,snow?'#122b4a':'#101912');b.beginPath();pts.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.closePath();b.fillStyle=g;b.fill();}
  const haze=b.createLinearGradient(0,700,0,1000);haze.addColorStop(0,'rgba(220,231,231,0)');haze.addColorStop(.3,snow?'rgba(176,204,236,.25)':'rgba(239,218,177,.27)');haze.addColorStop(1,'rgba(220,231,231,0)');b.fillStyle=haze;b.fillRect(0,700,W,300);
  for(let i=0;i<37000;i++){const x=rand()*W,y=860+rand()*420,z=(y-860)/420,len=1+rand()*(2+z*8);b.globalAlpha=.08+rand()*.26;b.strokeStyle=snow?['#d0e9fa','#7298bb','#446d94','#112c4b'][Math.floor(rand()*4)]:['#9caa76','#6f8b51','#b9bba0','#314e33','#0b2117'][Math.floor(rand()*5)];b.lineWidth=.4+z*.65;b.beginPath();b.moveTo(x,y);b.lineTo(x+(rand()-.6)*len,y-len);b.stroke()}b.globalAlpha=1;
 }else{
  const g=b.createLinearGradient(0,0,W,H);g.addColorStop(0,'#f1f1ef');g.addColorStop(.64,'#dedfdb');g.addColorStop(1,'#c7ceca');b.fillStyle=g;b.fillRect(0,0,W,H);const l=b.createRadialGradient(150,190,0,150,190,880);l.addColorStop(0,'rgba(255,255,255,.85)');l.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=l;b.fillRect(0,0,W,H);
 }
 for(let i=0;i<40000;i++){b.globalAlpha=.018+rand()*.035;b.fillStyle=rand()<.5?'#000':'#fff';b.fillRect(rand()*W,rand()*H,1,1)}b.globalAlpha=1;backgrounds.set(theme,bg);
 }c.drawImage(bg,0,0);
}
function glyph(c,kind,x,y,ink='#a6a9b0',s=1){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=ink;c.lineWidth=1.4;c.lineCap='round';c.lineJoin='round';c.beginPath();if(kind==='play'){c.moveTo(-3,-5);c.lineTo(5,0);c.lineTo(-3,5);c.closePath()}else if(kind==='pause'){c.moveTo(-3,-5);c.lineTo(-3,5);c.moveTo(3,-5);c.lineTo(3,5)}else if(kind==='expand'){c.moveTo(-6,-2);c.lineTo(-6,-6);c.lineTo(-2,-6);c.moveTo(2,-6);c.lineTo(6,-6);c.lineTo(6,-2);c.moveTo(6,2);c.lineTo(6,6);c.lineTo(2,6);c.moveTo(-2,6);c.lineTo(-6,6);c.lineTo(-6,2)}else if(kind==='check'){c.moveTo(-4,0);c.lineTo(-1,3);c.lineTo(5,-4)}else if(kind==='eye'){c.ellipse(0,0,6,3.5,0,0,Math.PI*2);c.moveTo(2,0);c.arc(0,0,2,0,Math.PI*2)}else if(kind==='lock'){c.roundRect(-4,-1,8,6,1.5);c.moveTo(-2,-1);c.lineTo(-2,-4);c.quadraticCurveTo(0,-7,2,-4);c.lineTo(2,-1)}else{c.moveTo(-4,-4);c.lineTo(4,4);c.moveTo(-4,4);c.lineTo(4,-4)}c.stroke();c.restore()}
function chrome(c,box,img,name,time,accent,options={}){const {x,y,w,h}=box;glassShell(c,x,y,w,h,20,{inset:true});frameImage(c,img,x+6,y+6,w-12,h-12,14,'rgba(0,0,0,.76)')}
function commandStrip(c,x,y,w,h,title,prompt,t,cta){
 glassShell(c,x,y,w,h,24);
 const promotion=cta&&typeof cta==='object';
 if(promotion){
  const lead=String(cta.lead??'If you want to make videos like this,'),action=String(cta.action??'comment “CREW”');const fit=(v,px,weight)=>{while(px>13){c.font=weight+' '+px+'px '+sans;if(c.measureText(v).width<=w-42)break;px--;}return px};
  const ls=fit(lead,Math.min(30,h*.24),650),as=fit(action,Math.min(50,h*.39),850);text(c,lead,x+w/2,y+h*.30,ls,'#f0f5f6',650,sans,'center');text(c,action,x+w/2,y+h*.72,as,'#fff',850,sans,'center');
 }else{
  const fs=h>=125?34:24,ds=h>=125?20:16;
  text(c,limit(c,title,w-42,fs,750),x+w/2,y+h*.32,fs,'#fff',750,sans,'center');
  const wrapped=String(prompt||'');text(c,limit(c,wrapped,w-34,ds,500),x+w/2,y+h*.72,ds,'#e1ecf1',500,sans,'center');
 }
}
function inspector(c,x,y,w,h,t,steps,accent){shadow(c,x,y,w,h,5,'#17191c','#3d4147');rect(c,x+1,y+1,w-2,18,4,'#24262a');text(c,'SCENE CHECKPOINTS',x+12,y+12,10,'#e0e9ef',700);steps.slice(0,4).forEach((v,i)=>{let yy=y+31+i*19,done=t>=v.at;glyph(c,'check',x+12,yy,done?'#a0ddbd':'#7b8792',.8);text(c,limit(c,v.label,w-27,10,600),x+24,yy,10,done?'#edf2f4':'#c5ced5',600)});}
function sourcePanel(c,x,y,w,h,img,tag='SOURCE'){
 // No editor banner, title bar, expand icon or overlay on supplied footage.
 glassShell(c,x,y,w,h,w>250?25:20);
 frameImage(c,img,x+6,y+6,w-12,h-12,14,'rgba(0,0,0,.74)');
}
function clock(t){const n=Math.floor(t),f=Math.floor((t-n)*FPS);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')+':'+String(f).padStart(2,'0')}
function metadataPanel(c,x,y,w,h,title,src,shots,t){rect(c,x,y,w,h,4,'#131519','#33363c',.65);rect(c,x+1,y+1,w-2,21,3,'#24262a');text(c,'SOURCE  /  PROPERTIES',x+9,y+11,9,'#c7cbd1',700,mono);let pairs=[['title',JSON.stringify(title)],['width',src.width+' px'],['height',src.height+' px'],['duration',src.duration.toFixed(2)+' s'],['cuts',String(shots.length)],['position',clock(t)],['aspect',(src.width/src.height).toFixed(3)],['frame',String(Math.floor(t*FPS)).padStart(4,'0')],['fit','contain']];pairs.forEach(([a,v],i)=>{const yy=y+33+i*15;if(yy>y+h-8)return;text(c,String(i+1).padStart(2,'0'),x+9,yy,9,'#636a76',500,mono);text(c,a+':',x+26,yy,10,'#c9a4df',500,mono);text(c,limit(c,v,w-105,10,500,mono),x+98,yy,10,i===0?'#a7d4ad':'#a9c8eb',500,mono)})}
function timeTrack(c,x,y,w,h,t,duration,thumbs,shots,accent){
 // One filmstrip and a clear playhead, rather than four tiny pseudo-tracks and row names.
 glassShell(c,x,y,w,h,20);
 const barX=x+14,barW=w-28,headY=y+19,stripY=y+35,stripH=h-49,p=clamp(t/duration);
 function simpleClock(v){const total=Math.max(0,Math.floor(v));return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0')}
 text(c,simpleClock(t),barX,headY,20,'#fff',700,mono);
 text(c,simpleClock(duration),x+w-14,headY,20,'#f2f6f8',700,mono,'right');
 const trackX=barX+90,trackW=Math.max(1,barW-180);
 rect(c,trackX,headY-2,trackW,4,2,'rgba(218,234,244,.18)');
 rect(c,trackX,headY-2,trackW*p,4,2,accent);
 const n=thumbs.length;
 if(n&&stripH>5){let tw=barW/n;thumbs.forEach((im,i)=>thumbImage(c,im,barX+i*tw,stripY,tw-3,stripH,5));}
 const px=barX+barW*p;
 line(c,px,stripY-5,px,stripY+stripH+4,'#e9faff',2.2);
}
function editorRail(c,x,y,w,h,thumbs){rect(c,x,y,w,h,3,'#141619','#36393e',.7);rect(c,x+1,y+1,w-2,20,3,'#24262a');text(c,'MEDIA BIN',x+9,y+11,9,'#d9dce0',700);const tw=(w-18)/4;for(let i=0;i<4;i++){thumbImage(c,thumbs[i*2],x+8+i*tw,y+28,tw-4,h-34,2)}}
function connectDot(c,x,y){c.save();c.shadowColor='#000';c.shadowBlur=7;rect(c,x-11,y-11,22,22,11,'#1d1f23','rgba(219,238,251,.35)');c.restore();line(c,x-4,y,x+4,y,'#dddfe2',1.5);line(c,x+1,y-3,x+4,y,'#dddfe2',1.2);line(c,x+1,y+3,x+4,y,'#dddfe2',1.2)}

function frameImage(c,img,x,y,w,h,r=8,fill='#090c10'){if(!img)return;const iw=img.width||img.videoWidth||img.naturalWidth,ih=img.height||img.videoHeight||img.naturalHeight;if(!iw||!ih)return;const s=Math.min(w/iw,h/ih),dw=iw*s,dh=ih*s;rect(c,x,y,w,h,r,fill);crop(c,x,y,w,h,Math.min(Math.max(r,8),w/2,h/2),()=>c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh))}
function thumbImage(c,img,x,y,w,h,r=3){if(!img)return;const iw=img.width||img.naturalWidth,ih=img.height||img.naturalHeight;if(!iw||!ih)return;const scale=Math.max(w/iw,h/ih),dw=iw*scale,dh=ih*scale;crop(c,x,y,w,h,r,()=>c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh))}
function intro(c,t,delay,fn,{dx=0,dy=10}={}){let p=ease((t-delay)/.50);if(p<=0)return;c.save();c.globalAlpha*=p;c.translate(dx*(1-p),dy*(1-p));fn();c.restore()}
function makeCanvas(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h})}
function normalize(source){if(!source||typeof source.drawAt!=='function')throw Error('Crew Skills source must provide synchronous drawAt(seconds).');return source}
function frameAt(source,t){return source.drawAt(clamp(t,0,Math.max(0,source.duration-1/FPS)))}
function snapshot(source,t){const image=frameAt(source,t),c=makeCanvas(256,Math.max(40,Math.round(256*(image.height||source.height)/(image.width||source.width))));c.getContext('2d').drawImage(image,0,0,c.width,c.height);return c}
function sourceSteps(duration,title){return [{at:0,label:'Source loaded'},{at:Math.min(.7,duration*.18),label:'Frame layout'},{at:Math.min(2,duration*.4),label:'Timing review'}]}

function pencilPreview(img){
 const iw=img.width||img.videoWidth||img.naturalWidth,ih=img.height||img.videoHeight||img.naturalHeight;
 const w=iw>ih?320:198,h=Math.max(70,Math.round(w*ih/iw)),p=makeCanvas(w,h),g=p.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,h);
 const pixels=g.getImageData(0,0,w,h),d=pixels.data,lum=new Float32Array(w*h);
 for(let j=0;j<lum.length;j++)lum[j]=d[j*4]*.299+d[j*4+1]*.587+d[j*4+2]*.114;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let j=y*w+x,k=j*4,edge=0;if(x>0&&x<w-1&&y>0&&y<h-1){let dx=lum[j+1]-lum[j-1],dy=lum[j+w]-lum[j-w];edge=clamp((Math.hypot(dx,dy)-6)/90)}
 let paper=244-5*Math.sin(x*72.32+y*31.91),soft=(255-lum[j])*.09,hatch=(x+y)%7===0&&lum[j]<85?10:0,q=paper-edge*136-soft-hatch;d[k]=q;d[k+1]=q-1;d[k+2]=q-5;d[k+3]=255;
 }g.putImageData(pixels,0,0);return p;
}
function funicularSketch(){
 const canvas=makeCanvas(540,960),g=canvas.getContext('2d'),ink='#69696a',faint='#aaa8a3';
 function stroke(x1,y1,x2,y2,k=ink,l=2){line(g,x1,y1,x2,y2,k,l);line(g,x1+1.5,y1-1,x2-1,y2+1,k+'80',.7)}
 function car(x,y,angle=0){g.save();g.translate(x,y);g.rotate(angle);rect(g,-60,-37,120,73,5,'#e3e1da',ink,2);rect(g,-48,-26,95,28,3,null,ink,1.5);for(let j=0;j<3;j++)stroke(-17+j*26,-26,-17+j*26,1,faint,1);stroke(-54,22,54,22);for(let n of [-38,38])rect(g,n-10,34,20,20,10,'#dedbd2',ink,1.5);g.restore()}
 function arrow(x,y,dx,dy){stroke(x,y,x+dx,y+dy,ink,2.4);let a=Math.atan2(dy,dx),ex=x+dx,ey=y+dy;stroke(ex,ey,ex-16*Math.cos(a-.5),ey-16*Math.sin(a-.5),ink,2);stroke(ex,ey,ex-16*Math.cos(a+.5),ey-16*Math.sin(a+.5),ink,2)}
 return {width:540,height:960,duration:14.4,ready:Promise.resolve(),drawAt(t){g.fillStyle='#f3f0e8';g.fillRect(0,0,540,960);const r=rnd(123);for(let i=0;i<1800;i++){g.fillStyle='rgba(80,72,60,.055)';g.fillRect(r()*540,r()*960,1+r(),1)}text(g,'FUNICULAR STUDY',28,50,19,ink,800,mono);text(g,'Story board  /  rail motion',28,78,13,faint,500,mono);stroke(28,105,512,105,faint,1.5);
 const act=Math.floor(t/3.6),p=clamp((t-act*3.6)/3.6);
 if(act===0){const pts=[[15,795],[80,690],[123,620],[186,535],[258,445],[339,344],[425,250],[520,204]];pts.forEach(([x,y],i)=>{if(i)stroke(...pts[i-1],x,y,faint,2)});for(let i=0;i<22;i++){let x=33+i*22,y=782-i*25;stroke(x-20,y-13,x+20,y+13,ink,2)}stroke(19,762,503,212,ink,3);stroke(40,791,524,241,ink,3);car(116+340*p,688-385*p,-.84);arrow(312,461,52,-61);
 }else if(act===1){rect(g,210,216,119,74,6,null,ink,2);g.beginPath();g.arc(270,253,28,0,Math.PI*2);g.strokeStyle=ink;g.lineWidth=2;g.stroke();stroke(244,252,125,690);stroke(296,252,410,690);for(let i=0;i<14;i++){stroke(125,301+i*30,125,317+i*30,faint,1);stroke(410,301+i*30,410,317+i*30,faint,1)}car(140,610-250*p,-Math.PI/2);car(400,345+250*p,Math.PI/2);arrow(87,540,0,-104);arrow(458,370,0,104);text(g,'ONE CABLE',270,175,17,ink,700,mono,'center');
 }else{stroke(230,210,230,420);stroke(310,210,310,420);stroke(230,420,137,535);stroke(310,420,403,535);stroke(137,535,137,663);stroke(403,535,403,663);stroke(137,663,230,790);stroke(403,663,310,790);stroke(230,790,230,865);stroke(310,790,310,865);for(let i=0;i<12;i++){stroke(115,522+i*13,159,522+i*13,faint,1);stroke(381,522+i*13,425,522+i*13,faint,1)}car(137,650-110*p,-Math.PI/2);car(403,540+110*p,Math.PI/2);arrow(75,620,0,-102);arrow(465,545,0,102);}
 text(g,['A car climbs the hillside','The cable links both cars','Two cars pass each other','The descending car balances the climb'][Math.min(act,3)],30,906,17,ink,700);return canvas}};
}

// Reusable film-local contract: source.drawAt(seconds) returns the original image/video frame. No pixel treatment is applied.
export const CREW_DEFAULT_CTA=Object.freeze({lead:"If you want to make videos like this,",action:"comment “CREW”"});
export function createCrewPresenter(canvas,settings,source,beforeSource=null){
 settings={...settings,cta:settings.cta===false?null:settings.cta??CREW_DEFAULT_CTA};
 const c=canvas.getContext('2d'),src=normalize(source),before=beforeSource?normalize(beforeSource):null,sketch=settings.sketchSource?normalize(settings.sketchSource):null,mode=settings.study==='minimal'?'showcase':settings.study||'stack',theme=settings.theme||crewSkillsStudies[mode]?.theme||'graphite',accent=settings.accent||'#84bdd8',duration=settings.duration||src.duration,title=settings.title||'Untitled cut',prompt=settings.prompt||'Present the supplied cut.',shots=(settings.shots||src.shots||[{at:0,label:'Source footage'}]).filter(s=>s.at<duration),steps=settings.steps||shots.slice(0,4).map(s=>({at:s.at,label:s.label}));let thumbs=[];const sideSources=(settings.sideSources||[]).slice(0,4).map(normalize);
 if(mode==='comparison'&&!before)throw Error('Before → After requires two separate supplied sources. Use Floating Stack for one video.');
 const ready=Promise.all([src.ready,before?.ready,sketch?.ready,...sideSources.map(s=>s.ready)]).then(()=>{thumbs=Array.from({length:8},(_,i)=>snapshot(src,Math.min(duration,src.duration)*(i+.5)/8));});


 return {ready,drawFrame(i){const t=clamp(i/FPS,0,duration),img=frameAt(src,t),isPortrait=(img.height||src.height)>(img.width||src.width);c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.clearRect(0,0,W,H);backdrop(c,theme,t,accent);
 prepareCrewGlass(c);
 const ts=clock(t),curThumb=thumbs[Math.min(thumbs.length-1,Math.floor(t/duration*thumbs.length))];
 c.save();if(settings.captionSafe===true){c.translate(95,5);c.scale(.735,.735)}c.translate(0,Math.sin(t*.52)*2);
 if(mode==='workspace'){
  intro(c,t,0,()=>commandStrip(c,109,90,502,91,title,prompt,t,settings.cta),{dy:-8});
  intro(c,t,.12,()=>{
   shadow(c,20,202,680,940,9,'#101216','#3d4148');rect(c,21,203,678,30,8,'#222428');text(c,'CREW STUDIO',35,217,11,'#dde0e4',800);text(c,'Media    Edit    Review',151,217,11,'#a7a9af',600);rect(c,606,209,80,17,4,'#294c3a');text(c,'Preview',646,217,10,'#b6e5cb',700,mono,'center');
   if(isPortrait){
    chrome(c,{x:289,y:239,w:401,h:731},img,'PROGRAM MONITOR',ts,accent);
    editorRail(c,30,239,251,114,thumbs);metadataPanel(c,30,360,251,190,title,src,shots,t);
    rect(c,30,558,251,410,4,'#141619','#34363b');rect(c,31,559,249,24,3,'#23252a');text(c,'SOURCE MONITOR',40,571,10,'#c6c9cf',700);frameImage(c,curThumb,40,593,230,365,2,'#0b0c0e');
   }else{
    chrome(c,{x:30,y:239,w:660,h:421},img,'PROGRAM MONITOR',ts,accent);
    editorRail(c,30,667,404,112,thumbs);metadataPanel(c,30,786,404,185,title,src,shots,t);
    rect(c,441,667,249,304,4,'#141619','#34363b');rect(c,442,668,247,24,3,'#23252a');text(c,'SOURCE MONITOR',452,680,10,'#c6c9cf',700);frameImage(c,curThumb,450,701,231,259,2,'#0b0c0e');
   }
   timeTrack(c,30,980,660,150,t,duration,thumbs,shots,accent);
  },{dy:12});
 }else if(mode==='stack'||mode==='comparison'){
  const compare=mode==='comparison',original=before?frameAt(before,t):sketch?frameAt(sketch,t):pencilPreview(img),smallLabel=before?'BEFORE':'SKETCH';
  intro(c,t,0,()=>commandStrip(c,38,66,644,144,title,prompt,t,settings.cta),{dy:-6});
  const breakdown=!compare&&settings.breakdown?.cards?.length?settings.breakdown:null;
  if(isPortrait){
   if(breakdown)intro(c,t,.22,()=>{c.save();c.translate(27,416);c.rotate(-.018);drawCrewBreakdown(c,{x:0,y:0,w:224,h:406},breakdown,t,{glass:glassShell,accent,sketch:original,styleBox:{x:0,y:-165,w:224,h:700}});c.restore()},{dx:-10});else intro(c,t,.22,()=>{c.save();c.translate(27,416);c.rotate(-.018);sourcePanel(c,0,0,224,406,original,smallLabel);c.restore()},{dx:-10});
   intro(c,t,.34,()=>sourcePanel(c,265,246,423,754,img,compare?'AFTER':'OUTPUT'),{dx:10,dy:7});
   if(compare)intro(c,t,.41,()=>{text(c,'BEFORE',139,401,13,'#e8eef3',700,mono,'center');text(c,'AFTER',476,231,13,'#e8eef3',700,mono,'center')},{dy:0});
   intro(c,t,.48,()=>timeTrack(c,32,1031,656,110,t,duration,thumbs,shots,accent),{dy:7});
  }else{
   if(breakdown)intro(c,t,.22,()=>{c.save();c.translate(33,351);c.rotate(-.035);drawCrewBreakdown(c,{x:0,y:0,w:282,h:194},breakdown,t,{glass:glassShell,accent,sketch:original,styleBox:{x:0,y:-105,w:650,h:286}});c.restore()},{dx:-10});else intro(c,t,.22,()=>{c.save();c.translate(33,351);c.rotate(-.035);sourcePanel(c,0,0,282,194,original,smallLabel);c.restore()},{dx:-10});
   intro(c,t,.34,()=>sourcePanel(c,48,569,624,380,img,compare?'AFTER':'OUTPUT'),{dx:10});
   intro(c,t,.42,()=>connectDot(c,318,550),{dy:0});
   intro(c,t,.48,()=>timeTrack(c,32,978,656,151,t,duration,thumbs,shots,accent),{dy:7});
  }
 }else if(mode==='showcase'){
  // Reference #8: five staggered preview cards fan out around a larger moving source.
  // Side cards are continuously playing, time-stamped offset previews, never fake before/after outputs.
  const light=theme==='white'||theme==='dusk',fg=light?'#18283f':'#eef3fa',mainW=isPortrait?310:490,mainH=isPortrait?576:303,mainY=isPortrait?426:527,
    titleText=String(title),words=titleText.split(/\s+/),split=Math.ceil(words.length/2),first=words.slice(0,split).join(' '),second=words.slice(split).join(' ');
  intro(c,t,0,()=>commandStrip(c,110,95,500,94,title,prompt,t,settings.cta),{dy:-9});
  intro(c,t,.12,()=>{text(c,'CREW  /  FEATURED CUT',360,246,13,fg,700,mono,'center');c.save();c.translate(360,296);c.scale(.78,1);text(c,limit(c,first,820,64,800,'Arial Narrow,Arial,sans-serif'),0,0,64,fg,800,'Arial Narrow,Arial,sans-serif','center');if(second)text(c,limit(c,second,820,60,800,'Arial Narrow,Arial,sans-serif'),0,64,60,fg,800,'Arial Narrow,Arial,sans-serif','center');c.restore()},{dy:10});
  const offsets=[{cx:48,y:570,w:144,h:isPortrait?270:160,rot:-.13,index:0},{cx:150,y:498,w:186,h:isPortrait?350:196,rot:-.06,index:2},{cx:672,y:570,w:144,h:isPortrait?270:160,rot:.13,index:7},{cx:570,y:498,w:186,h:isPortrait?350:196,rot:.06,index:5}];
  for(const [j,q] of offsets.entries()){const side=sideSources[j]||src,span=Math.max(1/FPS,side.duration),mark=sideSources[j]?t%span:(t+span*(q.index+.5)/8)%span;intro(c,t,.22+Math.abs(q.cx-360)*.00025,()=>{c.save();const spread=ease((t-.26)/.72);c.translate(lerp(360,q.cx,spread),q.y+q.h/2);c.rotate(q.rot*spread);let w=q.w,h=q.h;sourcePanel(c,-w/2,-h/2,w,h,frameAt(side,mark),(sideSources[j]?'CLIP '+(j+2)+'  ':'PREVIEW  ')+clock(mark));c.restore()},{dy:0})}
  intro(c,t,.39,()=>{sourcePanel(c,(W-mainW)/2,mainY,mainW,mainH,frameAt(src,t),'PLAYING  '+ts);}, {dy:14});
  intro(c,t,.55,()=>{const x=74,y=1040,w=572,h=89;shadow(c,x,y,w,h,8,'#151619','#454952');text(c,ts+' / '+clock(duration),x+w-16,y+16,13,'#e1eef6',600,mono,'right');let current=shots.filter(s=>s.at<=t).at(-1);text(c,limit(c,current?.label||title,w-34,17,700),x+13,y+46,17,'#e8e9ed',700);rect(c,x+13,y+68,w-26,5,2,'#3b3f46');rect(c,x+13,y+68,(w-26)*clamp(t/duration),5,2,accent)},{dy:8})
 }else{throw Error('Unknown Crew Skills mode: '+mode)}
 c.restore();
 }};
}

// Explicitly authored draft sample for the paired lighthouse demonstration only; never generated from user footage.
function lighthouseDraft(){const canvas=makeCanvas(540,960),c=canvas.getContext('2d');return {width:540,height:960,duration:14.4,ready:Promise.resolve(),drawAt(t){c.fillStyle='#eeeae2';c.fillRect(0,0,540,960);const g=rnd(81);for(let i=0;i<2300;i++){c.fillStyle='rgba(80,70,50,.03)';c.fillRect(g()*540,g()*960,1,1)}text(c,'LIGHTHOUSE STUDY',36,50,21,'#3c4145',800,mono);text(c,'Storyboard • authored demo',36,86,14,'#727b80',600,mono);line(c,30,112,510,112,'#939a99',1.5);let act=t<3.6?0:t<7?1:2;if(act===0){c.strokeStyle='#49565f';c.lineWidth=4;c.beginPath();c.moveTo(0,715);c.quadraticCurveTo(140,685,220,727);c.quadraticCurveTo(340,749,540,708);c.stroke();poly(c,[[180,720],[240,330],[302,330],[365,720]],'#c4c0b5');rect(c,230,260,82,78,0,'#cdd2d0','#5c6266',3);poly(c,[[214,260],[271,209],[330,260]],'#7b8283');for(let k=0;k<5;k++)line(c,242,283+k*10,302,280+k*12,'#8b9090',1);c.save();c.globalAlpha=.22+Math.sin(t*3)*.08;poly(c,[[312,291],[540,175],[540,401]],'#686f72');c.restore();}else if(act===1){rect(c,115,225,310,400,10,'#d1cfc4','#545d63',3);for(let i=0;i<9;i++){c.strokeStyle='#69767b';c.lineWidth=3;c.beginPath();c.ellipse(270,425,22+i*15,115+i*8,0,0,Math.PI*2);c.stroke()}line(c,270,425,505,360,'#757d80',4);}else{for(let i=0;i<3;i++){const x=95+i*172;rect(c,x,380,118,152,10,'#d4d1c7','#545d63',2);let on=i<2&&Math.floor(t*2)%3!==2;rect(c,x+34,411,50,72,4,on?'#8c969b':'#bab9af','#747d80',2);text(c,i<2?'FLASH':'PAUSE',x+59,563,15,'#49545b',700,mono,'center')}}text(c,['01 / LOCATE THE BEACON','02 / SHOW THE LENS','03 / READ THE FLASHES'][act],36,822,18,'#4a545b',800,mono);line(c,36,861,504,861,'#80888a');return canvas}}}
// Built-in sample footage comes from existing original VideoHub artwork. Actual film use passes sources explicitly.
async function demoSource(study){
 const vox=await import('/api/studio/vox/scene.mjs'),glass=study==='workspace'?await import('/api/studio/glass-edit/scene.mjs'):null;
 let s,scene,canvas,offset=0;if(study==='workspace'){s=glass.glassEditDemo;canvas=makeCanvas(1280,720);scene=glass.createGlassEditScene(canvas,{...s,width:1280,height:720});offset=1.1}else{s=study==='stack'?vox.voxFunicular:study==='showcase'?vox.voxCyanotype:vox.voxCollage;canvas=makeCanvas(540,960);scene=vox.createVoxScene(canvas,s)}
 await scene.ready;let at=0;const shots=(s.shots||[]).map(shot=>{const out={at:at-offset,label:shot.name||'Scene'};at+=shot.frames/s.fps;return out}).filter(x=>x.at>=0);if(!shots.length||shots[0].at>0)shots.unshift({at:0,label:'Opening'});
 return {width:canvas.width,height:canvas.height,duration:s.durationInFrames/s.fps-offset,shots,ready:Promise.resolve(),drawAt(t){scene.drawFrame(Math.min(s.durationInFrames-1,Math.floor((t+offset)*s.fps)));return canvas}}
}
export function createCrewSkillsScene(canvas,settings){
 let presenter;const ready=(async()=>{const source=settings.source||await demoSource(settings.study==='minimal'?'showcase':settings.study),before=settings.beforeSource||(settings.study==='comparison'&&!settings.source?lighthouseDraft():null);presenter=createCrewPresenter(canvas,{...settings,sketchSource:settings.sketchSource||(!settings.source&&settings.study==='stack'?funicularSketch():null),beforeName:settings.beforeName||(!settings.source?'Authored storyboard':'Original'),afterName:settings.afterName||(!settings.source?'Original VideoHub cut':'Finished')},source,before);await presenter.ready})();return {ready,drawFrame(i){if(presenter)presenter.drawFrame(i)}}
}
// Film-local deterministic frame input (preflight with prepare-footage.cjs). Only decode short, size-bounded sequences.
export async function loadCrewFrameSource(manifestUrl){const manifest=await fetch(manifestUrl).then(r=>{if(!r.ok)throw Error('Cannot load crew footage manifest');return r.json()});const base=new URL('.',manifestUrl);if(manifest.width*manifest.height*manifest.files.length>180e6)throw Error('Frame source exceeds the short-scene budget; trim the clip or set a smaller presentation resolution.');const frames=await Promise.all(manifest.files.map(f=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Missing frame '+f));img.src=new URL(f,base).href})));return {width:manifest.width,height:manifest.height,duration:manifest.duration,ready:Promise.resolve(),drawAt(t){return frames[Math.max(0,Math.min(frames.length-1,Math.floor(t*manifest.fps)))]}}}
