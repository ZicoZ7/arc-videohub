
/** Gym Explainer uses the Paper Systems card and cue grammar.
 * Timing is derived from the film clock, so scrubbing and out-of-order renders agree.
 * The caller supplies the existing fill and text colors. */
export const paperCue=(seconds,delay=0,duration=.24)=>{
 const u=Math.max(0,Math.min(1,(seconds-delay)/duration));return u*u*(3-2*u);
};
export function paperCard(g,x,y,w,h,{fill='#f2e9d0',edge='#b69b77',stitch='#9e8462',r=7,unit=1}={}){
 const shape=(i,d=0)=>{g.beginPath();g.roundRect(x+i,y+i+d,w-2*i,h-2*i,Math.max(1,r-i));};
 g.save();g.shadowColor='rgba(55,31,9,.21)';g.shadowOffsetY=2*unit;g.shadowBlur=3*unit;
 shape(0);g.fillStyle=fill;g.fill();g.shadowColor='transparent';g.shadowOffsetY=g.shadowBlur=0;
 shape(.7*unit);g.strokeStyle=edge;g.lineWidth=1.2*unit;g.stroke();
 shape(3.4*unit);g.setLineDash([3.4*unit,2.5*unit]);g.strokeStyle=stitch;g.lineWidth=1.1*unit;g.stroke();g.restore();
}
export function paperEnter(g,progress,paint,{x=0,y=12}={}){
 if(progress<=0)return false;
 g.save();g.translate((1-progress)*x,(1-progress)*y);g.globalAlpha*=progress;paint();g.restore();return true;
}
export function paperLeader(g,points,progress,color='#b74d2f',{width=4,backing='#fff2d8',dash=[5,4]}={}){
 if(progress<=0||points.length<2)return;
 const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
 const total=lengths.reduce((a,b)=>a+b,0);let remaining=total*Math.min(1,progress);
 g.save();g.lineWidth=width;g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...points[0]);
 for(const [i,len] of lengths.entries()){if(len<.001)continue;const q=Math.min(1,remaining/len);g.lineTo(points[i][0]+(points[i+1][0]-points[i][0])*q,points[i][1]+(points[i+1][1]-points[i][1])*q);remaining-=len;if(q<1||remaining<=0)break;}
 if(backing){g.strokeStyle=backing;g.lineWidth=width+3;g.stroke();}g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=width;g.stroke();g.restore();
}

/** A single crop per exercise case; don't lay one moving render on top of the other. */
export function paperPane(g,x,y,w,h,draw,{fill='#f2e9d0',edge='#b69b77',inset=7,r=13}={}){
 paperCard(g,x,y,w,h,{fill,edge,r,unit:1.4});
 g.save();g.beginPath();g.roundRect(x+inset,y+inset,w-2*inset,h-2*inset,Math.max(2,r-inset));g.clip();draw();g.restore();
}
export function paperTicks(g,x,y,count,age,{ink='#b74d2f',span=114,step=.052}={}){
 count=Math.max(0,Math.min(80,Math.floor(count)));
 const gap=Math.min(14,span/Math.max(1,count)),s=Math.min(7,gap*.65);
 for(let i=0;i<count;i++){
  const f=paperCue(age,i*step,.15);if(!f)continue;g.save();g.globalAlpha*=f;
  const px=x+i*gap,py=y+8*(1-f);
  g.fillStyle=ink;g.fillRect(px,py,s,s);g.restore();
 }
}

/** Warm Paper Systems plate for full-screen graphic beats, independent from the 3D stage. */
export function paperStock(g,w,h,grain){
 const base=g.createLinearGradient(0,0,w,h);base.addColorStop(0,'#f5e6bf');base.addColorStop(.63,'#eadbbc');base.addColorStop(1,'#d4bd91');
 g.fillStyle=base;g.fillRect(0,0,w,h);
 if(grain){g.fillStyle=grain;g.fillRect(0,0,w,h);}
}
/** An explicitly requested end CTA uses the same card language as the rest of the film. */
export function paperBanner(g,image,width,height,age,{url='',ink='#26323b'}={}){
 const x=34,y=254,w=width-68,inset=14,artW=w-inset*2;
 const artH=artW*image.naturalHeight/image.naturalWidth,h=artH+inset*2+(url?62:0);
 if(y+h+18>=height*.69)throw Error('Paper banner overlaps the caption lane');
 const u=paperCue(age,0,7/30);
 return paperEnter(g,u,()=>{
  paperCard(g,x,y,w,h,{fill:'#f2e9d0',edge:'#9d805b',stitch:'#9e8462',r:12,unit:1.6});
  g.drawImage(image,x+inset,y+inset,artW,artH);
  if(url){g.font='800 35px Arial';g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.fillText(url,width/2,y+h-39,w-40);}
 },{x:0,y:14});
}
