import * as T from 'three';
import {clamp,ease} from './materials.mjs';
const P=(c,x,y,w,h,r,fill,stroke='#101821',lw=2.5)=>{c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=lw;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.stroke()};
function txt(c,s,x,y,size=22,color='#fff',align='left',weight='800'){c.font=weight+' '+size+'px Arial';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)}
function glyph(c,x,y,size,kind,color='#171f2c'){c.save();c.translate(x,y);c.scale(size/24,size/24);c.strokeStyle=color;c.fillStyle=color;c.lineWidth=3.1;c.lineCap='round';c.lineJoin='round';c.beginPath();if(kind==='check'){c.moveTo(-9,0);c.lineTo(-3,6);c.lineTo(9,-7)}else if(kind==='compass'){c.moveTo(0,-11);c.lineTo(5,6);c.lineTo(0,3);c.lineTo(-5,6);c.closePath()}else if(kind==='signal'){for(let i=0;i<3;i++){c.moveTo(-8+i*8,9);c.lineTo(-8+i*8,5-i*6)}}else if(kind==='diamond'){c.moveTo(0,-9);c.lineTo(8,0);c.lineTo(0,9);c.lineTo(-8,0);c.closePath()}else{c.moveTo(0,-7);c.lineTo(0,2);c.moveTo(0,7);c.lineTo(0,8)}c.stroke();c.restore()}
function project(v,camera,w,h){const p=new T.Vector3(...v).project(camera);return {x:(p.x*.5+.5)*w,y:(.5-p.y*.5)*h,z:p.z,valid:p.z>=-1&&p.z<=1&&Math.abs(p.x)<1.35&&Math.abs(p.y)<1.35}}
function anchor(fx,w){if(fx.point)return fx.point;if(fx.actor){const a=w.actors.get(fx.actor);if(a?.root.visible)return [a.root.position.x,a.root.position.y+2.68*a.spec.height,a.root.position.z]}if(fx.prop&&w.currentProp?.visible)return [w.currentProp.position.x,w.currentProp.position.y+.42,w.currentProp.position.z];return null}
function outlined(c,text,x,y,size,color){c.font='900 '+size+'px Arial';c.textBaseline='middle';c.textAlign='center';c.strokeStyle='#101923';c.lineWidth=7;c.lineJoin='round';c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y)}
// Native game vocabulary: short objective, physical prompt, item acquisition, scan ring and completion.
// These are separate story-timed components, not the explainer card system.
export function gameFx(ctx,W,H,camera,world,fx,t,d){
 if(!fx)return;const sc=W/720,w=720,h=H/sc,c=ctx,tone=fx.tone??'#71d7bc',reveal=ease(t/.27),out=ease((d-t)/.22),a=Math.min(reveal,out);if(a<=0)return;
 c.save();c.scale(sc,sc);c.globalAlpha=a;const pos=anchor(fx,world);let p=pos?project(pos,camera,w,h):null;const kind=fx.kind;
 if(kind==='objective'||kind==='complete'){
  const complete=kind==='complete',x=complete?105:24,y=(complete?95:50)-14*(1-reveal),ww=complete?510:350,hh=complete?97:86;
  P(c,x,y,ww,hh,13,'rgba(17,25,36,.94)','#111821',4);P(c,x+11,y+12,42,42,9,tone,'#17232d',2);glyph(c,x+32,y+33,26,complete?'check':'diamond');
  txt(c,fx.title,x+65,y+23,18,tone);txt(c,fx.text,x+65,y+48,23,'#fff');
  if(fx.total){const n=fx.total,cell=(ww-24-(n-1)*6)/n;for(let i=0;i<n;i++)P(c,x+12+i*(cell+6),y+hh-15,cell,6,3,i<fx.step?tone:'#43505e','transparent',0)}
  if(complete){for(let i=0;i<5;i++){const dx=(i-2)*76,dy=20+Math.sin(t*3+i)*9;c.globalAlpha=a*Math.max(0,1-t/1.6);glyph(c,360+dx,y+hh+dy,14,'diamond',tone);}}
 }else if(kind==='loot'){
  const x=26-44*(1-reveal),y=76;P(c,x,y,301,76,12,'rgba(18,25,34,.96)','#0f1922',3);P(c,x+9,y+9,53,57,8,tone,'#151e29',2);glyph(c,x+35,y+37,30,'diamond');txt(c,fx.title,x+76,y+25,15,tone);txt(c,fx.text,x+76,y+51,23,'#fff');c.globalAlpha=a*.75;txt(c,'+1',x+272,y+25,17,tone,'center');
 }else if(kind==='compass'){
  const x=360,y=76;P(c,x-145,y-25,290,62,10,'rgba(15,23,33,.94)','#101923',3);const shift=18*(1-ease(t/1.2));c.save();c.beginPath();c.rect(x-130,y-21,260,54);c.clip();for(let i=-5;i<=5;i++){const xx=x+i*24+shift;c.strokeStyle=i%3===0?tone:'#9cacbe';c.lineWidth=2;c.beginPath();c.moveTo(xx,y-14);c.lineTo(xx,y-(i%3===0?3:8));c.stroke()}txt(c,'W',x-96+shift,y+8,16,'#a9b8c5','center');txt(c,'N',x+shift,y+8,22,tone,'center');txt(c,'E',x+96+shift,y+8,16,'#a9b8c5','center');c.restore();glyph(c,x,y-20,14,'compass',tone);outlined(c,fx.text,x,y+49,19,'#fff');
 }else if(p?.valid){
  let x=clamp(p.x,72,w-72),y=clamp(p.y,66,h*.70);
  if(kind==='waypoint'){// Project genuine world coordinates to create a ground ring that follows the set.
   if(pos){const r=.58+.16*Math.sin(t*3),circle=[];for(let i=0;i<=32;i++){let an=i/32*Math.PI*2;circle.push(project([pos[0]+Math.cos(an)*r,pos[1]+.035,pos[2]+Math.sin(an)*r],camera,w,h));}if(circle.every(q=>q.z<1)){c.strokeStyle=tone;c.lineWidth=4;c.globalAlpha=a*.8;c.beginPath();circle.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.stroke();c.globalAlpha=a;}}
   let yy=clamp(y-76-7*Math.sin(t*3),90,h*.68);P(c,x-22,yy-22,44,44,9,tone,'#17212b',3);glyph(c,x,yy,24,'diamond');outlined(c,fx.text,x,yy-39,20,'#fff');
  }else if(kind==='marker'){y-=12+7*Math.sin(t*4);P(c,x-22,y-23,44,46,10,tone,'#1b2632',4);txt(c,fx.text,x,y,27,'#15202c','center');
  }else if(kind==='interact'){y=Math.min(h*.62,y-22);const ww=250;P(c,x-ww/2,y-28,ww,56,11,'rgba(16,24,34,.96)','#a9b9c4',2.5);P(c,x-ww/2+9,y-19,38,38,7,'#f5f6f4','#1a2330',2);txt(c,fx.key,x-ww/2+28,y,23,'#142332','center');txt(c,fx.text,x-ww/2+58,y,20,'#fff');
  }else if(kind==='scan'){y=clamp(y-15,90,h*.58);const q=ease((t-.18)/Math.max(.1,d-.45)),r=38+4*Math.sin(t*4);c.strokeStyle='rgba(13,26,40,.88)';c.lineWidth=11;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.strokeStyle=tone;c.lineWidth=6;c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+q*Math.PI*2);c.stroke();outlined(c,Math.round(q*100)+'%',x,y,19,'#fff');outlined(c,fx.text,x,y-r-18,18,'#fff');
  }else if(kind==='worldcheck'||kind==='signal'){y=clamp(y-12,86,h*.61);P(c,x-23,y-23,46,46,10,tone,'#101923',3);glyph(c,x,y,28,kind==='signal'?'signal':'check');outlined(c,fx.text,x,y-40,20,'#fff');if(kind==='signal'){c.globalAlpha=a*(1-t%1);c.strokeStyle=tone;c.lineWidth=3;c.beginPath();c.arc(x,y,28+24*(t%1),0,Math.PI*2);c.stroke()}}
 }
 c.restore();
}
