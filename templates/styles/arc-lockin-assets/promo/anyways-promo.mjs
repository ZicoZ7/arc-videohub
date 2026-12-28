// Opt-in fixed recorded outro. Everything is relative to the original film end.
// Exact source WAV, locally measured word alignment, and original Arc art only.
import {drawArcBubble,prepareArcAssets} from '../assets.mjs';
export const ANYWAYS_ARC_PROMO=Object.freeze({id:'anyways-arc-promo',duration:6.07,ctaStart:3.36,speech:'Hmm. Anyways, if you want to stay healthy and lock in,',cta:'Download the app at arclockin.com.',audioURL:new URL('./anyways-arc-promo.wav',import.meta.url),bannerURL:new URL('./arc-lockin-banner.webp',import.meta.url),words:Object.freeze([[.13,.44,'Hmm.'],[1,1.29,'Anyways,'],[1.38,1.42,'if'],[1.49,1.59,'you'],[1.59,1.76,'want'],[1.76,1.81,'to'],[1.85,2.01,'stay'],[2.01,2.36,'healthy'],[2.36,2.43,'and'],[2.44,2.94,'lock'],[2.94,3.1,'in,'],[3.36,4.03,'Download'],[4.03,4.23,'the'],[4.35,4.5,'app'],[4.54,4.57,'at'],[4.75,5.90,'arclockin.com.']].map(Object.freeze))});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function anywaysPromoPlan(start=0){if(!Number.isFinite(start)||start<0)throw Error('Promo start must be a nonnegative film time.');const p=ANYWAYS_ARC_PROMO;return {id:p.id,start,end:start+p.duration,duration:p.duration,bubble:[start,start+p.ctaStart],cta:[start+p.ctaStart,start+p.duration],words:p.words.map(([a,b,w])=>[start+a,start+b,w]),suppressVisibleCC:[start,start+p.duration]};}
export function anywaysPromoPhase(t){return t<0||t>=ANYWAYS_ARC_PROMO.duration?'off':t<ANYWAYS_ARC_PROMO.ctaStart?'bubble':'banner'}
export function anywaysPromoVisibleChars(t){let count=0;for(const [a,b,w] of ANYWAYS_ARC_PROMO.words){if(a>=ANYWAYS_ARC_PROMO.ctaStart||t<a)break;const sep=count?1:0;count+=sep+Math.min(w.length,Math.floor(clamp((t-a)/Math.max(.001,b-a))*w.length+1e-8));if(t<b)break;}return count;}
let prepared;
export function prepareAnywaysArcPromo(){return prepared??=(async()=>{await prepareArcAssets();const banner=new Image();banner.src=ANYWAYS_ARC_PROMO.bannerURL.href;await banner.decode();return {banner};})();}
// Context MUST already contain the continuing real film shot. No backdrop or charts drawn here.
// Optionally supply per-style official CTA composition via drawBanner(c,banner,elapsed,layout).
export function drawAnywaysArcPromo(c,t,opts={}){const phase=anywaysPromoPhase(t);if(phase==='off')return phase;const {banner,width=c.canvas.width,height=c.canvas.height,costume='blueSport',labelColor='#ffffff',drawBanner}=opts;const s=opts.scale??Math.min(width*.90/312,height*.45/110);const x=opts.x??(width-312*s)/2,y=opts.y??height*.12;
 if(phase==='bubble'){c.save();c.translate(x,y);c.scale(s,s);drawArcBubble(c,0,0,312,ANYWAYS_ARC_PROMO.speech,{t,face:opts.face??'sly',move:'nod',costume,revealDuration:.20,labelColor,visibleChars:anywaysPromoVisibleChars(t)});c.restore();return phase;}
 if(!banner||!banner.width||!banner.height)throw Error('Await prepareAnywaysArcPromo() before drawing CTA.');
 if(drawBanner){drawBanner(c,banner,t-ANYWAYS_ARC_PROMO.ctaStart,{width,height});return phase;}
 const ww=Math.min(width*.91,height*.50*banner.width/banner.height),hh=ww*banner.height/banner.width,bx=(width-ww)/2,by=opts.bannerY??height*.06;
 c.save();c.drawImage(banner,bx,by,ww,hh);const font=Math.min(width*.046,height*.04),plateW=Math.min(ww,font*14),plateH=font*1.7,py=by+hh+font*.50;c.fillStyle='#27343c';c.beginPath();c.roundRect((width-plateW)/2,py,plateW,plateH,font*.28);c.fill();c.fillStyle='#fff';c.font=`800 ${font}px Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('arclockin.com',width/2,py+plateH/2);c.restore();return phase;
}
