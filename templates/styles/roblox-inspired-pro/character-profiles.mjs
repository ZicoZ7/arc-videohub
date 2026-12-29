// Original reusable proportions, no extracted game assets or reference pixels.
// Each actor is an option, never a mandatory cast. All values use native Pro joints.
const student={shape:'school',outfit:'school-shirt',top:'#f2eee1',accent:'#763943',pants:'#26344c',shoes:'#29303b',skin:'#e5ba99',iris:'#4a788e',hair:'#573629'};
const rounded={silhouette:'rounded',shape:'crop',face:{style:'dot'},outfit:'round-hoodie',skin:'#e7b487',iris:'#382822',hair:'#30241f',top:'#62723b',accent:'#e7dcc2',pants:'#27313d',shoes:'#e6e2d9',height:1.01,build:.89,headShape:[1.10,1.08,1.06],body:{shoulder:.71,armMass:.70,legMass:.75,handSize:.73,waist:1,torsoWide:1,legLength:1.16}};
export const addedCast=Object.freeze({
 'school-student':{...student,name:'School student - block silhouette',shape:'tousled',catEars:true,hair:'#674025',height:1.07,build:1,body:{shoulder:1.01,armMass:.89,legMass:1.02,handSize:.93,legLength:1.17},headShape:[.99,.93,1.03],face:{eyeX:1.05,eyeY:.72,spacing:1.02}},
 'school-female':{...student,name:'School student - feminine silhouette',shape:'bun',outfit:'school-sailor',hair:'#28262b',skin:'#ebc4aa',iris:'#62564f',top:'#ece9e5',accent:'#26364e',height:1.04,build:.91,silhouette:'feminine-block',body:{shoulder:.65,armMass:.51,legMass:.85,handSize:.68,waist:.72,torsoWide:.91,torsoDepth:.90,legLength:1.33},headShape:[.96,1.04,.99],face:{eyeX:1.06,eyeY:.82,spacing:1.03}},
 'round-hoodie':{...rounded,name:'Rounded Pro - casual hoodie'},
 'round-curly':{...rounded,name:'Rounded Pro - curly-haired woman',shape:'curls',outfit:'round-knit',skin:'#c99572',hair:'#8a4c2e',top:'#187970',accent:'#cea966',pants:'#404b38',shoes:'#644a37',height:.99,build:.98,body:{...rounded.body,shoulder:.72,waist:.92,torsoWide:1.05,legMass:.87}},
 'round-plaid':{...rounded,name:'Rounded Pro - older man',shape:'sidepart',outfit:'round-plaid',skin:'#d8a27a',hair:'#a5a3a3',top:'#8b3331',accent:'#e1cba1',pants:'#34343e',shoes:'#423631',height:1.09,build:1.05,body:{...rounded.body,shoulder:.80,torsoWide:1.13,armMass:.85,waist:1.08}},
 'round-cardigan':{...rounded,name:'Rounded Pro - blonde cardigan',shape:'bun',outfit:'round-cardigan',skin:'#edc8a1',hair:'#bb8741',top:'#bd8535',accent:'#f3e7cc',pants:'#414956',shoes:'#7c5d3c',height:.98,build:.84,body:{...rounded.body,shoulder:.67,armMass:.70,waist:.90}},
 'round-bob':{...rounded,name:'Rounded Pro - bob haircut',shape:'bob',outfit:'round-cardigan',skin:'#e8b99a',hair:'#9b5237',top:'#b5676b',accent:'#ead9bb',pants:'#554650',shoes:'#58414b',height:1.01,build:.91},
 'round-senior':{...rounded,name:'Rounded Pro - senior woman',shape:'bun',outfit:'round-cardigan',hair:'#ddd4c3',skin:'#e9c4ac',top:'#91729c',accent:'#e9dbdf',pants:'#5f556c',shoes:'#5f4f68',height:.88,build:.96,body:{...rounded.body,torsoWide:1.08,waist:1.08,armMass:.80}}
});
export const isRound=spec=>spec.silhouette==='rounded';
export const isSchool=spec=>spec.outfit.startsWith('school-');
export const fitFamily=spec=>isRound(spec)?'rounded':spec.silhouette==='feminine-block'?'feminine-block':spec.outfit.startsWith('school-')?'school-block':'classic-pro';
// y, half-width, half-depth. These are fitted garment sections, not uniform body scales.
export const roundSections=[[0,.25,.22],[.055,.36,.27],[.17,.42,.31],[.40,.47,.33],[.63,.43,.31],[.79,.36,.25],[.88,.23,.19],[.91,.18,.16]];
export const feminineSections=[[0,.39,.27],[.06,.41,.28],[.23,.31,.235],[.38,.30,.23],[.56,.36,.30],[.73,.39,.29],[.82,.37,.24],[.90,.23,.17],[.91,.18,.15]];
export function profileSections(spec){
 const source=isRound(spec)?roundSections:feminineSections;
 return source.map(([y,x,z])=>[y,x*(spec.body?.torsoWide??1),z*(spec.body?.torsoDepth??1)]);
}
export function profileRadius(spec,y){
 const s=profileSections(spec);let i=0;while(i<s.length-2&&y>s[i+1][0])i++;const a=s[i],b=s[i+1],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
}
