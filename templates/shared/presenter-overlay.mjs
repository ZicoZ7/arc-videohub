/** Optional transparent, scene-preserving presenter inset.
 * Cue times are absolute seconds; no auto-cycling, no audio generation.
 */
import {drawDiagramPerson,resolveDiagramCharacter} from '../styles/diagram-motion/characters.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
export const presenterGestures=Object.freeze(['rest','explain','point-left','point-right','count','think','emphasis']);
export function presenterCueState(cues,t,{width=720,height=1280,bottomInset=0,protectedRects=[],defaultAnchor='center'}={}){
 const cue=cues.find(c=>t>=c.start&&t<c.end);if(!cue)return null;
 const enter=Math.min(cue.enter??.18,(cue.end-cue.start)/3),exit=Math.min(cue.exit??.16,(cue.end-cue.start)/3),age=t-cue.start,remaining=cue.end-t;
 const p=Math.min(ease(age/Math.max(.001,enter)),ease(remaining/Math.max(.001,exit)));
 const requested=Math.min(width*.65,width*(cue.widthFraction??.56)),inset=Math.max(0,cue.bottomInset??bottomInset);
 const preferred=cue.anchor??defaultAnchor,anchors=[preferred,...['center','right','left'].filter(a=>a!==preferred)];
 const rectFor=(a,w)=>{const h=Math.min(height*.37,w/(cue.aspect??1.38));return{x:a==='left'?width*.022:a==='right'?width-w-width*.022:(width-w)/2,y:height-inset-h,w,h,anchor:a};};
 const reserved=[...protectedRects,...(cue.protectedRects??[])];
 let placement=null;for(const w of [requested,requested*.90,requested*.80,Math.min(requested,width*.40)]){placement=anchors.map(a=>rectFor(a,w)).find(r=>!reserved.some(q=>overlap(r,q)>r.w*r.h*.045));if(placement)break;}if(!placement)return null;
 const gesture=(cue.gestures??[]).filter(g=>g.at<=t).at(-1)??{name:cue.gesture??'explain',at:cue.start};
 const earlier=(cue.gestures??[]).filter(g=>g.at<gesture.at).at(-1)??{name:cue.gesture??'rest'};
 const delivery=(cue.delivery??[]).filter(b=>b.at<=t).at(-1)??{};
 const prevDelivery=(cue.delivery??[]).filter(b=>b.at<(delivery.at??cue.start)).at(-1)??{};
 const deliveryMix=ease((t-(delivery.at??cue.start))/.16);
 const accents=(cue.accents??[]).map(a=>{const dt=t-a.at;const p=dt<0?ease((dt+.065)/.065):1-ease(dt/.20);return {side:a.side??'both',strength:p*(a.strength??1)};}).filter(a=>a.strength>.001);
 const expression=delivery.expression??cue.expression??'default';
 return {cue,age,p,gesture:gesture.name,previousGesture:earlier.name,gestureMix:ease((t-gesture.at)/.14),delivery,prevDelivery,deliveryMix,expression,accents,rect:placement,dy:(1-p)*placement.h*.76,alpha:p};
}
export function presenterSpeech(words,t,cue){
 let mouth=0,round=0,wide=0,word='',viseme='closed';
 for(const [a,b,w] of words??[]){if(t<a||t>b||b<cue.start||a>=cue.end)continue;const u=clamp((t-a)/Math.max(.025,b-a)),raw=w.toLowerCase().replace(/[^a-z']/g,'');word=w;
 const vowels=raw.match(/[aeiouy]+/g)??['a'];const v=vowels[Math.min(vowels.length-1,Math.floor(u*vowels.length))];
 const syllables=Math.max(1,Math.min(4,vowels.length));const phase=Math.min(.999,u*syllables%1);let aperture=.25+.75*Math.sin(Math.PI*phase);
 const closed=/^[mbp]/.test(raw)&&u<.16||/[mbp]$/.test(raw)&&u>.87;
 if(closed){aperture=0;viseme='closed';}else{round=/[ou]/.test(v)?.88:.12;wide=/[ei]/.test(v)?.9:.20;viseme=round>.7?'round':wide>.7?'wide':'open';}
 mouth=clamp(aperture*ease(u/.075)*ease((1-u)/.075));break;}
 let blink=0;for(const s of cue.blinks??[]){if(Math.abs(t-s)<.095)blink=Math.max(blink,1-Math.abs(t-s)/.095);}
 return {mouth,round,wide,blink,word,viseme};
}
export function createPresenterOverlay({cues=[],words=[],renderer,defaultAnchor='center',bottomInset=0}={}){
 if(!renderer?.draw)throw new Error('Presenter requires a cutout renderer.');
 const sorted=[...cues].sort((a,b)=>a.start-b.start);for(let i=0;i<sorted.length;i++){const c=sorted[i];if(!(c.end>c.start)||i&&c.start<sorted[i-1].end)throw new Error('Presenter cues must be explicit, non-overlapping intervals.');}
 return {draw(ctx,t,opts={}){const width=opts.width??ctx.canvas.width,height=opts.height??ctx.canvas.height;
 const state=presenterCueState(sorted,t,{width,height,defaultAnchor,bottomInset,...opts});if(!state||state.p<=0)return null;
 const {rect,dy,alpha}=state;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(rect.x,rect.y,rect.w,rect.h);ctx.clip();ctx.globalAlpha=alpha;
 renderer.draw(ctx,{...state,speech:presenterSpeech(words,t,state.cue),t,rect:{...rect,y:rect.y+dy}});ctx.restore();return state;},
 dispose(){renderer.dispose?.();}};
}
const armPose={
 rest:[[-1,-85,206,'grip'],[1,85,206,'grip']],
 explain:[[-1,-141,139,'grip'],[1,136,141,'grip']],
 'point-left':[[-1,-153,81,'point'],[1,80,199,'grip']],
 'point-right':[[-1,-80,199,'grip'],[1,153,81,'point']],
 count:[[-1,-112,78,'point'],[1,82,202,'grip']],
 think:[[-1,-65,100,'grip'],[1,80,198,'grip']],
 emphasis:[[-1,-115,103,'grip'],[1,115,103,'grip']]
};
export function createIllustratedPresenter(spec){resolveDiagramCharacter(spec);return {draw(ctx,s){
 const a=armPose[s.previousGesture]??armPose.rest,b=armPose[s.gesture]??armPose.explain,u=s.gestureMix;
 const arms=b.map((d,i)=>[d[0],mix(a[i][1],d[1],u),mix(a[i][2],d[2],u),d[3]]);
 const scale=Math.min(s.rect.h/305,s.rect.w/345);
 drawDiagramPerson(ctx,spec,s.rect.x+s.rect.w*.5,s.rect.y+s.rect.h-210*scale,scale,{arms,expression:({default:'calm',wideEyed:'curious',smirk:'relieved',sly:'relieved',annoyed:'unsure',unimpressed:'unsure',pleased:'delighted'}[s.expression]??s.expression??'calm'),glance:s.cue.glance??0,blink:s.speech.blink,speechOpen:s.speech.mouth,speechRound:s.speech.round,open:1+s.speech.mouth*.4,tilt:(s.gesture==='think'?.09:0)*u,shortNeck:true});
 }};}
