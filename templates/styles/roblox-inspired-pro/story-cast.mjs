// Separate Pro narrative casts. Gallery characters are optional recipes, never the
// mandatory cast for unrelated stories; film-local specs take precedence.
export const storyCasts=Object.freeze({
 boxing:{
  leon:{base:'leon',name:'Leon - determined young boxer',build:1.02,height:1,body:{shoulder:1.00,armMass:1.02,waist:.92,pec:.97,legMass:.98},headShape:[.96,1.02,1],face:{spacing:.97,eyeX:1.02,eyeY:.95}},
  ivan:{base:'ivan',name:'Ivan - heavyweight rival',build:1.12,height:1.095,body:{shoulder:1.04,armMass:1.11,waist:.98,pec:1.10,legMass:1.04},headShape:[1.05,.94,1.05],face:{spacing:.89,eyeX:.92,eyeY:.75,brow:1.15,feature:'scar'}},
  coach:{base:'coach',name:'Ellis - father and coach',build:1.15,height:1.13,body:{shoulder:1.03,armMass:1.07,waist:1.03,legMass:1.04},headShape:[1.03,1.04,1.06],face:{spacing:.92,eyeY:.78,feature:'stubble'}},
  alya:{base:'alya',name:'Marina - Leon’s mother',skin:'#e7b597',hair:'#70423a',shape:'long',iris:'#708765',top:'#947b4d',accent:'#ded0af',pants:'#3b4d51',build:.83,height:1.04,body:{shoulder:.90,armMass:.79,waist:.91,legMass:.91,handSize:.76,torsoWide:.93},headShape:[.97,1.06,.98],face:{eyeX:.95,eyeY:1.06,feature:'freckles'}}
 },
 football:{
  rio:{base:'rio',name:'Rio - young footballer',build:.90,height:1.02,body:{shoulder:.96,armMass:.82,waist:.90,legMass:.91,handSize:.87},headShape:[.94,.91,1],face:{style:'game',spacing:1.02,eyeY:.93}},
  coach:{base:'coach',name:'Mateo - Rio’s father',skin:'#bd855d',hair:'#594b41',shape:'swept',iris:'#735237',top:'#61705c',accent:'#d9d3ad',pants:'#383e3d',build:1.10,height:1.13,body:{shoulder:1.01,armMass:1.04,waist:1.02,legMass:1.02},headShape:[1.05,.95,1.04],face:{style:'game',eyeY:.78,feature:'stubble'}},
  doctor:{base:'coach',name:'Dr. Moreno',skin:'#e0b18d',hair:'#36343b',shape:'short',iris:'#517c83',top:'#e9eeea',accent:'#8da8ae',pants:'#667d81',shoes:'#d4dcd7',build:1.01,height:1.15,body:{shoulder:.95,armMass:.89,waist:.94,legMass:.96},headShape:[.92,1.08,1],face:{style:'game',eyeY:.84,feature:'glasses'}},
  ivan:{base:'rio',name:'Dario - opposing winger',skin:'#a4754e',hair:'#241c20',shape:'swept',iris:'#544430',build:1.04,height:1.09,body:{shoulder:1.02,armMass:.98,waist:.94,legMass:1.01},headShape:[1.03,.96,.99],face:{style:'game',spacing:.9,eyeX:.96,eyeY:.78,feature:'freckles'},kit:['#a63e37','#f2d8bd','#4b222c','7']},
  teammate1:{base:'rio',name:'Niko - taller teammate',skin:'#d9b38c',hair:'#a25e32',shape:'swept',iris:'#658376',build:1.04,height:1.11,headShape:[1.01,.98,1],face:{style:'game',spacing:1.1,eyeY:.95},kit:['#176f70','#e7e5cd','#204f56','4']},
  teammate2:{base:'rio',name:'Samir - compact teammate',skin:'#916544',hair:'#292327',shape:'short',iris:'#835a3a',build:.92,height:.89,headShape:[1.06,.95,1],face:{style:'game',eyeX:.88,eyeY:1.03},kit:['#176f70','#e7e5cd','#204f56','19']},
  guard:{base:'rio',name:'Tomas - defender',skin:'#e4ba91',hair:'#a77941',shape:'short',iris:'#6d7e5d',build:1.09,height:1.10,headShape:[1.03,.96,1],face:{style:'game',eyeY:.83},kit:['#a63e37','#f2d8bd','#4b222c','5']},
  leon:{base:'rio',name:'Sergio - midfielder',skin:'#ab765b',hair:'#3b2e24',shape:'waves',iris:'#624532',build:.92,height:.99,headShape:[.94,1.04,1],face:{style:'game',spacing:1.06,eyeY:.88},kit:['#176f70','#e7e5cd','#204f56','10']}
 },
 fantasy:{
  alya:{base:'alya',name:'Alya - bold traveler',skin:'#ebc5aa',hair:'#923f50',shape:'long',iris:'#779562',build:.80,height:.96,body:{shoulder:.88,armMass:.77,waist:.86,legMass:.90,handSize:.76,torsoWide:.91},headShape:[1.05,.94,1.02],face:{spacing:1.09,eyeX:1.05,eyeY:1.15,feature:'freckles'}},
  coach:{base:'coach',name:'Pip - picnic companion',skin:'#b17f56',hair:'#322c25',shape:'short',iris:'#825937',top:'#cbb38f',accent:'#eee3cb',pants:'#48534a',shoes:'#694d40',cap:'#e7d6b9',build:.84,height:.76,body:{shoulder:.97,armMass:.91,waist:1.01,legMass:.99},headShape:[1.07,.96,1.03],face:{eyeX:1.1,eyeY:1.13,spacing:.99}},
  regent:{base:'regent',name:'Regent Valdor - proud king',skin:'#d9a785',hair:'#6e503f',shape:'short',iris:'#9c7a37',build:1.27,height:1.15,body:{shoulder:1.15,armMass:1.13,waist:1.15,legMass:1.12,torsoWide:1.17,torsoDepth:1.14,handSize:1.02},headShape:[1.19,1.09,1.11],face:{spacing:.88,eyeX:.96,eyeY:.87,brow:1.26}},
  guard:{base:'guard',name:'Sentinel - royal guard',skin:'#9f846c',hair:'#342a31',shape:'swept',iris:'#607e91',build:1.14,height:1.25,body:{shoulder:1.12,armMass:1.04,waist:.95,legMass:1.12,torsoWide:1.04},headShape:[.94,1.03,.99],face:{eyeY:.75,brow:1.15,feature:'scar'}}}
});
export function resolveStoryCharacter(catalog,study,id,declared={},cue={}){
 if(cue.catalogId){const spec=catalog[cue.catalogId];if(!spec)throw Error('Unknown explicit gallery character: '+cue.catalogId);return {...spec,...cue.character};}
 const preset=storyCasts[study]?.[id],custom=declared[id],shot=cue.character;const local=preset||custom||shot?{...preset,...custom,...shot}:null;
 if(local){const base=catalog[local.base??id];if(!base&&!local.name)throw Error('Story role '+id+' needs a named character spec');return {...(base??catalog.leon),...local};}
 if(catalog[id])return {...catalog[id]}; // explicit legacy/catalog study IDs only
 throw Error('Undeclared story character '+id+'; define settings.cast or cue.character instead of silently using a stock avatar.');
}
