// Narrative role definitions, independent from the optional gallery cast.
// Story directors may replace these with film-local settings.cast or cue.character.
export const storyCasts=Object.freeze({
 day:{
  ash:{base:'ash',name:'Evan - new student',skin:'#d9a476',hair:'#392e28',hairShape:'swept',top:'#305e91',accent:'#e3e8df',pants:'#303e53',shoes:'#d8dfdf',build:.91,height:.96,body:{torsoWidth:.92,torsoDepth:.93,armWidth:.91,legWidth:.92},headShape:[.98,1.02,.94],face:{spacing:.95,eyeX:1.03,eyeY:1.07}},
  mia:{base:'mia',name:'Nora - classmate',skin:'#edc5a9',hair:'#753e31',hairShape:'bob',top:'#9d6d92',accent:'#ead9bb',pants:'#566d70',build:.83,height:.88,body:{torsoWidth:.93,torsoDepth:.88,armWidth:.90,legWidth:.93},headShape:[1.03,.96,1],face:{spacing:1.08,eyeX:.95,eyeY:1.12,feature:'freckles'}},
  jules:{base:'jules',name:'Mr. Brooks - teacher',skin:'#a77553',hair:'#45424b',hairShape:'short',top:'#536d59',accent:'#e5d8b9',pants:'#424b40',build:1.09,height:1.13,body:{torsoWidth:1.05,torsoDepth:1.09,armWidth:1.04,legWidth:1.03},headShape:[.94,1.05,1.04],face:{spacing:.9,eyeX:.9,eyeY:.76,feature:'glasses'}}},
 coast:{
  sail:{base:'sail',name:'Captain Orin',skin:'#bd855e',hair:'#53473c',hairShape:'cap',top:'#263d49',accent:'#d2b66c',pants:'#252c34',build:1.13,height:1.11,body:{torsoWidth:1.06,torsoDepth:1.14,armWidth:1.08,legWidth:1.03},headShape:[1.07,.94,1],face:{eyeX:.90,eyeY:.78,feature:'stubble'}},
  ren:{base:'ren',name:'Finn - harbor apprentice',skin:'#e2bc8c',hair:'#70482d',hairShape:'messy',top:'#546d74',accent:'#c6e0d6',pants:'#514938',build:.86,height:.91,body:{torsoWidth:.91,torsoDepth:.94,armWidth:.92,legWidth:.92},headShape:[.96,1.05,.96],face:{spacing:1.08,eyeY:1.12,feature:'freckles'}}},
 autumn:{
  mia:{base:'mia',name:'Iris - orchard explorer',skin:'#a97954',hair:'#261f21',hairShape:'bob',top:'#d8a44d',accent:'#f8dfaa',pants:'#52624c',shoes:'#76553f',outfit:'overalls',build:.90,height:.92,body:{torsoWidth:.96,torsoDepth:.91,armWidth:.90,legWidth:.94},headShape:[1.04,.96,1],face:{spacing:1.08,eyeY:.94,feature:'freckles'}},
  ren:{base:'ren',name:'Rowan - trail guide',skin:'#d5a481',hair:'#a45235',hairShape:'short',top:'#537848',accent:'#d3bc7f',pants:'#483f46',outfit:'knit',build:1.06,height:1.10,body:{torsoWidth:1.03,torsoDepth:1.06,armWidth:1.04,legWidth:1.02},headShape:[.94,1.08,1.05],face:{spacing:.94,eyeY:.84,feature:'stubble'}}},
 interface:{
  kai:{base:'kai',name:'Jett - technician',skin:'#c29477',hair:'#314252',hairShape:'swept',top:'#5560a8',accent:'#82d9d3',pants:'#293242',shoes:'#b9d5e0',outfit:'work',build:.98,height:1.06,body:{torsoWidth:.95,torsoDepth:.99,armWidth:.94,legWidth:.96},headShape:[.96,1.03,.96],face:{spacing:.98,eyeY:.90,feature:'glasses'}}}
});
export function resolveStoryCharacter(catalog,study,id,declared={},cue={}){
 if(cue.catalogId){const spec=catalog[cue.catalogId];if(!spec)throw Error('Unknown explicit gallery character: '+cue.catalogId);return {...spec,...cue.character};}
 const preset=storyCasts[study]?.[id],custom=declared[id],shot=cue.character;const local=preset||custom||shot?{...preset,...custom,...shot}:null;
 if(local){const base=catalog[local.base??id];if(!base&&!local.name)throw Error('Story role '+id+' needs a named character spec');return {...(base??catalog.ash),...local};}
 if(catalog[id])return {...catalog[id]}; // legacy films and explicit gallery studies keep their selected characters
 throw Error('Undeclared story character '+id+'; define settings.cast or cue.character instead of silently using a stock avatar.');
}
