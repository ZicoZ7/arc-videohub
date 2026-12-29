import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {characterFile,reusableModels,setupCharacterAssets,quaterniusAttachmentFile,vitruvianVariantFile,vitruvianEyeFile,vitruvianCardHairFile,fittedQuaterniusWardrobeFile,fittedVitruvianWardrobeFile,fittedModernWardrobeFile,fittedModernWardrobes} from './character-assets.js';

test('shared assets expose only specific catalog model files and honest availability',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'character-assets-'));
 try{
  const model=reusableModels.find(x=>x.id==='quaternius-male');
  const file=path.join(root,'templates','styles',model.file);
  await mkdir(path.dirname(file),{recursive:true});
  await writeFile(file,Buffer.from('fixture-model'));
  const result=await characterFile(root,model.id);
  assert.equal(result.bytes,13);
  assert.equal(await characterFile(root,'quaternius-female'),null);
  assert.equal(await characterFile(root,'../private'),null);
  const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);
  const catalog=await routes.get('GET /api/studio/character-assets')();
  assert.equal(catalog.length,6);assert.equal(catalog.filter(m=>m.available).length,1);
  const ready=catalog.find(x=>x.id===model.id);
  assert.equal(ready.url,'/api/studio/character-assets/quaternius-male');
  assert.equal(ready.file,undefined);
  assert.equal(catalog.find(x=>x.id==='quaternius-female').url,null);
 }finally{await rm(root,{recursive:true,force:true});}
});

test('only declared Vitruvian quality files and Quaternius attachments are served',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'character-quality-'));
 try{
  const styles=path.join(root,'templates','styles');
  const put=async(rel,bytes)=>{const dest=path.join(styles,rel);await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,Buffer.alloc(bytes));};
  await put('character-assets/vitruvian/male.glb',3);
  await put('character-assets/vitruvian/male-4k.glb',11);
  await put('character-assets/quaternius/hair/Hair_Buzzed.glb',4);
  await put('character-assets/quaternius/male-light.png',7);
  assert.equal((await characterFile(root,'vitruvian-male')).bytes,3);
  assert.equal((await characterFile(root,'vitruvian-male','4k')).bytes,11);
  assert.equal(await characterFile(root,'vitruvian-male','../private'),null);
  assert.equal(await characterFile(root,'quaternius-male','4k'),null);
  assert.equal(await characterFile(root,'vitruvian-female','4k'),null);
  assert.equal((await quaterniusAttachmentFile(root,'buzzed')).type,'model/gltf-binary');
  assert.equal((await quaterniusAttachmentFile(root,'maleLight')).type,'image/png');
  assert.equal(await quaterniusAttachmentFile(root,'../male.glb'),null);
  assert.equal(await quaterniusAttachmentFile(root,'constructor'),null);
  const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);
  const catalog=await routes.get('GET /api/studio/character-assets')();
  const male=catalog.find(x=>x.id==='vitruvian-male');
  assert.deepEqual(male.qualities.map(q=>[q.id,q.available,q.bytes,q.url]),[['optimized',true,3,'/api/studio/character-assets/vitruvian-male'],['4k',true,11,'/api/studio/character-assets/vitruvian-male/4k']]);
  assert.equal(male.file,undefined);assert.equal(male.qualityFile,undefined);
  assert.equal(catalog.find(x=>x.id==='vitruvian-female').qualities[1].available,false);
  assert.equal(catalog.find(x=>x.id==='quaternius-male').qualities,undefined);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('identity and wardrobe catalogue exposes only installed exact models and eye texture paths',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'character-wardrobe-'));
 try{
   const styles=path.join(root,'templates','styles');
   const put=async(rel,bytes)=>{const dest=path.join(styles,rel);await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,Buffer.alloc(bytes));};
   await put('character-assets/vitruvian/variants/male-variants.json',6);
   await put('character-assets/vitruvian/variants/sclera-alpha-1k.png',9);
   await put('character-assets/wardrobe/vitruvian-male-casual.glb',12);
   assert.equal((await vitruvianVariantFile(root,'male')).bytes,6);
   assert.equal(await vitruvianVariantFile(root,'../male'),null);
   assert.equal(await vitruvianVariantFile(root,'female'),null);
   assert.equal((await vitruvianEyeFile(root,'1k')).bytes,9);
   assert.equal(await vitruvianEyeFile(root,'../../private'),null);
   assert.equal(await vitruvianEyeFile(root,'4k'),null);
   const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);
   const catalog=await routes.get('GET /api/studio/character-assets')();
   const male=catalog.find(x=>x.id==='vitruvian-male');
   assert.equal(male.identityUrl,'/api/studio/character-assets/vitruvian/variants/male');
   const outfit=catalog.find(x=>x.id==='vitruvian-male-casual');
   assert.equal(outfit.wardrobeFor,'vitruvian-male');assert.equal(outfit.bytes,12);assert.equal(outfit.qualities[1].available,false);
   assert.equal(catalog.find(x=>x.id==='vitruvian-female-casual'),undefined);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('rejected Arc projection never appears in catalog; verified replacement is opt-in only',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'arc-native-models-'));
 try{
  const dest=path.join(root,'templates','styles','character-assets','arc-3d-v3-headfix','suit.glb');
  const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);
  const get=routes.get('GET /api/studio/character-assets');
  assert.equal((await get()).filter(x=>x.arcHumanoid).length,0);
  await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,Buffer.alloc(20));
  const arc=(await get()).filter(x=>x.arcHumanoid);assert.equal(arc.length,1);assert.equal(arc[0].id,'arc3d-suit');assert.equal(arc[0].rigSource,'quaternius');assert.equal(arc[0].url,'/api/studio/character-assets/arc3d-suit');assert.equal(arc[0].file,undefined);
  assert.equal(await characterFile(root,'arc3d-tracksuit'),null);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('card hairstyles only expose exact installed source GLBs for the correct sex',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'hair-cards-'));
 try{
  const base=path.join(root,'templates','styles','character-assets','vitruvian','hair');await mkdir(base,{recursive:true});await writeFile(path.join(base,'male-short01.glb'),Buffer.alloc(9));
  assert.equal((await vitruvianCardHairFile(root,'male-short01')).bytes,9);assert.equal(await vitruvianCardHairFile(root,'../private'),null);assert.equal(await vitruvianCardHairFile(root,'male-short02'),null);
  const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);
  const catalog=await routes.get('GET /api/studio/character-assets')();assert.deepEqual(catalog.find(m=>m.id==='vitruvian-male').cardHairs.map(h=>h.id),['male-short01']);assert.deepEqual(catalog.find(m=>m.id==='vitruvian-female').cardHairs,[]);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('native outfits are optional files for existing actors with exact source color and coverage routes',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'native-wardrobes-'));
 try{const put=async(rel,bytes)=>{const p=path.join(root,'templates','styles','character-assets',rel);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,Buffer.alloc(bytes));};
 await put('quaternius/fantasy-wardrobe/male-peasant.glb',17);await put('quaternius/fantasy-wardrobe/peasant-color-2.png',19);
 await put('vitruvian/wardrobe/female-native-shirt.glb',23);await put('vitruvian/wardrobe/female-native-pants.glb',27);await put('vitruvian/wardrobe/female-native-outfit.json',29);
 assert.equal((await fittedQuaterniusWardrobeFile(root,'q-male-peasant-1','model')).bytes,17);
 assert.equal((await fittedQuaterniusWardrobeFile(root,'q-male-peasant-2','color')).bytes,19);
 assert.equal(await fittedQuaterniusWardrobeFile(root,'q-male-peasant-1','color'),null);
 assert.equal(await fittedQuaterniusWardrobeFile(root,'q-female-peasant-2','model'),null);
 assert.equal(await fittedQuaterniusWardrobeFile(root,'../private','model'),null);
 assert.equal((await fittedVitruvianWardrobeFile(root,'female-native-outfit','model')).bytes,23);
 assert.equal((await fittedVitruvianWardrobeFile(root,'female-native-outfit','coverage')).bytes,29);
 const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);const cat=await routes.get('GET /api/studio/character-assets')();
 assert.deepEqual(cat.find(m=>m.id==='quaternius-male').outfits.map(o=>o.id),['q-male-peasant-1','q-male-peasant-2']);
 assert.deepEqual(cat.find(m=>m.id==='quaternius-female').outfits,[]);
 const native=cat.find(m=>m.id==='vitruvian-female').outfits;assert.ok(native.some(o=>o.id==='female-native-outfit'&&o.applyMask&&o.partUrls.length===1));assert.ok(!native.some(o=>o.id==='female-native-shirt'));
 }finally{await rm(root,{recursive:true,force:true});}
});

test('modern outfit assets stay optional and only appear on compatible original male rigs',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'modern-wardrobes-'));
 try{const put=async(rel,bytes)=>{const p=path.join(root,'templates','styles','character-assets',rel);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,Buffer.alloc(bytes));};
 for(const name of ['qclassic-male-hoodie','qclassic-male-business','qclassic-female-casual'])await put('quaternius-classic/'+name+'.glb',11);
 await put('quaternius-classic/modern-wardrobe/purple.glb',13);await put('quaternius/streetwear/arc-track.glb',17);
 assert.equal((await fittedModernWardrobeFile(root,'classic-modern-purple')).bytes,13);assert.equal((await fittedModernWardrobeFile(root,'arc-track')).bytes,17);
 assert.equal(await fittedModernWardrobeFile(root,'../private'),null);assert.equal(await fittedModernWardrobeFile(root,'classic-modern-blue'),null);
 const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);const cat=await routes.get('GET /api/studio/character-assets')();
 assert.deepEqual(cat.find(m=>m.id==='qclassic-male-hoodie').outfits.map(o=>o.id),['classic-modern-purple']);
 assert.deepEqual(cat.find(m=>m.id==='qclassic-male-business').outfits.map(o=>o.id),['classic-modern-purple']);
 assert.deepEqual(cat.find(m=>m.id==='qclassic-female-casual').outfits,[]);
 assert.deepEqual(cat.find(m=>m.id==='quaternius-male').outfits.map(o=>o.id),['arc-track']);
 assert.deepEqual(cat.find(m=>m.id==='quaternius-female').outfits,[]);
 }finally{await rm(root,{recursive:true,force:true});}
});

 test('Arc Studio has only the Classic actor and its shared wardrobe including the branded outfit',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'classic-arc-'));
 try{const put=async(rel)=>{const p=path.join(root,'templates','styles','character-assets',rel);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,Buffer.alloc(11));};
 for(const n of ['classic','tracksuit','vitruvian','ps2'])await put('arc-3d-depth-glasses/'+n+'.glb');
 await put('quaternius-classic/qclassic-male-hoodie.glb');await put('quaternius-classic/modern-wardrobe/purple.glb');await put('quaternius-classic/modern-wardrobe/arc-navy.glb');await put('quaternius-classic/modern-wardrobe/arc-blue.glb');await put('quaternius-classic/modern-wardrobe/gym.glb');await put('quaternius-classic/modern-wardrobe/arc-gym.glb');await put('quaternius-classic/modern-wardrobe/arc-blue-hood.glb');await put('quaternius-classic/modern-wardrobe/burgundy.glb');await put('quaternius-classic/qclassic-male-casual-2.glb');
 const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);const cat=await routes.get('GET /api/studio/character-assets')();
 const active=cat.filter(m=>m.arcHumanoid&&!m.hiddenFromGallery);assert.deepEqual(active.map(m=>m.id),['arc3d-classic']);assert.equal(active[0].rigSource,'classic');assert.deepEqual(active[0].outfits.map(o=>o.id),['classic-modern-purple','classic-modern-burgundy','classic-arc-navy','classic-arc-blue','classic-arc-blue-hood','classic-arc-gym','classic-arc-pajamas','classic-arc-bathrobe']);assert.equal(active[0].arcDefaultOutfit,'classic-arc-blue');assert.ok(active[0].outfits.every(o=>o.arc));assert.deepEqual(cat.find(m=>m.id==='qclassic-male-hoodie').outfits.map(o=>o.id),['classic-modern-purple','classic-modern-burgundy','classic-modern-gym']);assert.equal(active[0].outfits.find(o=>o.id==='classic-arc-pajamas').partUrls[0],'/api/studio/character-assets/qclassic-male-casual-2');assert.equal(active[0].outfits.find(o=>o.id==='classic-arc-bathrobe').storyVariant,'bathrobe');assert.equal((await characterFile(root,'arc3d-tracksuit')).bytes,11);
 }finally{await rm(root,{recursive:true,force:true});}
 });

test('high-rise garment only appears with matching coverage and explicit body presets',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'highrise-wardrobe-'));
 try{const put=async(rel)=>{const p=path.join(root,'templates','styles','character-assets','vitruvian','wardrobe',rel);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,Buffer.alloc(11));};const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);const get=routes.get('GET /api/studio/character-assets');
 await put('female-highrise-shorts.glb');assert.ok(!(await get()).find(x=>x.id==='vitruvian-female').outfits.some(x=>x.id==='female-highrise-shorts'));await put('female-highrise-shorts-coverage.json');await put('female-performance-tank.glb');assert.ok(!(await get()).find(x=>x.id==='vitruvian-female').outfits.some(x=>x.id==='female-highrise-outfit'));await put('female-highrise-outfit-coverage.json');const female=(await get()).find(x=>x.id==='vitruvian-female').outfits[0];assert.equal(female.id,'female-highrise-outfit');assert.ok(female.preferred&&female.applyMask);assert.deepEqual(female.presets,['athletic','lean','average']);assert.ok(female.coverageUrl);assert.ok(!(await get()).find(x=>x.id==='vitruvian-male').outfits.some(x=>x.id==='female-highrise-shorts'));
 }finally{await rm(root,{recursive:true,force:true});}
});

test('Oyasu Snow Day presents five compatible colorways on Arc and both Classic body rigs',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'snow-day-'));try{const put=async(rel)=>{const p=path.join(root,'templates','styles','character-assets',rel);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,Buffer.alloc(11));};
 await put('arc-3d-depth-glasses/classic.glb');await put('quaternius-classic/qclassic-male-hoodie.glb');await put('quaternius-classic/qclassic-female-casual.glb');
 const colors=['wine','black','glacier','blue','stone'];for(const col of colors)for(const suffix of ['', '-female'])await put('quaternius-classic/modern-wardrobe/oyasu-snow-day-'+col+suffix+'.glb');
 const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);const cat=await routes.get('GET /api/studio/character-assets')();for(const id of ['arc3d-classic','qclassic-male-hoodie','qclassic-female-casual']){const snow=cat.find(m=>m.id===id).outfits.filter(o=>o.id.startsWith('oyasu-snow-day-'));assert.deepEqual(snow.map(o=>o.id),colors.map(c=>'oyasu-snow-day-'+c+(id.includes('female')?'-female':'')));assert.ok(snow.every(o=>o.name.startsWith('Oyasu Snow Day')));assert.ok(snow.every(o=>o.arc===(id==='arc3d-classic')));}
 }finally{await rm(root,{recursive:true,force:true});}
});

test('Oyasu Alpine Club presents eight compatible colorways on Arc and both Classic body rigs',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'alpine-club-'));try{const put=async(rel)=>{const p=path.join(root,'templates','styles','character-assets',rel);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,Buffer.alloc(11));};
 await put('arc-3d-depth-glasses/classic.glb');await put('quaternius-classic/qclassic-male-hoodie.glb');await put('quaternius-classic/qclassic-female-casual.glb');
 const colors=['pink','forest','brown','navy','grey','red','black','ivory'];for(const col of colors)for(const suffix of ['', '-female'])await put('quaternius-classic/modern-wardrobe/oyasu-alpine-club-'+col+suffix+'.glb');
 const routes=new Map();setupCharacterAssets((method,url,fn)=>routes.set(method+' '+url,fn),root);const cat=await routes.get('GET /api/studio/character-assets')();for(const id of ['arc3d-classic','qclassic-male-hoodie','qclassic-female-casual']){const snow=cat.find(m=>m.id===id).outfits.filter(o=>o.id.startsWith('oyasu-alpine-club-'));assert.deepEqual(snow.map(o=>o.id),colors.map(c=>'oyasu-alpine-club-'+c+(id.includes('female')?'-female':'')));assert.ok(snow.every(o=>o.name.startsWith('Oyasu Alpine Club')));assert.ok(snow.every(o=>o.arc===(id==='arc3d-classic')));}
 }finally{await rm(root,{recursive:true,force:true});}
});

test('all blue camo wardrobe variants retain Arc branding and stable IDs',()=>{
 assert.equal(fittedModernWardrobes['classic-modern-blue'].name,'Arc Blue Camo (No Logo)');
 assert.equal(fittedModernWardrobes['classic-arc-blue'].name,'Arc Blue Camo (Logo)');
 assert.equal(fittedModernWardrobes['classic-arc-blue-hood'].name,'Arc Blue Camo (Hood Up)');
 assert.equal(reusableModels.find(x=>x.id==='arc3d-classic').arcDefaultOutfit,'classic-arc-blue');
});
