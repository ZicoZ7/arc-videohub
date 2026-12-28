// Source-derived, deterministic Crew Skills analysis carousel. Never modifies source or sketch.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const PAUSE=5, TRANSITION=.38, FONT='Arial,sans-serif';
export async function loadCrewBreakdown(url){
 const manifest=await fetch(url).then(r=>{if(!r.ok)throw Error('Crew breakdown manifest not found');return r.json()});
 if(!Array.isArray(manifest.cards)||!manifest.cards.length)throw Error('Crew breakdown requires reviewed source categories.');
 const cards=await Promise.all(manifest.cards.map(async card=>({...card,items:await Promise.all(card.items.slice(0,8).map(async item=>{
  const image=new Image();image.src=new URL(item.file,new URL('.',url)).href;await image.decode();return {...item,image};
 }))})));
 return {...manifest,cards};
}
export function crewBreakdownState(t,count){const safe=Math.max(0,t),slot=Math.floor(safe/PAUSE),phase=safe-slot*PAUSE;return {index:slot%count,previous:(slot+count-1)%count,phase,transition:slot===0?1:ease(phase/TRANSITION)}}
function txt(c,s,x,y,px,color='#f2f5f8',weight=700,align='left',max=1e4){c.font=`${weight} ${px}px ${FONT}`;while(px>11&&c.measureText(s).width>max){px--;c.font=`${weight} ${px}px ${FONT}`};c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}
function fit(c,img,x,y,w,h){const scale=Math.min(w/(img.naturalWidth||img.width),h/(img.naturalHeight||img.height)),ww=(img.naturalWidth||img.width)*scale,hh=(img.naturalHeight||img.height)*scale;c.drawImage(img,x+(w-ww)/2,y+(h-hh)/2,ww,hh)}
// Each visual asset is an independent glass card. Entrances are serial, never a group pop.
const STAGGER=.30, ENTER=.25, EXIT=.17;
export function crewBreakdownItems(card,t){if(card.id==='styles')return card.items.slice(0,8);if(card.id==='characters')return card.items.slice(0,4);const eligible=card.items.filter(i=>(i.revealAt??0)<=t+1e-8);return card.id==='objects'?eligible.slice(-4):card.id==='camera'?eligible.slice(0,6):eligible.slice(0,4)}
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
export function drawCrewBreakdown(c,b,breakdown,t,{glass,accent='#9aceef',sketch=null,styleBox=null}={}){
 const cards=breakdown?.cards;if(!cards?.length)return;const s=crewBreakdownState(t,cards.length),bounds=card=>card.id==='styles'&&styleBox?styleBox:b,slotStart=Math.floor(Math.max(0,t)/PAUSE)*PAUSE;
 const old=slotStart>0&&s.phase<EXIT,shown=cards[old?s.previous:s.index],heading=shown.id==='storyline'?'STORYBOARD':shown.title;
 const titleBox=bounds(shown);txt(c,heading,titleBox.x+titleBox.w/2,titleBox.y-18,17,'#fff',750,'center',titleBox.w);
 // Outgoing cards fade/translate individually as a category changes. The new cards have their own outer frames and enter in order.
 if(old){const gone=ease(s.phase/EXIT);c.save();c.globalAlpha=1-gone;c.translate(0,-8*gone);const pb=bounds(cards[s.previous]);cardContent(c,cards[s.previous],pb.x,pb.y,pb.w,pb.h,slotStart-PAUSE,PAUSE,glass,sketch);c.restore()}
 const incomingPhase=slotStart===0?s.phase:s.phase-EXIT;if(incomingPhase>=0){const cb=bounds(cards[s.index]);cardContent(c,cards[s.index],cb.x,cb.y,cb.w,cb.h,slotStart,incomingPhase,glass,sketch)}
}
