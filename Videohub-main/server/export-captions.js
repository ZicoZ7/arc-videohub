import path from 'node:path';
import { readJson } from './util.js';
import { captionProfile,sourceTranscriptForCuts,editorialTokenLayout } from '../ui/review/captions.js';
import { transcript } from './transcript.js';
export function exportCaptionCues(project, duration, edit=null) {
  const t = transcript(project);
  if (!t.ok) return [];
  const max = Number(duration) > 0 ? Number(duration) : Infinity;
  const profile=captionProfile(project,readJson(path.join(project.path,'.videohub','project.json'),project.meta||{}));
  return sourceTranscriptForCuts(edit,t.words,t.phrases,profile).cues
    .map(([a,b,...rest]) => [Math.max(0,a),Math.min(max,b),...rest])
    .filter(([a,b,w]) => Number.isFinite(a) && Number.isFinite(b) && b-a >= .01 && !!w);
}
function stamp(s) {
  const n=Math.round(s*100), p=x=>String(x).padStart(2,'0');
  return Math.floor(n/360000)+':'+p(Math.floor(n/6000)%60)+':'+p(Math.floor(n/100)%60)+'.'+p(n%100);
}
function safeText(t){return String(t).replace(/[\r\n]+/g,' ').replace(/[{}\\]/g,'');}
function editorialAss(cues,width,height){
 const portrait=height>=width,size=Math.round(width*(portrait?.047:.027)),y=Math.round(height*.1645),side=Math.round(width*.04);
 const header=['[Script Info]','ScriptType: v4.00+','PlayResX: '+width,'PlayResY: '+height,'WrapStyle: 2','ScaledBorderAndShadow: yes',
 '[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
 'Style: Editorial,Arial,'+size+',&H006F7377,&H006F7377,&HFF000000,&HAA000000,0,0,0,0,100,100,0,0,1,0,1,8,'+side+','+side+','+y+',1',
 'Style: Key,Arial,'+size+',&H00F7F5F3,&H00F7F5F3,&HFF000000,&HAA000000,-1,0,0,0,100,100,0,0,1,0,1,8,'+side+','+side+','+y+',1',
 '[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'];
 const round=n=>Math.round(n),rect=(x,y,w,h)=>'m '+round(x)+' '+round(y)+' l '+round(x+w)+' '+round(y)+' '+round(x+w)+' '+round(y+h)+' '+round(x)+' '+round(y+h)+' '+round(x)+' '+round(y);
 const circle=(x,y,r)=>{const pts=[];for(let i=0;i<20;i++){const a=i*Math.PI/10;pts.push(round(x+r*Math.cos(a))+' '+round(y+r*Math.sin(a)));}return 'm '+pts[0]+' l '+pts.slice(1).join(' ')+' '+pts[0];};
 const lines=[];
 for(const [a,b,text,active,tokens=[text]] of cues){
  const layout=editorialTokenLayout(tokens);const font=Math.min(size,Math.floor(width*.90/layout.total));
  const add=(layer,style,content)=>lines.push('Dialogue: '+layer+','+stamp(a)+','+stamp(b)+','+style+',,0,0,0,,'+content);
  layout.rows.forEach((row,k)=>{
   const x=width/2+row.x*font,w=row.w*font;
   const pos=String.raw`{\an7\pos(${round(x)},${y})\fs${font}}`;
   if(k===active&&row.bold){
    const pad=width*.0044,border=Math.max(1,width*.0018),xx=x-pad,yy=y-pad,ww=w+2*pad,hh=font*1.19+2*pad,rad=width*.0044;
    const vector=(color,alpha,shape)=>String.raw`{\an7\pos(0,0)\p1\bord0\shad0\1c&H${color}&\1a&H${alpha}&}`+shape+String.raw`{\p0}`;
    add(0,'Key',vector('EBCE87','C7',rect(xx,yy,ww,hh)));
    add(1,'Key',vector('E8AE6C','00',[rect(xx,yy,ww,border),rect(xx,yy+hh-border,ww,border),rect(xx,yy,border,hh),rect(xx+ww-border,yy,border,hh)].join(' ')));
    add(2,'Key',vector('FFF3EA','00',circle(xx,yy,rad+.9)+' '+circle(xx+ww,yy+hh,rad+.9)));
    add(3,'Key',vector('E8AE6C','00',circle(xx,yy,rad)+' '+circle(xx+ww,yy+hh,rad)));
   }
   add(4,row.bold?'Key':'Editorial',pos+safeText(row.text));
  });
 }
 return [...header,...lines].join('\r\n')+'\r\n';
}
export function captionAss(cues,width,height) {
  const pro=cues.find(c=>String(c[3]||'').startsWith('block-pro'))?.[3];
  if(pro){const portrait=height>=width,size=Math.round(width*(portrait?.063:.039)),margin=Math.round(height*(portrait?.13:.10)),outline=Math.max(1,width*(portrait?.0058:.0035)),side=Math.round(width*.06),font=pro==='block-pro-fantasy'?'Georgia':'Arial',ink=pro==='block-pro-boxing'?'&H002C249C':'&H00211814',fill=pro==='block-pro-fantasy'?'&H00CFF2FF':'&H00FFFFFF';const h=['[Script Info]','ScriptType: v4.00+','PlayResX: '+width,'PlayResY: '+height,'WrapStyle: 0','ScaledBorderAndShadow: yes','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding','Style: BlockPro,'+font+','+size+','+fill+','+fill+','+ink+',&H55141010,-1,0,0,0,100,100,0,0,1,'+outline.toFixed(2)+',2,2,'+side+','+side+','+margin+',1','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'];return [...h,...cues.map(([a,b,t])=>'Dialogue: 0,'+stamp(a)+','+stamp(b)+',BlockPro,,0,0,0,,'+safeText(t))].join('\r\n')+'\r\n';}
  const game=cues.some(c=>c[3]==='block-game'||c[3]==='block-game-mixed');
  if(game){const portrait=height>=width,size=Math.round(width*(portrait?.078:.044)),margin=Math.round(height*(portrait?.27:.24)),outline=Math.max(1,width*(portrait?.0069:.004)),side=Math.round(width*.06);const header=['[Script Info]','ScriptType: v4.00+','PlayResX: '+width,'PlayResY: '+height,'WrapStyle: 0','ScaledBorderAndShadow: yes','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding','Style: BlockGame,Arial Black,'+size+',&H00FFFFFF,&H00FFFFFF,&H00141010,&H55141010,-1,0,0,0,100,100,-1,0,1,'+outline.toFixed(2)+',2,2,'+side+','+side+','+margin+',1','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'];return [...header,...cues.map(([a,b,t])=>'Dialogue: 0,'+stamp(a)+','+stamp(b)+',BlockGame,,0,0,0,,'+safeText(t))].join('\r\n')+'\r\n';}
  const cinematic=cues.some(c=>c[3]==='cinematic-dialogue');
 if(cinematic){
  const portrait=height>=width,size=Math.round(width*(portrait?.0385:.0225)),margin=Math.round(height*.084),outline=Math.max(1,width*(portrait?.0019:.001)),side=Math.round(width*.09);
  const header=['[Script Info]','ScriptType: v4.00+','PlayResX: '+width,'PlayResY: '+height,'WrapStyle: 0','ScaledBorderAndShadow: yes','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding','Style: Cinema,Arial,'+size+',&H00EEF3F4,&H00EEF3F4,&H19000000,&H55000000,-1,0,0,0,100,100,0,0,1,'+outline.toFixed(2)+',1.5,2,'+side+','+side+','+margin+',1','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'];
  return [...header,...cues.map(([a,b,t])=>'Dialogue: 0,'+stamp(a)+','+stamp(b)+',Cinema,,0,0,0,,'+safeText(t))].join('\r\n')+'\r\n';
 }
 if(cues.some(c=>c.length>=4))return editorialAss(cues,width,height);
  const portrait=height>=width, size=Math.ceil(width*(portrait?.058:.034)), margin=Math.round(height*(portrait?.155:.12));
  const outline=Math.max(1,Math.round(width*(portrait?.0069:.004))), side=Math.round(width*.08);
  const header=['[Script Info]','ScriptType: v4.00+','PlayResX: '+width,'PlayResY: '+height,'WrapStyle: 0','ScaledBorderAndShadow: yes',
    '[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    'Style: Review,Arial Black,'+size+',&H00FFFFFF,&H00FFFFFF,&H00141012,&H55141012,-1,0,0,0,100,100,-1,0,1,'+outline+',2,2,'+side+','+side+','+margin+',1',
    '[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text'];
  return [...header,...cues.map(([a,b,t])=>'Dialogue: 0,'+stamp(a)+','+stamp(b)+',Review,,0,0,0,,'+
    String(t).replace(/[\r\n]+/g,' ').replace(/[{}\\]/g,''))].join('\r\n')+'\r\n';
}
