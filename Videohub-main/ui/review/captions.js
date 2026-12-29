import {keptTimes} from './trim-model.js';
function join(text, word) {
  return text && !/^['’,.!?;:)]/.test(word) ? text + ' ' + word : text + word;
}


// Explainer Pro uses the editorial top lane, leaving lower-frame presenters clear.
// Explicit metadata wins; older films may be identified by their exact style title or slug.
export const EDITORIAL_TOP = 'editorial-top';
export const CINEMATIC_DIALOGUE = 'cinematic-dialogue';
export const BLOCK_GAME = 'block-game';
export const BLOCK_GAME_MIXED = 'block-game-mixed';
export const BLOCK_PRO = 'block-pro';
export const BLOCK_PRO_BOXING = 'block-pro-boxing';
export const BLOCK_PRO_FANTASY = 'block-pro-fantasy';

// Reference editorial typesetting: quiet connective words, strong key terms,
// an outlined selection with two visible blue handles (not a filled karaoke box).
const quietWords=new Set('a an the of to in on at for with and or but is are was were be been it its this that these those as from by you your they their we our i he she his her have has so what when how if not can could may also then than'.split(' '));
export function editorialEmphasis(word){return !quietWords.has(String(word).toLowerCase().replace(/[^a-z0-9']/g,''));}
const editorialMetrics=[[0.278,0.278,0.355,0.556,0.556,0.889,0.667,0.191,0.333,0.333,0.389,0.584,0.278,0.333,0.278,0.278,0.556,0.556,0.556,0.556,0.556,0.556,0.556,0.556,0.556,0.556,0.278,0.278,0.584,0.584,0.584,0.556,1.015,0.667,0.667,0.722,0.722,0.667,0.611,0.778,0.722,0.278,0.5,0.667,0.556,0.833,0.722,0.778,0.667,0.778,0.722,0.667,0.611,0.722,0.667,0.944,0.667,0.667,0.611,0.278,0.278,0.278,0.469,0.556,0.333,0.556,0.556,0.5,0.556,0.556,0.278,0.556,0.556,0.222,0.222,0.5,0.222,0.833,0.556,0.556,0.556,0.556,0.333,0.5,0.278,0.556,0.5,0.722,0.5,0.5,0.5,0.334,0.26,0.334,0.584],[0.278,0.333,0.474,0.556,0.556,0.889,0.722,0.238,0.333,0.333,0.389,0.584,0.278,0.333,0.278,0.278,0.556,0.556,0.556,0.556,0.556,0.556,0.556,0.556,0.556,0.556,0.333,0.333,0.584,0.584,0.584,0.611,0.975,0.722,0.722,0.722,0.722,0.667,0.611,0.778,0.722,0.278,0.556,0.722,0.611,0.833,0.722,0.778,0.667,0.778,0.722,0.667,0.611,0.722,0.667,0.944,0.667,0.667,0.611,0.333,0.278,0.333,0.584,0.556,0.333,0.556,0.611,0.556,0.611,0.556,0.333,0.611,0.611,0.278,0.278,0.556,0.278,0.889,0.611,0.611,0.611,0.611,0.389,0.556,0.333,0.611,0.556,0.778,0.556,0.556,0.5,0.389,0.28,0.389,0.584]];
export function editorialWidth(word,bold=true){return Array.from(word).reduce((n,ch)=>n+(editorialMetrics[bold?1:0][ch.charCodeAt(0)-32]??.53),0);}
export function editorialTokenLayout(tokens){
 const strong=tokens.map(editorialEmphasis);if(!strong.some(Boolean))strong[strong.length-1]=true;
 const rows=tokens.map((text,i)=>({text,bold:strong[i],w:editorialWidth(text,strong[i])}));
 const gap=.27;let total=rows.reduce((n,row)=>n+row.w,0)+gap*Math.max(0,rows.length-1),x=-total/2;
 return {total,rows:rows.map(row=>{let result={...row,x};x+=row.w+gap;return result;})};
}

export function captionProfile(project={}, meta=project.meta||{}) {
  const override=meta.transcript?.captionProfile;
  if(override===EDITORIAL_TOP||override===CINEMATIC_DIALOGUE||override===BLOCK_GAME||override===BLOCK_GAME_MIXED||[BLOCK_PRO,BLOCK_PRO_BOXING,BLOCK_PRO_FANTASY].includes(override)||override==='standard')return override;
  const normalize=x=>String(x||'').trim().toLowerCase().replace(/[\s_]+/g,'-');
  const style=normalize(meta.style||meta.mainStyle||project.style||project.mainStyle);
  if(style)return style==='roblox-inspired-pro'?(meta.study==='fantasy'?BLOCK_PRO_FANTASY:meta.study==='football'?BLOCK_PRO:BLOCK_PRO_BOXING):style==='explainer-pro'?EDITORIAL_TOP:['roblox-inspired','roblox-inspired-3d','block-game-3d'].includes(style)?BLOCK_GAME:'standard';
  const title=String(meta.title||project.title||'').trim();if(/Roblox-inspired(?: 3D)? Pro/i.test(title))return BLOCK_PRO_BOXING;
  const slug=normalize(String(project.name||project.path||'').split(/[\\/]/).at(-1));
  if(/(?:^|\|\s*)Roblox-inspired(?: 3D)?\s*$/i.test(title)||/(?:^|-)roblox-inspired(?:-3d)?(?:-|$)/.test(slug))return BLOCK_GAME;
  if(/gym[-\s]explainer[-\s]pro/i.test(title)||/gym-explainer-pro/.test(slug))return 'standard';
  if(/(?:^|\|\s*)Explainer Pro(?:\s*\+[^|]+)?\s*$/i.test(title)||/(?:^|-)explainer-pro(?:-arc)?$/.test(slug))return EDITORIAL_TOP;
  return 'standard';
}

// Store the complete short phrase once per active-word time interval. The token array is
// shared between the DOM and ASS exporter so a seek, replay or ripple edit is deterministic.
export function editorialCaptionCues(words, phrases = []) {
  if(!words.length)return phrases.map(([a,b,t])=>[a,b,t,-1,[t]]);
  const groups=[];
  let group=[];
  let phrase='';
  const finish=()=>{if(group.length)groups.push(group);group=[];phrase='';};
  for(const [start,end,raw] of words){
    const word=raw.trim();
    if(!word)continue;
    if(group.length&&(start-group.at(-1)[1]>.30||group.length===4||editorialTokenLayout([...group.map(w=>w[2]),word]).total>12.6))finish();
    group.push([start,end,word]);
    phrase=join(phrase,word);
    if(/[.!?.,:;]["')]*$/.test(word))finish();
  }
  finish();
  const cues=[];
  for(let i=0;i<groups.length;i++){
    const rows=groups[i],tokens=rows.map(w=>w[2]),text=tokens.reduce(join,'');
    const last=rows.at(-1),stop=Math.min(Math.max(rows[0][0]+.34,last[1]+.10),groups[i+1]?.[0]?.[0]??Infinity);
    for(let k=0;k<rows.length;k++){
      const start=rows[k][0],end=Math.min(stop,rows[k+1]?.[0]??stop);
      if(end>start)cues.push([start,end,text,k,tokens]);
    }
  }
  return cues;
}

// Keep spoken phrases small enough to read at phone size.
export function captionCues(words, phrases = []) {
  if (!words.length) return phrases;
  const cues = [];
  let cue;
  let count = 0;
  const finish = () => {
    if (cue) cues.push(cue);
    cue = null;
    count = 0;
  };
  for (const [start, end, raw] of words) {
    const word = raw.trim();
    if (!word) continue;
    if (cue && (start - cue[1] > .28 || count === 3 || join(cue[2], word).length > 20)) finish();
    cue = cue ? [cue[0], end, join(cue[2], word)] : [start, end, word];
    count++;
    if (/[.!?…,:;][”"’)]*$/.test(word)) finish();
  }
  finish();
  return cues.map(([start, end, text], i) => [
    start, Math.min(Math.max(start + .34, end + .10), cues[i + 1]?.[0] ?? Infinity), text,
  ]);
}

// Optional story-film subtitles: whole short phrases, restrained legibility, no karaoke.
export function cinematicDialogueCues(words,phrases=[]){
 const mark=([a,b,t])=>[a,b,t,CINEMATIC_DIALOGUE];if(!words.length)return phrases.map(mark);
 const cues=[];let group=null,n=0;const finish=()=>{if(group)cues.push(group);group=null;n=0;};
 for(const [a,b,raw] of words){const w=raw.trim();if(!w)continue;if(group&&(a-group[1]>.35||n>=6||join(group[2],w).length>34))finish();group=group?[group[0],b,join(group[2],w)]:[a,b,w];n++;if(/[.!?;]["')]*$/.test(w))finish();}finish();
 return cues.map(([a,b,t],i)=>mark([a,Math.min(Math.max(a+.44,b+.12),cues[i+1]?.[0]??Infinity),t]));
}

// Reference block-game style: timed single words, uppercase by default or explicit natural case.
export function blockGameCues(words,phrases=[],profile=BLOCK_GAME){
 const format=t=>[BLOCK_GAME_MIXED,BLOCK_PRO,BLOCK_PRO_BOXING,BLOCK_PRO_FANTASY].includes(profile)?String(t).trim():String(t).trim().toUpperCase();
 const rows=words.length?words:phrases;return rows.flatMap(([a,b,w],i)=>{const text=format(w),end=Math.min(Math.max(b+.03,a+.14),rows[i+1]?.[0]??Infinity);return text&&end>a?[[a,end,text,profile]]:[]});
}

export function captionCueAt(cues, time) {
  let lo = 0, hi = cues.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (cues[mid][0] <= time) lo = mid + 1;
    else hi = mid;
  }
  const cue = cues[lo - 1];
  return cue && time < cue[1] ? cue : null;
}

export function captionAt(cues,time){return captionCueAt(cues,time)?.[2]||'';}

// Rebuild word-level caption phrases independently within each surviving source interval.
// This prevents a deleted word being carried into a neighbouring retained caption.
export function sourceTranscriptForCuts(edit,words=[],phrases=[],profile='standard'){
 const build=profile===EDITORIAL_TOP?editorialCaptionCues:profile===CINEMATIC_DIALOGUE?cinematicDialogueCues:([BLOCK_GAME,BLOCK_GAME_MIXED,BLOCK_PRO,BLOCK_PRO_BOXING,BLOCK_PRO_FANTASY].includes(profile))?(w,p)=>blockGameCues(w,p,profile):captionCues;
 if(!edit?.removed?.length)return {words,phrases,cues:build(words,phrases)};
 const result={words:[],phrases:[],cues:[]};
 const clip=(rows,a,b)=>rows.flatMap(([s,e,t])=>{const x=Math.max(s,a),y=Math.min(e,b);return y>x?[[x,y,t]]:[]});
 for(const [a,b] of keptTimes(edit)){
   const w=clip(words,a,b),p=words.length?[]:clip(phrases,a,b);
   const cues=build(w,p).map(([s,e,...rest])=>[Math.max(a,s),Math.min(b,e),...rest]).filter(([s,e])=>e>s);
   const timelinePhrases=[EDITORIAL_TOP,BLOCK_GAME,BLOCK_GAME_MIXED,BLOCK_PRO,BLOCK_PRO_BOXING,BLOCK_PRO_FANTASY].includes(profile)?captionCues(w,p).map(([s,e,t])=>[Math.max(a,s),Math.min(b,e),t]).filter(([s,e])=>e>s):cues;
   result.words.push(...w);result.phrases.push(...(words.length?timelinePhrases:p));result.cues.push(...cues);
 }
 return result;
}
