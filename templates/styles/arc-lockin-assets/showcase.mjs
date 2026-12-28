import {showcasePlan,showcaseTopic,SHOWCASE_TOPICS} from './showcase-plan.mjs';
import {createHomeFocusSurface} from './home-focus-studies.mjs';
import {createArenaSurface} from './arena-studies.mjs';
import {createGpsSurface} from './gps-studies.mjs';
import {loadNativeChart,drawFloatingArc} from './assets.mjs';
import {chartCatalog} from './chart-catalog.mjs';
export {showcasePlan,showcaseTopic,SHOWCASE_TOPICS};
function createSurface(id,mode,base){
 if(id==='home-page'||id==='lockin-time')return createHomeFocusSurface(id,{cardMode:mode});
 if(id.startsWith('gps-'))return createGpsSurface(id,{cardMode:mode});
 if(id.startsWith('chart:')){
  const entry=chartCatalog.find(e=>e.id===id.slice(6));let chart;const ready=loadNativeChart(entry,base).then(v=>{chart=v});
  return {ready,draw(){return chart.draw(0,{cardMode:mode});}};
 }
 return createArenaSurface(id,{cardMode:mode});
}
export function createArcShowcase(topicOrStory,duration,{cardMode='solid',includeProgress=true,base=new URL('.',import.meta.url)}={}){
 const plan=showcasePlan(topicOrStory,duration,{includeProgress});
 const surfaces=new Map(plan.map(x=>[x.id,createSurface(x.id,cardMode,base)]));
 const ready=Promise.all([...surfaces.values()].map(x=>x.ready));
 return {plan,ready,draw(c,t,{x=360,y=740,width=460,maxHeight=810,yaw=0,opacity=1}={}){
  const cue=plan.find(a=>t>=a.start&&t<a.end);if(!cue)return null;
  const dt=t-cue.start,span=cue.end-cue.start;
  // Timing stays deterministic and native; no time-lapse of the focus clock.
  let native=cue.id==='home-page'?4.3+dt:dt;
  if(cue.id==='arena-scroll')native=.25+dt*(span<4?1.65:1.1);
  if(cue.id==='workout-checklist')native=dt*(span<4?1.5:1);
  if(cue.id.startsWith('gps-')&&!cue.id.startsWith('gps-share'))native=1+dt*(span<4?1.7:1);
  const frame=surfaces.get(cue.id).draw(native),w=Math.min(width,maxHeight*frame.width/frame.height);
  drawFloatingArc(c,frame,{x,y,width:w,t:dt,enter:Math.min(.62,span*.26),exitAt:span-Math.min(.30,span*.15),exit:Math.min(.30,span*.15),yaw,opacity,unfold:true});
  return {id:cue.id,width:w,height:w*frame.height/frame.width};
 }};
}
export const showcaseStudies=Object.fromEntries(Object.keys(SHOWCASE_TOPICS).map(topic=>{let duration=topic==='workout'?12:topic==='run'||topic==='bike'||topic==='progress'?7:5.5;const labels={health:'Health, sleep, food, stress - Home page',focus:'Focus - LockIn Time page',workout:'Gym - Huss Arena and workout pages',progress:'Training - combined heatmap and skills',run:'Running - GPS and route result',bike:'Cycling - GPS and route result'};return ['showcase:'+topic,{study:'showcase:'+topic,label:labels[topic],duration,fps:30,durationInFrames:Math.round(duration*30)}]}));
export function createShowcaseScene(canvas,{study,duration,cardMode='solid'}){
 const ctx=canvas.getContext('2d'),show=createArcShowcase(study.slice(9),duration,{cardMode,includeProgress:true});
 return {ready:show.ready,drawFrame(i){
  ctx.setTransform(canvas.width/720,0,0,canvas.height/1280,0,0);
  // Studio-only demonstration backing; actual films composite the page over the original shot.
  ctx.fillStyle='#101820';ctx.fillRect(0,0,720,1280);
  show.draw(ctx,i/30,{x:360,y:640,width:650,maxHeight:1170});
 }};
}
