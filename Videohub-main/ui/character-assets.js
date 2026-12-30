const nativeFamilies=[
 {id:'basic',name:'Basic',kind:'3d',detail:'Inked dimensional white-faced people and animals',cover:'basic'},
 {id:'vice-city',name:'Skin Basic',kind:'3d',detail:'Inked dimensional people with original skin colors',cover:'vice-city'},
 {id:'wojak',name:'Wojak Basic',kind:'2d',detail:'Expressive illustrated characters',cover:'wojak'},
 {id:'wojak-pro',name:'Wojak Pro',kind:'3d',detail:'Dimensional illustrated cast',cover:'wojak-pro'},
 {id:'vice-city-pro',name:'Vice City Pro',kind:'3d',detail:'Dimensional retro cast',cover:'vice-city-pro'},
 {id:'3d-film',name:'3D Film',kind:'3d',detail:'Native character and pose library',cover:'3d-film'},
 {id:'ps2',name:'PS2',kind:'3d',detail:'Retro Rocketbox cast',cover:'ps2'},
 {id:'3d-film-pro',name:'3D Film Pro',kind:'3d',detail:'Mid-detail Rocketbox cast',cover:'3d-film-pro'},
];
const cinematicModule=()=>import('/style-previews/roblox-cinematic-anatomy-preview.js?v=1');
const named=(x)=>x.replace(/(^.|-.)/g,m=>m.toUpperCase());
const $=id=>document.getElementById(id);
const node=(tag,text,cls)=>Object.assign(document.createElement(tag),{textContent:text??'',className:cls??''});
const pick=(id,label)=>new Option(label,id);
export const blockFamilyEntries=(cast,family)=>Object.entries(cast).filter(([,spec])=>!family||(family==='rounded'?spec.silhouette==='rounded':spec.silhouette!=='rounded'));
export async function initCharacterAssets(statusPromise,mountNative,unmountNative){
  const status=await statusPromise;
  const root=$('assets'),cards=$('character-asset-cards'),filter=$('character-asset-filter'),search=$('character-asset-search'),detail=$('character-asset-info'),selector=$('character-asset-model'),canvas=$('character-asset-canvas'),flat=$('character-asset-flat'),actions=$('character-asset-actions'),angle=$('character-asset-angle'),zoom=$('character-asset-zoom'),play=$('character-asset-play'),clip=$('character-asset-clip'),name=$('character-asset-name'),note=$('character-asset-feedback'),panel=$('character-asset-preview');
  let blockInspector=null,blockOutfit='original',inspector=null,animation=0,selected=null,selEpoch=0,motion=[],dModule,dFullModule,aModule,time=0,available=[];const variants=$('character-asset-variants'),costume=$('character-asset-costume'),costumeLabel=$('character-asset-costume-label'),expression=$('character-asset-expression'),expressionLabel=$('character-asset-expression-label'),focus=$('character-asset-focus'),focusLabel=$('character-asset-focus-label'),quaterniusControls=$('quaternius-customization'),hair=$('quaternius-hair'),beard=$('quaternius-beard'),beardLabel=$('quaternius-beard-label'),tone=$('quaternius-tone'),hairTone=$('quaternius-hair-tone'),quality=$('character-asset-quality'),qualityLabel=$('character-asset-quality-label'),nativeHair=$('vitruvian-hair'),nativeHairLabel=$('vitruvian-hair-label'),lookLabel=$('vitruvian-look-label'),lighting=$('vitruvian-look'),wardrobeLabel=$('vitruvian-wardrobe-label'),wardrobe=$('vitruvian-wardrobe'),identityLabel=$('vitruvian-identity-label'),identity=$('vitruvian-identity'),hairQuick=$('vitruvian-hair-quick'),hairCards=$('vitruvian-hair-cards'),hairCloseup=$('vitruvian-hair-closeup'),wardrobeQuick=$('vitruvian-wardrobe-quick'),wardrobeCards=$('vitruvian-wardrobe-cards'),bodyQuick=$('vitruvian-body-quick'),bodyCards=$('vitruvian-body-cards'); let fittedOutfits=[],fittedChoice='original',bodyChoice='athletic',bodyPresets=[];
  let groups=nativeFamilies.filter(a=>status.edition!=='community'||status.styles?.includes(a.id)).map(a=>({...a,mode:'native'}));
  if(status.edition!=='community'||status.styles?.includes('roblox-inspired-pro'))groups.push(
    {id:'roblox-inspired-pro',name:'Roblox-inspired 3D Pro',kind:'3d',detail:'Original block and school cast; sculpted hair, expressive faces and fitted clothing',mode:'block3d',blockPro:true,castFamily:'block',cover:'roblox-inspired-pro'},
    {id:'rounded-3d-pro',name:'Rounded 3D Pro',kind:'3d',detail:'Six original rounded characters; soft silhouettes, expressive dot faces, independent hair and outfits',mode:'block3d',blockPro:true,castFamily:'rounded',cover:'rounded-3d-pro'}
  );
  if(status.edition!=='community'||status.styles?.includes('roblox-inspired'))groups.push({id:'roblox-inspired',name:'Roblox-inspired 3D',kind:'3d',detail:'Original block cast, swappable outfits, motions and expressions',mode:'block3d',cover:'roblox-inspired'});
  if(status.edition!=='community'||status.styles?.includes('roblox-inspired-pro')) {
    groups.push({id:'roblox-cinematic-anatomy',name:'Roblox 3D Pro · Aura',kind:'3d',detail:'Sculpted rounded heads, broad and lean body builds, fitted textured garments and articulated hands',mode:'block3d',blockPro:true,cinematicAnatomy:true,castFamily:'cinematic',cover:'roblox-inspired-pro'});
  }
  // Reusable models are bundled in Community as well as owner builds.
  {
    try{const r=await fetch('/api/studio/character-assets');if(!r.ok)throw Error('Asset catalog unavailable');available=await r.json();}catch(e){note.textContent=e.message}
    for(const label of ['Gym Explainer Pro','Vitruvian','Quaternius','Quaternius Classic']){
            let models=available.filter(m=>m.group===label&&!m.wardrobeFor);
      // Genuine source geometry identities are visible cards, not hidden clones or
      // separate copies of the same heavy texture maps. All share the base GLB.
      if(label==='Vitruvian')models=models.flatMap(m=>{
        if(!m.identityUrl)return [m];const male=m.id==='vitruvian-male';
        const identities=male?[['default','Male · Original'],['male-angular','Male · Angular / defined'],['male-soft','Male · Softer / leaner']]:[['default','Female · Original'],['female-strong','Female · Strong / defined'],['female-soft','Female · Softer']];
        return identities.map(([preset,name])=>({...m,id:preset==='default'?m.id:'vitruvian-'+preset,baseAssetId:m.id,identityPreset:preset,name}));
      });
      if(models.length) groups.unshift({id:label.toLowerCase().replaceAll(' ','-'),name:label,kind:'3d',detail:label==='Quaternius'?'Original Superhero skinned athletes':label==='Quaternius Classic'?'Original low-poly modular characters and outfits':models[0].family,models,mode:'glb',cover:label==='Gym Explainer Pro'?'gym-explainer':null});
    }
    groups.push({id:'gym-basic',name:'Gym Explainer Basic',kind:'3d',detail:'Existing skinned athletes and wardrobe',mode:'gym-basic',cover:'gym-explainer'});
    groups.push({id:'diagram-2d',name:'Diagram Motion · 2D',kind:'2d',detail:'Original four-character illustrated cast',mode:'diagram',cover:'diagram-motion'});
    groups.push({id:'diagram-3d',name:'Diagram Motion · 3D',kind:'3d',detail:'Native dimensional versions of the same cast',mode:'diagram3d',cover:'diagram-motion'});
    groups.push({id:'arc',name:'Arc mascot · 2D',kind:'2d',detail:'Original native expressions and costumes',mode:'arc',cover:'arc-lockin-assets'});
    const rebuiltArc=available.filter(m=>m.arcHumanoid&&m.available&&!m.hiddenFromGallery).sort((a,b)=>Number(b.id==="arc3d-classic")-Number(a.id==="arc3d-classic"));if(rebuiltArc.length)groups.push({id:'arc-3d',name:'Arc mascot · 3D',kind:'3d',detail:'Quaternius Classic body · interchangeable fitted outfits',mode:'glb',models:rebuiltArc,cover:'arc-lockin-assets'});if(!rebuiltArc.length)groups.push({id:'arc-3d',name:'Arc mascot · 3D',kind:'3d',detail:'Rebuild in progress · actual body and clothing',mode:'glb',models:[],cover:'arc-lockin-assets'});
  }
  function stop(){cancelAnimationFrame(animation);animation=0;play.textContent='Play';play.setAttribute('aria-pressed','false');}
  function draw(){
    if(!selected)return;
    if(!flat.hidden){
      if(selected.mode==='block3d'&&blockInspector){blockInspector.draw({angle:Number(angle.value)*Math.PI/180,zoom:Number(zoom.value),seconds:time,action:clip.value,expression:expression.value,focus:focus.value,light:lighting.value});return;}
      const c=flat.getContext('2d');c.fillStyle='#d4d8dc';c.fillRect(0,0,flat.width,flat.height);
      if(selected.mode==='diagram'&&dModule){dFullModule?.drawDiagramFullBody(c,selector.value,320,510,.80*Number(zoom.value),Number(angle.value)*Math.PI/180,{expression:clip.value||'calm',blink:Math.sin(time*2)>.97?1:0});}
      if(selected.mode==='arc'&&aModule){aModule.drawArcMascot(c,180,140,280,{face:selector.value,move:clip.value||'idle',costume:costume.value||null,t:time});}
    }else inspector?.draw({angle:Number(angle.value)*Math.PI/180,scale:Number(zoom.value),seconds:time,focus:focus.value});
  }
    async function setBodyBuild(id){if(!bodyPresets.some(p=>p.id===id))throw Error('Body build unavailable');if(fittedChoice!=='original'){const active=fittedOutfits.find(o=>o.id===fittedChoice);if(!active?.presets?.includes(id))await setFittedOutfit('original');}bodyChoice=id;inspector.setBodyBuild(id);for(const b of bodyCards.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.body===id));for(const b of wardrobeCards.querySelectorAll('button')){const o=fittedOutfits.find(x=>x.id===b.dataset.outfit);b.disabled=!!o?.presets&&!o.presets.includes(bodyChoice);b.title=b.disabled?'Not fitted to this body build':'';}if(fittedChoice==='original'){const suitable=fittedOutfits.find(o=>o.preferred&&o.presets?.includes(id))??(id==='athletic'?fittedOutfits.find(o=>o.presets?.includes(id)):null);if(suitable)await setFittedOutfit(suitable.id);} }
  async function setFittedOutfit(id){const option=fittedOutfits.find(o=>o.id===id);if(id!=='original'&&!option)throw Error('Outfit unavailable');if(option&&option.presets&&!option.presets.includes(bodyChoice))throw Error('This outfit is fitted to the athletic build.');await inspector?.setWardrobe(id);fittedChoice=id;for(const b of wardrobeCards.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.outfit===id));}
  function syncMotion(){
    const id=clip.value;time=0;inspector?.setClip(id);draw();
  }
  async function selectModel(preserve=false){
    const previous=preserve?{costume:costume.value,angle:angle.value,zoom:zoom.value,focus:focus.value,clip:clip.value,expression:expression.value,hair:nativeHair.value,identity:identity.value,body:bodyChoice,outfit:fittedChoice}:null;
        stop();if(selected.mode!=="arc")costumeLabel.hidden=true;const epoch=++selEpoch;time=0;note.textContent='';clip.replaceChildren();expression.replaceChildren();expressionLabel.hidden=true;focusLabel.hidden=true;quaterniusControls.hidden=true;qualityLabel.hidden=true;nativeHairLabel.hidden=true;hairQuick.hidden=true;hairCards.replaceChildren();wardrobeQuick.hidden=true;wardrobeCards.replaceChildren();bodyQuick.hidden=true;bodyCards.replaceChildren();fittedOutfits=[];bodyPresets=[];bodyChoice=previous?.body??"athletic";lookLabel.hidden=true;wardrobeLabel.hidden=true;identityLabel.hidden=true;focus.value='body';hairCloseup.textContent='Face close-up';angle.value='0';zoom.value='1';
    for(const button of variants.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.model===selector.value));
    blockInspector?.dispose();blockInspector=null;
    if(selected.mode==='block3d'){
      inspector?.clear();canvas.hidden=true;flat.hidden=false;actions.hidden=false;angle.disabled=zoom.disabled=false;
      const m=selected.cinematicAnatomy?await cinematicModule():selected.blockPro?await import('/style-previews/roblox-inspired-pro-preview.js?v=pro-character-families-v26'):await import('/style-previews/roblox-inspired-preview.js?v=basic-story-casting-v3');if(epoch!==selEpoch)return;
      if(selected.cinematicAnatomy){
        expressionLabel.hidden=focusLabel.hidden=lookLabel.hidden=false;expression.replaceChildren(...m.expressions.map(k=>pick(k,named(k))));clip.replaceChildren(...['idle','walk','run','talk','wave','inspect','hold','startled',...(selector.value==='cinematic-traveler'?['pockets']:[]),'orbit'].map(k=>pick(k,named(k))));lighting.replaceChildren(...[['studio','Studio'],['bright','Bright daylight'],['night','Moonlit thriller'],['autumn','Autumn sunset']].map(([k,v])=>pick(k,v)));
        blockInspector=m.createBlockCastInspector(flat,selector.value);play.disabled=false;note.textContent=m.cast[selector.value].outfit+' · Original cinematic anatomy · independent sculpt, flexible cloth and articulated fingers';draw();return;
      }
      blockOutfit=preserve?blockOutfit:'original';wardrobeLabel.hidden=false;wardrobe.replaceChildren(pick('original','Original outfit'),...Object.entries(m.cast).filter(([k,v])=>!m.fitFamily||m.fitFamily(v)===m.fitFamily(m.cast[selector.value])).map(([k,v])=>pick(k,v.name+' · '+v.outfit)));wardrobe.value=blockOutfit;
      expressionLabel.hidden=focusLabel.hidden=lookLabel.hidden=false;expression.replaceChildren(...m.expressions.map(k=>pick(k,named(k))));clip.replaceChildren(...(selected.blockPro?['idle','guard','walk','run','talk','wave','inspect','point','startled','hold','orbit']:['idle','walk','run','talk','wave','inspect','point','startled','hold','orbit']).map(k=>pick(k,named(k))));lighting.replaceChildren(...[['studio','Studio'],['bright','Bright daylight'],['night','Moonlit thriller'],['autumn','Autumn sunset']].map(([k,v])=>pick(k,v)));
      blockInspector=m.createBlockCastInspector(flat,selector.value,blockOutfit);play.disabled=false;note.textContent=selected.castFamily==='rounded'?'Rounded original cast · expressive dot faces · soft articulated bodies · fitted clothing':selected.blockPro?'Premium original cast · story-ready body profiles · fitted clothing · expressive face and physical joints':'Original rigid articulated block anatomy · separate garments · nine expressions · ten poses · original asset, no Roblox meshes.';draw();return;
    }
    if(selected.mode==='diagram'||selected.mode==='arc'){
      inspector?.clear();canvas.hidden=true;flat.hidden=false;actions.hidden=false;angle.disabled=zoom.disabled=selected.mode==='arc';
      if(selected.mode==='diagram'){clip.replaceChildren(...Object.keys(dModule.diagramFaces).map(k=>pick(k,named(k))));note.textContent='Original 2D cast • expression preview';}
      else {clip.replaceChildren(...['idle','nod','leanIn','exhale','lockIn','celebrate','sideEye','lieLeft','lieRight','turnLeft','turnRight','moveUp','moveDown','moveLeft','moveRight','comeCloser','moveAway'].map(k=>pick(k,named(k))));note.textContent='Native Arc expressions • preview';}
      play.disabled=false;draw();return;
    }
    flat.hidden=true;canvas.hidden=false;actions.hidden=false;angle.disabled=zoom.disabled=false;play.disabled=true;
        let model=['diagram3d','gym-basic'].includes(selected.mode)?{mode:selected.mode,character:selector.value}:selected.models.find(m=>m.id===selector.value);
    const identityCard=model?.identityPreset??'default';if(model?.baseAssetId)model={...model,id:model.baseAssetId};
    if(model?.id?.startsWith('vitruvian-')){
      const outfits=available.filter(m=>m.wardrobeFor===model.id&&m.available);const desired=wardrobe.dataset.base===model.id?wardrobe.value:'original';wardrobe.dataset.base=model.id;wardrobe.replaceChildren(pick('original','Training outfit'),...outfits.map(m=>pick(m.id,m.name)));wardrobeLabel.hidden=!outfits.length;wardrobe.value=outfits.some(m=>m.id===desired)?desired:'original';if(wardrobe.value!=='original')model=outfits.find(m=>m.id===wardrobe.value);
    }
    if(model?.qualities){
      const wanted=quality.value||'optimized';qualityLabel.hidden=false;lighting.replaceChildren(pick('studio','Studio'),pick('cinematic','Cinematic'));
      quality.replaceChildren(...model.qualities.map(q=>{const o=pick(q.id,q.label+(q.available?'':' · preparing'));o.disabled=!q.available;return o;}));
      const current=model.qualities.find(q=>q.id===wanted&&q.available)??model.qualities.find(q=>q.available);
      if(current){quality.value=current.id;lighting.value=current.id==='4k'?'cinematic':'studio';lookLabel.hidden=false;model={...model,...current,id:model.id,quality:current.id,look:lighting.value};}
    }
    if(model?.group==='Quaternius Classic'){lookLabel.hidden=false;lighting.replaceChildren(pick('arc-illustrated','Illustrated · ink'),pick('arc-natural','Natural 3D'));lighting.value='arc-illustrated';model={...model,look:lighting.value};}
    if(model?.group==='Quaternius'&&!model?.arcHumanoid){lookLabel.hidden=false;lighting.replaceChildren(pick('studio','Studio'),pick('cinematic','Cinematic'));lighting.value='studio';model={...model,look:'studio'};}
    if(model?.arcHumanoid){lookLabel.hidden=false;lighting.replaceChildren(pick('arc-illustrated','Illustrated · ink'),pick('arc-natural','Natural 3D'));lighting.value=model.id==='arc3d-classic'?'arc-illustrated':model.arcDefaultLook??'arc-illustrated';model={...model,look:lighting.value};}
    if(!model||model.available===false){inspector?.clear();note.textContent='This model is not ready. No substitute is shown.';canvas.hidden=true;actions.hidden=true;return;}
    note.textContent='Loading the actual rig…';
    try{
      const m=await import('/style-previews/character-assets-inspector.js');if(epoch!==selEpoch)return;
      inspector??=m.createCharacterInspector(canvas);
      const info=await inspector.select(model);if(epoch!==selEpoch||!info)return;if(info.arcAccessories?.length){costumeLabel.hidden=false;costume.replaceChildren(pick('none','None'),...info.arcAccessories.map(a=>pick(a.id,a.name)));costume.value=previous?(previous.costume==='blueSport'?'blueSport':'none'):(model.id==='arc3d-classic'?'blueSport':'none');inspector.setArcAccessory(costume.value);}
                  expressionLabel.hidden=!info.expressions?.length;focusLabel.hidden=expressionLabel.hidden&&!['Quaternius','Quaternius Classic','CharacterCreator'].includes(model.group)&&!model.arcHumanoid;
      if(model.id?.startsWith('quaternius-')){
        const male=model.id==='quaternius-male';
        quaterniusControls.hidden=false;beardLabel.hidden=!male;beard.value='0';tone.value='original';if(info.hairTone)hairTone.value=info.hairTone;
        hair.replaceChildren(pick('','Bald'),...(male?[['buzzed','Buzzed'],['simpleParted','Side part']]:[['buns','Buns'],['buzzedFemale','Buzzed'],['long','Long']]).map(([id,name])=>pick(id,name)));
      }
      nativeHairLabel.hidden=!info.nativeHair;
      const cardHairStyles=info.cardHairs??[];nativeHair.replaceChildren(...cardHairStyles.map(h=>pick(h.id,h.name)),pick('0','Bald'),pick('1',cardHairStyles.length?'Legacy source strands':'Source hairstyle'),...(info.denseHair?[pick('dense-bob','Dense Bob · source groom')]:[]));
      const preferredHair=identityCard==='male-soft'?'male-short02':model.id?.includes('male')&&!model.id?.includes('female')?'male-short01':'female-ponytail01';
      const newHairDefault=cardHairStyles.find(h=>h.id===preferredHair)?.id??cardHairStyles[0]?.id??'1';
      nativeHair.value=previous&&[...nativeHair.options].some(o=>o.value===previous.hair)?previous.hair:newHairDefault;hairQuick.hidden=!cardHairStyles.length;for(const h of cardHairStyles){const b=node('button',null,'character-hair-card');b.type='button';b.dataset.hair=h.id;b.setAttribute('aria-pressed',String(h.id===nativeHair.value));const img=node('img');img.src='/style-previews/character-thumbs/hair/'+h.id+'.jpg';img.alt='';img.onerror=()=>img.remove();b.append(img,node('span',h.name));b.onclick=()=>{nativeHair.value=h.id;nativeHair.dispatchEvent(new Event('change'));focus.value='face';hairCloseup.textContent='Full body';draw();};hairCards.append(b);}identity.replaceChildren(...(info.identities??[]).map(p=>pick(p.id,p.name)));identityLabel.hidden=!info.identities?.length;if(info.identities?.length){const preset=previous?.identity??identityCard;if(info.identities.some(p=>p.id===preset)){identity.value=preset;inspector.setIdentity(preset);}}
      expression.replaceChildren(pick('','Neutral'),...(info.expressions??[]).map(k=>pick(k,k.replaceAll('_',' '))));
      motion=info.clips;clip.replaceChildren(pick('','Rest pose · turntable'),...motion.map(a=>pick(a.id,a.name)));
      if(motion.some(m=>m.id==='@relaxed')){clip.value='@relaxed';inspector.setClip('@relaxed');}else if(model.id?.startsWith('qclassic-')){const idle=motion.find(m=>/^Idle$/i.test(m.name));if(idle){clip.value=idle.id;inspector.setClip(idle.id);}}
      if(previous){angle.value=previous.angle;zoom.value=previous.zoom;focus.value=previous.focus;if([...clip.options].some(o=>o.value===previous.clip)){clip.value=previous.clip;inspector.setClip(previous.clip);}if([...expression.options].some(o=>o.value===previous.expression)){expression.value=previous.expression;inspector.setExpression(previous.expression);}}
            bodyPresets=info.bodyPresets??[];if(bodyPresets.length){bodyQuick.hidden=false;const preferred=previous?.body??(identityCard.endsWith('soft')?'lean':identityCard.endsWith('angular')||identityCard.endsWith('strong')?'fuller':'athletic');bodyChoice=bodyPresets.some(p=>p.id===preferred)?preferred:'athletic';for(const p of bodyPresets){const b=node('button',null,'character-hair-card');b.type='button';b.dataset.body=p.id;b.setAttribute('aria-pressed',String(p.id===bodyChoice));const img=node('img');img.src='/style-previews/character-thumbs/body/'+(model.id.includes('female')?'female':'male')+'-'+p.id+'.jpg';img.alt='';img.onerror=()=>img.remove();b.append(img,node('span',p.name));b.onclick=()=>setBodyBuild(p.id).catch(e=>{note.textContent=e.message;});bodyCards.append(b);}inspector.setBodyBuild(bodyChoice);}
      fittedOutfits=info.outfits??[];if(fittedOutfits.length){wardrobeQuick.hidden=false;const compatible=fittedOutfits.filter(o=>!o.presets||o.presets.includes(bodyChoice));const wanted=previous&&(previous.outfit==='original'||compatible.some(o=>o.id===previous.outfit))?previous.outfit:model.arcDefaultOutfit&&compatible.some(o=>o.id===model.arcDefaultOutfit)?model.arcDefaultOutfit:(['Quaternius','Quaternius Classic'].includes(model.group)||model.arcHumanoid)?'original':compatible[0]?.id??'original';const entries=[...fittedOutfits,{id:'original',name:model.arcHumanoid?'Classic purple hoodie + shorts':'Original outfit'}];for(const o of entries){const b=node('button',null,'character-hair-card');b.type='button';b.dataset.outfit=o.id;b.disabled=!!o.presets&&!o.presets.includes(bodyChoice);b.title=b.disabled?'Not fitted to this body build':'';b.setAttribute('aria-pressed','false');if(o.id!=='original'){const img=node('img');img.src='/style-previews/character-thumbs/wardrobe/'+(model.arcHumanoid?'arc-':'')+o.id+'.jpg';img.alt='';img.onerror=()=>img.remove();b.append(img);}b.append(node('span',o.name));b.onclick=()=>setFittedOutfit(o.id).catch(e=>{note.textContent=e.message;});wardrobeCards.append(b);}await setFittedOutfit(wanted);}
      if(info.nativeHair)await inspector.setHairVariant(nativeHair.value);if(epoch!==selEpoch)return;play.disabled=false;note.textContent=[model.license,model.bytes?((model.bytes/1048576).toFixed(1)+' MB'):null, info.bones+' bones',info.skinned+' skinned meshes',info.clips.length+' motion options',info.expressions?.length?info.expressions.length+' facial shapes':null].filter(Boolean).join(' · ');
      if(model.source){const link=node('a','Source & license');link.href=model.source;link.target='_blank';link.rel='noopener noreferrer';note.append(document.createTextNode(' · '),link);}
      draw();
    }catch(e){if(epoch===selEpoch){note.textContent='Could not load the model: '+e.message;actions.hidden=true;}}
  }
  async function choose(group){
    stop();blockInspector?.dispose();blockInspector=null;++selEpoch;selected=group;for(const button of cards.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.asset===group.id));
    name.textContent=group.name;detail.textContent=group.detail;
    if(group.mode==='native'){
      inspector?.clear();panel.hidden=true;unmountNative(false);await mountNative(group.id);return;
    }
        unmountNative(true);panel.hidden=false;selector.replaceChildren();clip.replaceChildren();note.textContent='';variants.replaceChildren();variants.hidden=true;costumeLabel.hidden=group.mode!=='arc';
    if(group.mode==='block3d'){const m=group.cinematicAnatomy?await cinematicModule():group.blockPro?await import('/style-previews/roblox-inspired-pro-preview.js?v=pro-character-families-v26'):await import('/style-previews/roblox-inspired-preview.js?v=basic-story-casting-v3');if(selected!==group)return;const entries=group.cinematicAnatomy?Object.entries(m.cast):blockFamilyEntries(m.cast,group.castFamily);selector.replaceChildren(...entries.map(([k,v])=>pick(k,v.name)));for(const [k,v] of entries){const b=node('button',null,'character-model-tile');b.type='button';b.dataset.model=k;const img=node('img');img.src='/style-previews/character-thumbs/models/'+(group.cinematicAnatomy?'':group.blockPro?'block-pro-':'block-')+k+'.jpg';img.alt='';img.loading='lazy';img.onerror=()=>img.remove();b.append(img,node('span',v.name));b.onclick=()=>{selector.value=k;selectModel().catch(e=>note.textContent=e.message)};variants.append(b);}variants.hidden=false;}else if(group.mode==='gym-basic'){
      selector.replaceChildren(pick('male','Male athlete'),pick('female','Female athlete'));
    }else if(group.mode==='diagram'||group.mode==='diagram3d') {
      dModule??=await import('/api/studio/diagram-motion/characters.mjs');if(group.mode==='diagram')dFullModule??=await import('/api/studio/diagram-motion/turntable.mjs');
      if(selected!==group)return;
      selector.replaceChildren(...Object.keys(dModule.diagramCast).map(k=>pick(k,named(k))));
    }else if(group.mode==='arc'){
      aModule??=await import('/api/studio/arc-lockin-assets/assets.mjs');
      const art=await import('/api/studio/arc-lockin-assets/app-art.mjs');if(selected!==group)return;
            selector.replaceChildren(...Object.keys(art.ARC_FACES).map(k=>pick(k,named(k))));
      costume.replaceChildren(pick('','Default'),...Object.keys(art.ARC_COSTUME_LAYERS).map(k=>pick(k,named(k))));
    }else {
      selector.replaceChildren(...group.models.map(m=>pick(m.id,m.name+(m.available?'':' · preparing'))));
            const ready=group.models.find(m=>m.available);if(ready)selector.value=ready.id;
      for(const model of group.models){
        const b=node('button',null,'character-model-tile');b.type='button';b.dataset.model=model.id;b.disabled=!model.available;
        if(model.available){const img=node('img');img.src='/style-previews/character-thumbs/models/'+model.id+'.jpg';img.alt='';img.loading='lazy';img.onerror=()=>img.remove();b.append(img);}
        b.append(node('span',model.name+(model.available?'':' · preparing')));
        b.onclick=()=>{selector.value=model.id;selectModel().catch(e=>{note.textContent=e.message;});};variants.append(b);
      }variants.hidden=false;
    }
    await selectModel();
  }
  function renderCards(){const q=search.value.trim().toLowerCase();cards.replaceChildren();for(const g of groups.filter(g=>(filter.value==='all'||g.kind===filter.value)&&[g.name,g.detail,...(g.models??[]).map(m=>m.name)].join(' ').toLowerCase().includes(q))){
    const b=node('button',null,'character-asset-card');b.type='button';b.dataset.asset=g.id;b.setAttribute('aria-pressed',String(selected?.id===g.id));
            if(g.models&&!g.models.some(m=>m.available)){b.append(node('span','Rebuilding','character-asset-mark'));b.disabled=true;}
    else {
    const image=node('img');image.src='/style-previews/character-thumbs/families/'+g.id+'.jpg';image.alt='';image.loading='lazy';
    image.onerror=()=>{image.onerror=null;if(g.cover)image.src='/style-previews/'+g.cover+'.jpg';else image.replaceWith(node('span',g.models?.some(m=>m.available)?'Open model':'Preparing','character-asset-mark'));};b.append(image);}

    const txt=node('span',null,'character-asset-copy');txt.append(node('strong',g.name),node('small',g.detail));b.append(txt);
    b.onclick=()=>choose(g).then(()=>{(g.mode==='native'?$('assets-native'):panel).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}).catch(e=>{note.textContent='Could not load the asset: '+e.message});cards.append(b);
  }}
  selector.onchange=()=>selectModel().catch(e=>{note.textContent=e.message;});
    hair.onchange=beard.onchange=()=>inspector?.setHair(hair.value,beard.value==='1').catch(e=>{note.textContent=e.message;});
  tone.onchange=()=>inspector?.setSkinTone(tone.value).catch(e=>{note.textContent=e.message;});hairTone.oninput=()=>inspector?.setHairTone(hairTone.value);nativeHair.onchange=()=>{for(const b of hairCards.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.hair===nativeHair.value));inspector?.setHairVariant(nativeHair.value).catch(e=>{note.textContent=e.message;});};hairCloseup.onclick=()=>{focus.value=focus.value==='face'?'body':'face';hairCloseup.textContent=focus.value==='face'?'Full body':'Face close-up';draw();};lighting.onchange=()=>selected?.mode==='block3d'?draw():inspector?.setLook(lighting.value);identity.onchange=()=>{try{inspector?.setIdentity(identity.value);const current=selected?.models?.find(m=>m.id===selector.value);const base=current?.baseAssetId??current?.id;const card=selected?.models?.find(m=>m.baseAssetId===base&&m.identityPreset===identity.value);if(card){selector.value=card.id;for(const btn of variants.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.model===card.id));}}catch(e){note.textContent=e.message;}};quality.onchange=()=>selectModel(true).catch(e=>{note.textContent=e.message;});wardrobe.onchange=()=>{if(selected?.mode==='block3d')blockOutfit=wardrobe.value;selectModel(true).catch(e=>{note.textContent=e.message;});};
  clip.onchange=syncMotion;costume.onchange=()=>{if(selected?.mode==="glb")inspector?.setArcAccessory(costume.value);else draw();};expression.onchange=()=>selected?.mode==='block3d'?draw():inspector?.setExpression(expression.value);focus.onchange=draw;angle.oninput=zoom.oninput=draw;
  play.onclick=()=>{if(animation){stop();return;}play.textContent='Pause';play.setAttribute('aria-pressed','true');const start=performance.now(),offset=time,initial=Number(angle.value);function tick(now){
    if(root.hidden){stop();return;}time=offset+(now-start)/1000;
    if(!flat.hidden){if(selected.mode==='diagram'||(selected.mode==='block3d'&&clip.value==='orbit'))angle.value=String((initial+time*35)%360);draw();}
    else if(clip.value===''){angle.value=String((initial+time*35)%360);draw();}
    else{const duration=motion.find(a=>a.id===clip.value)?.seconds||1;time%=duration;draw();}
    animation=requestAnimationFrame(tick);
  }animation=requestAnimationFrame(tick)};
  $('character-asset-save').onclick=()=>{const a=node('a');a.href=(flat.hidden?canvas:flat).toDataURL('image/png');a.download=(selector.value||selected.id)+'.png';a.click();};
  $('character-asset-reset').onclick=()=>{stop();time=0;angle.value='0';zoom.value='1';draw();};
  window.addEventListener('hashchange',()=>{if(location.hash!=='#assets'){stop();inspector?.clear();blockInspector?.dispose();blockInspector=null;}});
  window.addEventListener('pagehide',()=>{stop();inspector?.dispose();blockInspector?.dispose();},{once:true});
  filter.onchange=search.oninput=renderCards;renderCards();
  await choose(groups.find(g=>g.id==='quaternius'&&g.models?.some(m=>m.available))??groups.find(g=>g.id==='basic')??groups[0]);
  return {resume(){if(selected)choose(selected).catch(e=>{note.textContent=e.message;})}};
}
