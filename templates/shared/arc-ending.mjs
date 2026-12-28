// Arc LockIn shared end slate; source banner is supplied brand art.
// App banner is contained at its true aspect. All timing and lettering draw in the frame.
const S=(a,b,x)=>{const p=Math.max(0,Math.min(1,(x-a)/(b-a)));return p*p*(3-2*p)};
export const ARC_STORY_END=1101, ARC_CTA_START=1160, ARC_FINAL=1260;
export function makeArcEnding(url=new URL('./arc-banner.webp',document.baseURI).href) {
 const banner=new Image();
 const ready=new Promise((resolve,reject)=>{banner.onload=resolve;banner.onerror=()=>reject(Error('Official Arc banner could not load'));});
 banner.src=url;
 function draw(g,w,h,frame){
  if(frame<ARC_STORY_END)return false;
  const t=frame/30,wide=w/h>1.25,k=wide?h/830:w/720;
  g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,w,h);
  g.textAlign='center';g.textBaseline='middle';
  if(frame<ARC_CTA_START){
   const y=h*.5;
   const text=(value,size,target,c,from)=>{const q=S(from,from+.36,t);g.globalAlpha=q;g.font='800 '+(size*k)+'px Arial';g.fillStyle=c;g.fillText(value,w*.5,target+13*k*(1-q));};
   text('Stay healthy',55,y-47*k,'#f3eadc',36.70);
   text('and locked in.',62,y+25*k,'#f3eadc',37.00);
   const u=S(37.30,37.87,t);
   g.globalAlpha=u;g.fillStyle='#bba887';g.fillRect(w*.5-35*k*u,y+83*k,70*k*u,2*k);
  }else{
   const q=S(38.6667,39.15,t),p=S(38.70,39.18,t);
   if(banner.complete&&banner.naturalWidth){
    const bw=wide?Math.min(w*.74,h*.57*banner.naturalWidth/banner.naturalHeight):w*.98,
          bh=bw*banner.naturalHeight/banner.naturalWidth;
    g.globalAlpha=q;g.drawImage(banner,(w-bw)/2,h*(wide?.13:.29)+8*k*(1-q),bw,bh);
   }
   g.globalAlpha=p;
   g.font='400 '+(31*k)+'px Arial';g.fillStyle='#f0e8db';g.fillText('Download the app at',w/2,h*(wide?.765:.645)+6*k*(1-p));
   g.font='800 '+(54*k)+'px Arial';g.fillStyle='#fff6e5';g.fillText('arclockin.com',w/2,h*(wide?.835:.704)+6*k*(1-p));
  }
  g.restore();return true;
 }
 return {ready,draw};
}

