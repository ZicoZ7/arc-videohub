import {clamp,ease} from './materials.mjs';
// Authentic editorial captions from the visual language in the supplied references.
// These are original story lines, not invented dashboard cards or pasted hook UI.
export function nativeUI(c,w,h,shot,t,d,study,global){
 if(!shot.caption)return;const s=w/720,H=h/s;c.save();c.scale(s,s);c.textAlign='center';c.textBaseline='middle';const F=study==='fantasy',B=study==='boxing',size=F?37:42,words=String(shot.caption).split(/\s+/),phase=clamp(t/d),ink='#fffaf0',outline=F?'#191727':B?'#79252a':'#191d21';
 c.font=(F?'700 ':'800 ')+size+'px '+(F?'Georgia':'Arial');c.lineJoin='round';c.lineCap='round';
 // Keep every line readable and away from the face. The final word may receive genre-specific emphasis.
 let lines=[],line='';for(const word of words){let v=line?line+' '+word:word;if(c.measureText(v).width>620&&line){lines.push(line);line=word;}else line=v;}if(line)lines.push(line);
 c.globalAlpha=ease(t/.09);for(let i=0;i<lines.length;i++){let y=H*.79+(i-(lines.length-1)/2)*(size+7);let x=360;c.shadowOffsetY=2;c.shadowBlur=4;c.shadowColor='#0009';c.strokeStyle=outline;c.lineWidth=F?4.5:B?6.0:6.8;c.strokeText(lines[i],x,y);c.shadowBlur=0;c.fillStyle=ink;c.fillText(lines[i],x,y);if(!B&&!F&&i===lines.length-1&&/dream|goal|world|quit/i.test(lines[i])){const parts=lines[i].split(' '),last=parts.at(-1),before=parts.slice(0,-1).join(' ')+' ';let total=c.measureText(lines[i]).width,at=x-total/2+c.measureText(before).width+c.measureText(last).width/2;c.fillStyle='#f5d05e';c.fillText(last,at,y);}}
 c.restore();}
