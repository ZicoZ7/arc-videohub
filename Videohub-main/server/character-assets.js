import {realpath,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {isInside} from './util.js';

export const reusableModels=Object.freeze([
  {id:'quaternius-male',group:'Quaternius',name:'Superhero Male',family:'Stylized athlete',kind:'3d',file:'character-assets/quaternius/male.glb',license:'CC0',source:'https://quaternius.itch.io/universal-base-characters',compatibility:'PS2 · 3D Film · 3D Film Pro · mixed media'},
  {id:'quaternius-female',group:'Quaternius',name:'Superhero Female',family:'Stylized athlete',kind:'3d',file:'character-assets/quaternius/female.glb',license:'CC0',source:'https://quaternius.itch.io/universal-base-characters',compatibility:'PS2 · 3D Film · 3D Film Pro · mixed media'},
  {id:'qclassic-male-hoodie',group:'Quaternius Classic',name:'Classic · Male Hoodie',family:'Classic modular source actor',kind:'3d',optional:true,file:'character-assets/quaternius-classic/qclassic-male-hoodie.glb',license:'CC0',source:'https://quaternius.com/packs/ultimatemodularcharacters.html',compatibility:'Native classic rig and animations'},
  {id:'qclassic-male-business',group:'Quaternius Classic',name:'Classic · Business Male',family:'Classic modular source actor',kind:'3d',optional:true,file:'character-assets/quaternius-classic/qclassic-male-business.glb',license:'CC0',source:'https://quaternius.com/packs/ultimatemodularcharacters.html',compatibility:'Native classic rig and animations'},
  {id:'qclassic-male-beach',group:'Quaternius Classic',name:'Classic · Beach Male',family:'Classic modular source actor',kind:'3d',optional:true,file:'character-assets/quaternius-classic/qclassic-male-beach.glb',license:'CC0',source:'https://quaternius.com/packs/ultimatemodularcharacters.html',compatibility:'Native classic rig and animations'},
  {id:'qclassic-male-adventurer',group:'Quaternius Classic',name:'Classic · Adventurer',family:'Classic modular source actor',kind:'3d',optional:true,file:'character-assets/quaternius-classic/qclassic-male-adventurer.glb',license:'CC0',source:'https://quaternius.com/packs/ultimatemodularcharacters.html',compatibility:'Native classic rig and animations'},
  {id:'qclassic-female-casual',group:'Quaternius Classic',name:'Classic · Casual Female',family:'Classic modular source actor',kind:'3d',optional:true,file:'character-assets/quaternius-classic/qclassic-female-casual.glb',license:'CC0',source:'https://quaternius.com/packs/ultimatemodularwomen.html',compatibility:'Native classic rig and animations'},
  {id:'qclassic-female-formal',group:'Quaternius Classic',name:'Classic · Formal Female',family:'Classic modular source actor',kind:'3d',optional:true,file:'character-assets/quaternius-classic/qclassic-female-formal.glb',license:'CC0',source:'https://quaternius.com/packs/ultimatemodularwomen.html',compatibility:'Native classic rig and animations'},
  {id:'qclassic-female-punk',group:'Quaternius Classic',name:'Classic · Punk Female',family:'Classic modular source actor',kind:'3d',optional:true,file:'character-assets/quaternius-classic/qclassic-female-punk.glb',license:'CC0',source:'https://quaternius.com/packs/ultimatemodularwomen.html',compatibility:'Native classic rig and animations'},
  {id:'qclassic-female-worker',group:'Quaternius Classic',name:'Classic · Worker Female',family:'Classic modular source actor',kind:'3d',optional:true,file:'character-assets/quaternius-classic/qclassic-female-worker.glb',license:'CC0',source:'https://quaternius.com/packs/ultimatemodularwomen.html',compatibility:'Native classic rig and animations'},
  {"id":"qclassic-male-casual-2","group":"Quaternius Classic","name":"Classic · Casual Male 2","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-male-casual-2.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularcharacters.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-male-farmer","group":"Quaternius Classic","name":"Classic · Farmer Male","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-male-farmer.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularcharacters.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-male-king","group":"Quaternius Classic","name":"Classic · King Male","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-male-king.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularcharacters.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-male-punk","group":"Quaternius Classic","name":"Classic · Punk Male","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-male-punk.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularcharacters.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-male-spacesuit","group":"Quaternius Classic","name":"Classic · Astronaut Male","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-male-spacesuit.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularcharacters.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-male-swat","group":"Quaternius Classic","name":"Classic · Tactical Uniform Male","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-male-swat.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularcharacters.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-male-worker","group":"Quaternius Classic","name":"Classic · Worker Male","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-male-worker.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularcharacters.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-female-adventurer","group":"Quaternius Classic","name":"Classic · Adventurer Female","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-female-adventurer.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularwomen.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-female-medieval","group":"Quaternius Classic","name":"Classic · Medieval Female","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-female-medieval.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularwomen.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-female-scifi","group":"Quaternius Classic","name":"Classic · Sci-Fi Female","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-female-scifi.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularwomen.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-female-soldier","group":"Quaternius Classic","name":"Classic · Uniform Female","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-female-soldier.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularwomen.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-female-suit","group":"Quaternius Classic","name":"Classic · Business Female","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-female-suit.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularwomen.html","compatibility":"Native classic rig and animations"},
  {"id":"qclassic-female-witch","group":"Quaternius Classic","name":"Classic · Witch Female","family":"Classic modular source actor","kind":"3d","optional":true,"file":"character-assets/quaternius-classic/qclassic-female-witch.glb","license":"CC0","source":"https://quaternius.com/packs/ultimatemodularwomen.html","compatibility":"Native classic rig and animations"},
  {id:'vitruvian-male',group:'Vitruvian',name:'Realistic Male',family:'Realistic actor',kind:'3d',file:'character-assets/vitruvian/male.glb',qualityFile:'character-assets/vitruvian/male-4k.glb',license:'CC0',source:'https://github.com/Upliner/CharMorph-Vitruvian',compatibility:'3D Film Pro · PS2 adaptation · mixed media'},
  {id:'vitruvian-female',group:'Vitruvian',name:'Realistic Female',family:'Realistic actor',kind:'3d',file:'character-assets/vitruvian/female.glb',qualityFile:'character-assets/vitruvian/female-4k.glb',license:'CC0',source:'https://github.com/Upliner/CharMorph-Vitruvian',compatibility:'3D Film Pro · PS2 adaptation · mixed media'},
  {id:'vitruvian-male-casual',group:'Vitruvian',name:'Casual sweatshirt & jeans',family:'Fitted garment',kind:'3d',wardrobeFor:'vitruvian-male',file:'character-assets/wardrobe/vitruvian-male-casual.glb',qualityFile:'character-assets/wardrobe/vitruvian-male-casual-4k.glb',license:'CC0',source:'https://static.makehumancommunity.org/assets/assetpacks.html',compatibility:'Fitted complete actor'},
  {id:'vitruvian-female-casual',group:'Vitruvian',name:'Casual outfit',family:'Fitted garment',kind:'3d',wardrobeFor:'vitruvian-female',file:'character-assets/wardrobe/vitruvian-female-casual.glb',qualityFile:'character-assets/wardrobe/vitruvian-female-casual-4k.glb',license:'CC0',source:'https://static.makehumancommunity.org/assets/assetpacks.html',compatibility:'Fitted complete actor'},
  {id:'charcreator-hoodie',group:'CharacterCreator',name:'Casual hoodie + jeans',family:'Native fitted wardrobe actor',kind:'3d',optional:true,rigSource:'quaternius',file:'character-assets/charactercreator-native/hoodie.glb',license:'CC0',source:'https://github.com/kblood/CharacterCreator/tree/e41b9b4368fe923ea2d83e4e635b898ce233d815',compatibility:'Original 53-joint character and source outfit'},
  {id:'charcreator-jacket',group:'CharacterCreator',name:'Casual jacket + jeans',family:'Native fitted wardrobe actor',kind:'3d',optional:true,rigSource:'quaternius',file:'character-assets/charactercreator-native/jacket.glb',license:'CC0',source:'https://github.com/kblood/CharacterCreator/tree/e41b9b4368fe923ea2d83e4e635b898ce233d815',compatibility:'Original 53-joint character and source outfit'},
  {id:'arc3d-suit',hiddenFromGallery:true,group:'Arc mascot 3D',name:'Black suit',family:'Native humanoid rig · Arc mascot',kind:'3d',optional:true,arcHumanoid:true,rigSource:'quaternius',file:'character-assets/arc-3d-v3-headfix/suit.glb',license:'Private Arc artwork + CC0 source rig',compatibility:'Reusable Arc character · genuine skinned garments'},
  {id:'arc3d-tracksuit',hiddenFromGallery:true,group:'Arc mascot 3D',name:'Navy camouflage tracksuit',family:'Native humanoid rig · Arc mascot',kind:'3d',optional:true,arcHumanoid:true,rigSource:'quaternius',file:'character-assets/arc-3d-depth-glasses/tracksuit.glb',license:'Private Arc artwork + CC0 source rig',compatibility:'Reusable Arc character · genuine skinned garments'},
  {id:'arc3d-classic',group:'Arc mascot 3D',name:'Arc · Quaternius Classic',family:'Native low-poly actor',kind:'3d',optional:true,arcHumanoid:true,rigSource:'classic',arcDefaultLook:'arc-illustrated',arcDefaultOutfit:'classic-arc-blue',file:'character-assets/arc-3d-depth-glasses/classic.glb',license:'Private Arc artwork + CC0 source actor',compatibility:'Original Classic rig and style'},
  {id:'arc3d-vitruvian',hiddenFromGallery:true,group:'Arc mascot 3D',name:'Arc · Vitruvian',family:'Realistic native actor',kind:'3d',optional:true,arcHumanoid:true,rigSource:'vitruvian',arcDefaultLook:'arc-natural',file:'character-assets/arc-3d-depth-glasses/vitruvian.glb',license:'Private Arc artwork + CC0 source actor',compatibility:'Original Vitruvian skeleton and geometry'},
  {id:'arc3d-ps2',hiddenFromGallery:true,group:'Arc mascot 3D',name:'Arc · PS2',family:'Retro game actor',kind:'3d',optional:true,arcHumanoid:true,rigSource:'ps2',arcDefaultLook:'arc-natural',file:'character-assets/arc-3d-depth-glasses/ps2.glb',license:'Private Arc artwork + MIT Rocketbox source actor',compatibility:'Native Rocketbox PS2 rig and style'},
  {id:'gym-pro-male',group:'Gym Explainer Pro',name:'Anatomical Male',family:'Muscle teaching rig',kind:'3d',file:'gym-explainer/pro/human-muscle-rig.glb',license:'CC BY 4.0',source:'https://github.com/robin38n/human-muscle-rig',compatibility:'Gym Explainer · educational anatomy cutaways'},
  {id:'gym-pro-female',group:'Gym Explainer Pro',name:'Anatomical Female',family:'Muscle teaching rig',kind:'3d',file:'gym-explainer/pro/human-muscle-rig.female.glb',license:'CC BY 4.0',source:'https://github.com/robin38n/human-muscle-rig',compatibility:'Gym Explainer · educational anatomy cutaways'},
]);
const missing=()=>Object.assign(new Error('Character asset is not installed.'),{code:404});
export async function characterFile(repo,id,quality='optimized'){
  const item=reusableModels.find(a=>a.id===id);if(!item)return null;
  const filename=quality==='optimized'?item.file:quality==='4k'?item.qualityFile:null;if(!filename)return null;
  try{
    const root=await realpath(path.join(repo,'templates','styles'));
    const file=await realpath(path.join(root,filename));
    const info=await stat(file);
    if(!isInside(file,root)||!info.isFile())return null;
    return {file,bytes:info.size};
  }catch{return null;}
}
export const quaterniusAttachments=Object.freeze({
  buzzed:'hair/Hair_Buzzed.glb',simpleParted:'hair/Hair_SimpleParted.glb',beard:'hair/Hair_Beard.glb',
  buns:'hair/Hair_Buns.glb',buzzedFemale:'hair/Hair_BuzzedFemale.glb',long:'hair/Hair_Long.glb',
  maleLight:'male-light.png',femaleLight:'female-light.png',
});
export async function quaterniusAttachmentFile(repo,id){
  const entry=Object.hasOwn(quaterniusAttachments,id)?quaterniusAttachments[id]:null;if(!entry)return null;
  try {
    const root=await realpath(path.join(repo,'templates','styles','character-assets','quaternius'));
    const file=await realpath(path.join(root,entry)),info=await stat(file);
    if(!isInside(file,root)||!info.isFile())return null;
    return {file,bytes:info.size,type:entry.endsWith('.png')?'image/png':'model/gltf-binary'};
  }catch{return null;}
}
export async function vitruvianVariantFile(repo,sex){
  if(!['male','female'].includes(sex))return null;
  try{
    const root=await realpath(path.join(repo,'templates','styles','character-assets','vitruvian','variants'));
    const file=await realpath(path.join(root,sex+'-variants.json')),info=await stat(file);
    return isInside(file,root)&&info.isFile()?{file,bytes:info.size}:null;
  }catch{return null;}
}
export async function vitruvianBodyPresetFile(repo,sex){
 if(!['male','female'].includes(sex))return null;
 try{const root=await realpath(path.join(repo,'templates','styles','character-assets','vitruvian','variants'));
 const file=await realpath(path.join(root,sex+'-body-presets.json')),info=await stat(file);
 return isInside(file,root)&&info.isFile()?{file,bytes:info.size}:null;}catch{return null;}
}
export async function vitruvianEyeFile(repo,quality){
  if(!['1k','4k'].includes(quality))return null;
  try{
    const root=await realpath(path.join(repo,'templates','styles','character-assets','vitruvian','variants'));
    const file=await realpath(path.join(root,'sclera-alpha-'+quality+'.png')),info=await stat(file);
    return isInside(file,root)&&info.isFile()?{file,bytes:info.size}:null;
  }catch{return null;}
}
export async function vitruvianDenseHairFile(repo){
  try{
    const root=await realpath(path.join(repo,'templates','styles','character-assets','vitruvian','variants'));
    const file=await realpath(path.join(root,'female-Bob.json')),info=await stat(file);
    return isInside(file,root)&&info.isFile()?{file,bytes:info.size}:null;
  }catch{return null;}
}
export const vitruvianCardHairs=Object.freeze({
  'male-short01':{name:'Short swept',sex:'male'},'male-short02':{name:'Natural crop',sex:'male'},
  'female-ponytail01':{name:'Ponytail',sex:'female'},'female-bob02':{name:'Side-swept bob',sex:'female'},
});
export async function vitruvianCardHairFile(repo,id){
  if(!Object.hasOwn(vitruvianCardHairs,id))return null;
  try{const root=await realpath(path.join(repo,'templates','styles','character-assets','vitruvian','hair'));
    const file=await realpath(path.join(root,id+'.glb')),info=await stat(file);return isInside(file,root)&&info.isFile()?{file,bytes:info.size}:null;
  }catch{return null;}
}
export const fittedVitruvianWardrobes=Object.freeze({
 'male-highrise-shorts':{sex:'male',name:'High-rise relaxed knee-length training shorts',replace:['Athletic shorts'],presets:['athletic','lean','average'],applyMask:true,requiresCoverage:true,coverageFile:'male-highrise-shorts-coverage',preferred:true},
 'male-highrise-performance':{sex:'male',name:'Graphite performance tank + high-rise shorts',model:'male-performance-tank',additional:['male-highrise-shorts'],replace:['Athletic shorts'],presets:['athletic','lean','average'],applyMask:true,requiresCoverage:true,coverageFile:'male-highrise-performance-coverage'},
 'female-highrise-outfit':{sex:'female',name:'Cream performance tank + navy high-rise shorts',model:'female-performance-tank',additional:['female-highrise-shorts'],replace:['Athletic shorts','Athletic shirt'],presets:['athletic','lean','average'],applyMask:true,requiresCoverage:true,coverageFile:'female-highrise-outfit-coverage',preferred:true},
 'female-highrise-shorts':{sex:'female',name:'High-rise relaxed training shorts',replace:['Athletic shorts'],presets:['athletic','lean','average','fuller'],applyMask:true,requiresCoverage:true,coverageFile:'female-highrise-shorts-coverage',hiddenFromGallery:true},
 'male-athletic-shorts':{sex:'male',name:'Tailored athletic shorts',replace:['Athletic shorts'],presets:['athletic']},
 'male-technical-tee':{sex:'male',name:'Technical tee + tailored shorts',replace:['Athletic shorts'],presets:['athletic'],additional:['male-athletic-shorts']},
 'male-athletic-shirt':{sex:'male',name:'Native Vitruvian athletic-cut tee + tailored shorts',replace:['Athletic shorts'],presets:['athletic'],applyMask:true,additional:['male-athletic-shorts']},
 'male-regular-shirt':{sex:'male',name:'Native Vitruvian regular-fit tee + tailored shorts',replace:['Athletic shorts'],presets:['athletic'],applyMask:true,additional:['male-athletic-shorts'],hiddenFromGallery:true},
 'male-native-shirt':{sex:'male',name:'Native Vitruvian fitted shirt + tailored shorts',replace:['Athletic shorts'],presets:['athletic'],applyMask:true,additional:['male-athletic-shorts']},
 'female-navy-tracksuit':{sex:'female',name:'Navy zip track jacket + tapered joggers',model:'vitruvian-female-track-jacket',additional:['female-track-joggers'],replace:['Athletic shorts','Athletic shirt'],presets:['athletic']},
 'female-track-joggers':{sex:'female',name:'Track joggers (paired garment)',model:'vitruvian-female-track-joggers',replace:['Athletic shorts'],presets:['athletic'],hiddenFromGallery:true},
 'female-athletic':{sex:'female',name:'Athletic top and leggings',replace:['Athletic shorts','Athletic shirt'],presets:['athletic']},
 'female-native-pants':{sex:'female',name:'Native Vitruvian pants',replace:['Athletic shorts'],presets:['athletic'],applyMask:true},
 'female-native-shirt':{sex:'female',name:'Native Vitruvian shirt',replace:['Athletic shirt'],presets:['athletic'],applyMask:true,hiddenFromGallery:true},
 'female-athletic-native-outfit':{sex:'female',name:'Native Vitruvian athletic-cut tee + pants',replace:['Athletic shorts','Athletic shirt'],presets:['athletic'],applyMask:true,model:'female-athletic-shirt',additional:['female-native-pants']},
 'female-native-outfit':{sex:'female',name:'Native Vitruvian shirt + pants',replace:['Athletic shorts','Athletic shirt'],presets:['athletic'],applyMask:true,model:'female-native-shirt',additional:['female-native-pants']},
});
export async function fittedVitruvianWardrobeFile(repo,id,kind){
 if(!Object.hasOwn(fittedVitruvianWardrobes,id)||!['model','coverage'].includes(kind))return null;
 try{const root=await realpath(path.join(repo,'templates','styles','character-assets','vitruvian','wardrobe'));
 const file=await realpath(path.join(root,(kind==='model'?(fittedVitruvianWardrobes[id].model??id):(fittedVitruvianWardrobes[id].coverageFile??id))+(kind==='model'?'.glb':'.json'))),info=await stat(file);
 return isInside(file,root)&&info.isFile()?{file,bytes:info.size}:null;}catch{return null;}
}
export const fittedQuaterniusWardrobes=Object.freeze(Object.fromEntries(['male','female'].flatMap(sex=>['peasant','ranger'].flatMap(style=>[1,2,3].map(color=>{
 const id='q-'+sex+'-'+style+'-'+color;return [id,{sex,style,color,name:'Fantasy · '+(style==='peasant'?'Peasant':'Ranger')+' · '+['Source color','Color 2','Color 3'][color-1],family:'quaternius-fantasy',model:sex+'-'+style+'.glb',texture:color>1?style+'-color-'+color+'.png':null}];
})))));
export async function fittedQuaterniusWardrobeFile(repo,id,kind){
 const spec=Object.hasOwn(fittedQuaterniusWardrobes,id)?fittedQuaterniusWardrobes[id]:null;
 const rel=kind==='model'?spec?.model:kind==='color'?spec?.texture:null;if(!rel)return null;
 try{const root=await realpath(path.join(repo,'templates','styles','character-assets','quaternius','fantasy-wardrobe'));const file=await realpath(path.join(root,rel)),info=await stat(file);return isInside(file,root)&&info.isFile()?{file,bytes:info.size}:null;}catch{return null;}
}
export const fittedModernWardrobes=Object.freeze({
 'classic-modern-purple':{family:'classic-modern',name:'Purple hoodie + joggers',file:'quaternius-classic/modern-wardrobe/purple.glb'},
 'classic-modern-navy':{family:'classic-modern',name:'Navy camo colorblock tracksuit',file:'quaternius-classic/modern-wardrobe/navy.glb'},
 'classic-modern-blue':{family:'classic-modern',name:'Arc Blue Camo (No Logo)',file:'quaternius-classic/modern-wardrobe/blue.glb'},
 'classic-modern-burgundy':{family:'classic-modern',name:'Burgundy track jacket + pants',file:'quaternius-classic/modern-wardrobe/burgundy.glb'},
 'classic-modern-gym':{family:'classic-modern',arcExclude:true,name:'White gym tank + geometric shorts',file:'quaternius-classic/modern-wardrobe/gym.glb'},
 'classic-arc-navy':{family:'classic-modern',arcOnly:true,name:'Arc branded navy camo tracksuit',file:'quaternius-classic/modern-wardrobe/arc-navy.glb'},
 'classic-arc-blue':{family:'classic-modern',arcOnly:true,name:'Arc Blue Camo (Logo)',file:'quaternius-classic/modern-wardrobe/arc-blue.glb'},
 'classic-arc-blue-hood':{family:'classic-modern',arcOnly:true,name:'Arc Blue Camo (Hood Up)',file:'quaternius-classic/modern-wardrobe/arc-blue-hood.glb'},
 'classic-arc-gym':{family:'classic-modern',arcOnly:true,name:'Arc navy gym tank + geometric shorts',file:'quaternius-classic/modern-wardrobe/arc-gym.glb'},
 'classic-arc-pajamas':{family:'classic-modern',arcOnly:true,name:'Arc black tee + plaid pajamas',storyVariant:'pajamas',sourceActor:'qclassic-male-casual-2',file:'quaternius-classic/modern-wardrobe/purple.glb'},
 'classic-arc-bathrobe':{family:'classic-modern',arcOnly:true,name:'Arc cream bathrobe + plaid pajamas',storyVariant:'bathrobe',file:'quaternius-classic/modern-wardrobe/burgundy.glb'},

 'oyasu-snow-day-wine':{family:'classic-modern',sex:'male',name:'Oyasu Snow Day | Washed Wine',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-wine.glb'},
 'oyasu-snow-day-wine-female':{family:'classic-modern',sex:'female',name:'Oyasu Snow Day | Washed Wine',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-wine-female.glb'},
 'oyasu-snow-day-black':{family:'classic-modern',sex:'male',name:'Oyasu Snow Day | Washed Black',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-black.glb'},
 'oyasu-snow-day-black-female':{family:'classic-modern',sex:'female',name:'Oyasu Snow Day | Washed Black',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-black-female.glb'},
 'oyasu-snow-day-glacier':{family:'classic-modern',sex:'male',name:'Oyasu Snow Day | Glacier Grey',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-glacier.glb'},
 'oyasu-snow-day-glacier-female':{family:'classic-modern',sex:'female',name:'Oyasu Snow Day | Glacier Grey',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-glacier-female.glb'},
 'oyasu-snow-day-blue':{family:'classic-modern',sex:'male',name:'Oyasu Snow Day | Washed Blue',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-blue.glb'},
 'oyasu-snow-day-blue-female':{family:'classic-modern',sex:'female',name:'Oyasu Snow Day | Washed Blue',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-blue-female.glb'},
 'oyasu-snow-day-stone':{family:'classic-modern',sex:'male',name:'Oyasu Snow Day | Stone Grey',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-stone.glb'},
 'oyasu-snow-day-stone-female':{family:'classic-modern',sex:'female',name:'Oyasu Snow Day | Stone Grey',file:'quaternius-classic/modern-wardrobe/oyasu-snow-day-stone-female.glb'},

 'oyasu-alpine-club-pink':{family:'classic-modern',sex:'male',name:'Oyasu Alpine Club | Blush Pink + Cream',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-pink.glb'},
 'oyasu-alpine-club-pink-female':{family:'classic-modern',sex:'female',name:'Oyasu Alpine Club | Blush Pink + Cream',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-pink-female.glb'},
 'oyasu-alpine-club-forest':{family:'classic-modern',sex:'male',name:'Oyasu Alpine Club | Forest Green + Orange',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-forest.glb'},
 'oyasu-alpine-club-forest-female':{family:'classic-modern',sex:'female',name:'Oyasu Alpine Club | Forest Green + Orange',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-forest-female.glb'},
 'oyasu-alpine-club-brown':{family:'classic-modern',sex:'male',name:'Oyasu Alpine Club | Chocolate + Cream',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-brown.glb'},
 'oyasu-alpine-club-brown-female':{family:'classic-modern',sex:'female',name:'Oyasu Alpine Club | Chocolate + Cream',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-brown-female.glb'},
 'oyasu-alpine-club-navy':{family:'classic-modern',sex:'male',name:'Oyasu Alpine Club | Navy + Butter Yellow',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-navy.glb'},
 'oyasu-alpine-club-navy-female':{family:'classic-modern',sex:'female',name:'Oyasu Alpine Club | Navy + Butter Yellow',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-navy-female.glb'},
 'oyasu-alpine-club-grey':{family:'classic-modern',sex:'male',name:'Oyasu Alpine Club | Heather Grey + Crimson',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-grey.glb'},
 'oyasu-alpine-club-grey-female':{family:'classic-modern',sex:'female',name:'Oyasu Alpine Club | Heather Grey + Crimson',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-grey-female.glb'},
 'oyasu-alpine-club-red':{family:'classic-modern',sex:'male',name:'Oyasu Alpine Club | Red + Navy',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-red.glb'},
 'oyasu-alpine-club-red-female':{family:'classic-modern',sex:'female',name:'Oyasu Alpine Club | Red + Navy',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-red-female.glb'},
 'oyasu-alpine-club-black':{family:'classic-modern',sex:'male',name:'Oyasu Alpine Club | Black + Cream',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-black.glb'},
 'oyasu-alpine-club-black-female':{family:'classic-modern',sex:'female',name:'Oyasu Alpine Club | Black + Cream',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-black-female.glb'},
 'oyasu-alpine-club-ivory':{family:'classic-modern',sex:'male',name:'Oyasu Alpine Club | Ivory + Navy',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-ivory.glb'},
 'oyasu-alpine-club-ivory-female':{family:'classic-modern',sex:'female',name:'Oyasu Alpine Club | Ivory + Navy',file:'quaternius-classic/modern-wardrobe/oyasu-alpine-club-ivory-female.glb'},

 'arc-track':{family:'quaternius-streetwear',name:'Arc navy camo tracksuit + sneakers',file:'quaternius/streetwear/arc-track.glb'},
 'gym-performance':{family:'quaternius-streetwear',name:'White gym tank + geometric shorts',file:'quaternius/streetwear/gym-performance.glb'},
});
export async function fittedModernWardrobeFile(repo,id){
 const spec=Object.hasOwn(fittedModernWardrobes,id)?fittedModernWardrobes[id]:null;if(!spec)return null;
 try{const root=await realpath(path.join(repo,'templates','styles','character-assets'));const file=await realpath(path.join(root,spec.file)),info=await stat(file);return isInside(file,root)&&info.isFile()?{file,bytes:info.size}:null;}catch{return null;}
}
export function setupCharacterAssets(route,repo){
  route('GET','/api/studio/character-assets/modern-wardrobe/:id',async(_req,_url,{id},res)=>{
    const item=await fittedModernWardrobeFile(repo,id);if(!item)throw missing();res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
  });
 route('GET','/api/studio/character-assets/quaternius/wardrobe/:id/:kind',async(_req,_url,{id,kind},res)=>{
 const item=await fittedQuaterniusWardrobeFile(repo,id,kind);if(!item)throw missing();res.writeHead(200,{'Content-Type':kind==='model'?'model/gltf-binary':'image/png','Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
 });
  route('GET','/api/studio/character-assets/vitruvian/wardrobe/:id/:kind',async(_req,_url,{id,kind},res)=>{
    const item=await fittedVitruvianWardrobeFile(repo,id,kind);if(!item)throw missing();res.writeHead(200,{'Content-Type':kind==='model'?'model/gltf-binary':'application/json','Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets/vitruvian/body-presets/:sex',async(_req,_url,{sex},res)=>{
    const item=await vitruvianBodyPresetFile(repo,sex);if(!item)throw missing();res.writeHead(200,{'Content-Type':'application/json','Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets/vitruvian/card-hair/:name',async(_req,_url,{name},res)=>{
    const item=await vitruvianCardHairFile(repo,name);if(!item)throw missing();res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets/vitruvian/hair/female-bob',async(_req,_url,_params,res)=>{
    const item=await vitruvianDenseHairFile(repo);if(!item)throw missing();res.writeHead(200,{'Content-Type':'application/json','Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets/vitruvian/eye-alpha/:quality',async(_req,_url,{quality},res)=>{
    const item=await vitruvianEyeFile(repo,quality);if(!item)throw missing();res.writeHead(200,{'Content-Type':'image/png','Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets/vitruvian/variants/:sex',async(_req,_url,{sex},res)=>{
    const item=await vitruvianVariantFile(repo,sex);if(!item)throw missing();
    res.writeHead(200,{'Content-Type':'application/json','Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets/quaternius/attachment/:name',async(_req,_url,{name},res)=>{
    const item=await quaterniusAttachmentFile(repo,name);if(!item)throw missing();
    res.writeHead(200,{'Content-Type':item.type,'Content-Length':item.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    createReadStream(item.file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets',async()=>(await Promise.all(reusableModels.map(async({file,qualityFile,...item})=>{
    const ready=await characterFile(repo,item.id);
        const url=ready?'/api/studio/character-assets/'+item.id:null;
    const high=qualityFile?await characterFile(repo,item.id,'4k'):null;
    const qualities=qualityFile?[
      {id:'optimized',label:'Optimized · live preview',available:!!ready,bytes:ready?.bytes??null,url},
      {id:'4k',label:'4K · cinematic',available:!!high,bytes:high?.bytes??null,url:high?'/api/studio/character-assets/'+item.id+'/4k':null},
    ]:undefined;
    const sex=item.id==='vitruvian-male'?'male':item.id==='vitruvian-female'?'female':null;const variants=sex?await vitruvianVariantFile(repo,sex):null;
    const cardHairs=sex?(await Promise.all(Object.entries(vitruvianCardHairs).filter(([,h])=>h.sex===sex).map(async([id,h])=>(await vitruvianCardHairFile(repo,id))?{id,name:h.name,url:'/api/studio/character-assets/vitruvian/card-hair/'+id}:null))).filter(Boolean):[];
    let outfits=sex?(await Promise.all(Object.entries(fittedVitruvianWardrobes).filter(([,w])=>w.sex===sex&&!w.hiddenFromGallery).map(async([id,w])=>{const model=await fittedVitruvianWardrobeFile(repo,id,'model'),coverage=await fittedVitruvianWardrobeFile(repo,id,'coverage');const parts=await Promise.all((w.additional??[]).map(x=>fittedVitruvianWardrobeFile(repo,x,'model')));return model&&parts.every(Boolean)&&(!w.requiresCoverage||coverage)?{id,...w,partUrls:(w.additional??[]).map(x=>'/api/studio/character-assets/vitruvian/wardrobe/'+x+'/model'),url:'/api/studio/character-assets/vitruvian/wardrobe/'+id+'/model',coverageUrl:coverage?'/api/studio/character-assets/vitruvian/wardrobe/'+id+'/coverage':null}:null;}))).filter(Boolean):[];
    const qsex=item.id==='quaternius-male'?'male':item.id==='quaternius-female'?'female':null;
    if(qsex){outfits=(await Promise.all(Object.entries(fittedQuaterniusWardrobes).filter(([,w])=>w.sex===qsex).map(async([id,w])=>{const model=await fittedQuaterniusWardrobeFile(repo,id,'model'),color=w.texture?await fittedQuaterniusWardrobeFile(repo,id,'color'):null;return model&&(!w.texture||color)?{id,name:w.name,family:w.family,url:'/api/studio/character-assets/quaternius/wardrobe/'+id+'/model',colorUrl:color?'/api/studio/character-assets/quaternius/wardrobe/'+id+'/color':null}:null;}))).filter(Boolean);}
    const modernFamily=(item.id.startsWith('qclassic-')||item.id==='arc3d-classic')?'classic-modern':item.id==='quaternius-male'?'quaternius-streetwear':null;
    if(modernFamily){const modern=(await Promise.all(Object.entries(fittedModernWardrobes).filter(([,w])=>w.family===modernFamily&&(!w.arcOnly||item.id==='arc3d-classic')&&(!w.arcExclude||item.id!=='arc3d-classic')&&(modernFamily!=='classic-modern'||(item.id.startsWith('qclassic-female-')?w.sex==='female':w.sex!=='female'))).map(async([id,w])=>(await fittedModernWardrobeFile(repo,id))&&(!w.sourceActor||await characterFile(repo,w.sourceActor))?{id,name:w.name,family:w.family,arc:item.id==='arc3d-classic',url:'/api/studio/character-assets/modern-wardrobe/'+id,...(w.storyVariant?{storyVariant:w.storyVariant}:{}),...(w.sourceActor?{partUrls:['/api/studio/character-assets/'+w.sourceActor]}:{})}:null))).filter(Boolean);outfits.push(...modern);}
    return {...item,outfits,available:!!ready,bytes:ready?.bytes??null,url,qualities,cardHairs,bodyPresetUrl:sex&&await vitruvianBodyPresetFile(repo,sex)?'/api/studio/character-assets/vitruvian/body-presets/'+sex:null,identityUrl:variants?'/api/studio/character-assets/vitruvian/variants/'+sex:null,denseHairUrl:sex==='female'&&await vitruvianDenseHairFile(repo)?'/api/studio/character-assets/vitruvian/hair/female-bob':null};
  }))).filter(item=>!(item.wardrobeFor||item.optional)||item.available));
  route('GET','/api/studio/character-assets/gym-basic/:sex',async(_req,_url,{sex},res)=>{
    if(!['male','female'].includes(sex))throw missing();
    const root=await realpath(path.join(repo,'templates','styles','gym-explainer','webgl'));
    const file=await realpath(path.join(root,'athlete-'+sex+'.json'));
    if(!isInside(file,root)||!(await stat(file)).isFile())throw missing();
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets/:id/4k',async(_req,_url,{id},res)=>{
    const result=await characterFile(repo,id,'4k');if(!result)throw missing();
    res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Length':result.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    createReadStream(result.file).on('error',()=>res.destroy()).pipe(res);
  });
  route('GET','/api/studio/character-assets/:id',async(_req,_url,{id},res)=>{
    const result=await characterFile(repo,id);if(!result)throw missing();
    res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Length':result.bytes,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    createReadStream(result.file).on('error',()=>res.destroy()).pipe(res);
  });
}
