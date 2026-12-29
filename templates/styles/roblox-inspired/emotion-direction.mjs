// Opt-in story emotion lighting. Never inferred from a fixed timer or forced on all shots.
const profiles=Object.freeze({
 shock:{grade:[.94,1.01,1.06],color:'#a6bded',vignette:.045,motion:.25,seconds:.22,pulse:true},
 fear:{grade:[.90,.97,1.11],color:'#5e7fab',vignette:.055,motion:0},
 anger:{grade:[1.08,.97,.91],color:'#d47757',vignette:.035,motion:0},
 tired:{grade:[.97,.98,1.03],color:'#8a96ab',vignette:.035,motion:0},
 grief:{grade:[.87,.95,1.08],color:'#839bc0',vignette:.045,motion:0},
 relief:{grade:[1.06,1.025,.96],color:'#e6c995',vignette:0,motion:0},
});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function emotionAtmosphere(effect,t=0,shotSeconds=1){
 const e=typeof effect==='string'?{kind:effect}:effect,profile=profiles[e?.kind];if(!profile)return {grade:[1,1,1],color:null,opacity:0,vignette:0,motion:0};
 const u=t-(e.at??0),span=e.duration??profile.seconds??Math.max(.2,shotSeconds),weight=u<0||u>span?0:profile.pulse?(1-ease(u/span)):ease(u/.10)*ease((span-u)/Math.min(.14,span*.4)),s=clamp(e.strength??.7)*weight;
 return {grade:profile.grade.map(g=>1+(g-1)*s),color:profile.color,opacity:.12*s,vignette:profile.vignette*s,motion:profile.motion*s};
}
