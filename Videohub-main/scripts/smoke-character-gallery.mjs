import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import {findBrowser} from '../server/platform.js';

// Exercise the installed UI, not just a catalog endpoint or a README screenshot.
export async function verifyCharacterGallery(origin, screenshot) {
  const status=await (await fetch(origin+'/api/studio/status')).json();
  assert.equal(status.edition,'community');
  const catalog=await (await fetch(origin+'/api/studio/character-assets')).json();
  for(const id of ['qclassic-male-hoodie','qclassic-female-casual','quaternius-male','quaternius-female','vitruvian-male','vitruvian-female','gym-pro-male','gym-pro-female','arc3d-classic']){
    assert.ok(catalog.find(m=>m.id===id)?.available,id+' must have its real GLB');
  }
  // Ubuntu hosted runners may ship an unusable Edge sandbox helper; use the installed Chrome already exercised by the render smoke.
  const native=findBrowser();
  const executablePath=process.platform==='linux' ? native.chrome || native.path : native.path;
  assert.ok(executablePath,'Native browser required for installed gallery QA');
  const browser=await puppeteer.launch({executablePath,headless:true,args:['--use-angle=swiftshader','--window-size=1800,1050'],timeout:30000});
  try {
    const page=await browser.newPage();
    await page.setViewport({width:1800,height:1050});
    await page.goto(origin+'/studio.html#assets',{waitUntil:'domcontentloaded'});
    const families=['quaternius-classic','quaternius','vitruvian','gym-explainer-pro','basic','vice-city','wojak','wojak-pro','vice-city-pro','3d-film','ps2','3d-film-pro','roblox-inspired-pro','rounded-3d-pro','roblox-inspired','roblox-cinematic-anatomy','gym-basic','diagram-2d','diagram-3d','arc','arc-3d'];
    await page.waitForFunction(ids=>ids.every(id=>document.querySelector('#character-asset-cards [data-asset="'+id+'"]:not(:disabled)')), {timeout:30000},families);
    const cards=await page.$$eval('#character-asset-cards [data-asset]',els=>els.map(el=>el.dataset.asset));
    assert.deepEqual(cards,families);
    await page.$$eval('#character-asset-cards img',imgs=>imgs.forEach(img=>img.loading='eager'));
    await page.waitForFunction(()=>[...document.querySelectorAll('#character-asset-cards button')].every(b=>b.querySelector('img')?.naturalWidth>0),{timeout:30000});
    if(screenshot)await (await page.$('#character-asset-cards')).screenshot({path:screenshot});
    for(const id of ['quaternius-classic','quaternius','vitruvian','gym-explainer-pro','gym-basic','diagram-2d','diagram-3d','arc','arc-3d']){
      const target='#character-asset-cards [data-asset="'+id+'"]';
      await page.$eval(target,el=>el.click());
      try { await page.waitForFunction(id=>{
        const selected=document.querySelector('#character-asset-cards [data-asset="'+id+'"]');
        const note=document.getElementById('character-asset-feedback')?.textContent||'';
        const model=document.getElementById('character-asset-model');
        const play=document.getElementById('character-asset-play');
        return selected?.getAttribute('aria-pressed')==='true'&&model?.options.length>0&&!play?.disabled&&(/bones|expression preview|Native Arc expressions/.test(note))&&!/Could not load|not ready/.test(note);
      },{timeout:40000},id); } catch(error) { const details=await page.evaluate(()=>({feedback:document.getElementById('character-asset-feedback').textContent,model:document.getElementById('character-asset-model').value,options:document.getElementById('character-asset-model').options.length,disabled:document.getElementById('character-asset-play').disabled})); throw Error(id+' preview failed: '+JSON.stringify(details),{cause:error}); }
      console.log('PASS gallery real preview:',id);
    }
    await page.$eval('#character-asset-cards [data-asset="roblox-cinematic-anatomy"]',el=>el.click());
    await page.waitForFunction(()=>document.querySelector('#character-asset-feedback').textContent.includes('cinematic anatomy')&&document.querySelector('#character-asset-model').options.length===2&&!document.querySelector('#character-asset-play').disabled,{timeout:40000});
    await page.select('#character-asset-model','cinematic-baker');
    await page.waitForFunction(()=>document.querySelector('#character-asset-feedback').textContent.includes('Woven apron'),{timeout:40000});
    console.log('PASS Aura original broad and lean character previews');
    await page.goto(origin+'/studio.html#styles',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>[...document.querySelectorAll('#main-style-cards button')].some(b=>b.textContent.includes('Roblox-inspired 3D Pro')),{timeout:40000});
    await page.evaluate(()=>[...document.querySelectorAll('#main-style-cards button')].find(b=>b.textContent.includes('Roblox-inspired 3D Pro')).click());
    await page.waitForFunction(()=>document.querySelector('#roblox-inspired-pro-preview').open&&!document.querySelector('#roblox-inspired-pro-study').disabled,{timeout:90000});
    await page.select('#roblox-inspired-pro-study','aura-showcase');
    await page.waitForFunction(()=>{const v=document.querySelector('#roblox-inspired-pro-encoded');return !v.hidden&&v.readyState>=1&&!document.querySelector('#roblox-inspired-pro-play').disabled;},{timeout:40000});
    const duration=await page.$eval('#roblox-inspired-pro-encoded',v=>v.duration);assert.ok(duration>32.9&&duration<33.1);
    await page.click('#roblox-inspired-pro-play');await page.waitForFunction(()=>document.querySelector('#roblox-inspired-pro-encoded').currentTime>1.2,{timeout:15000});
    await page.click('#roblox-inspired-pro-play');await page.$eval('#roblox-inspired-pro-seek',el=>{el.value=720;el.dispatchEvent(new Event('input',{bubbles:true}));});
    await page.waitForFunction(()=>Math.abs(document.querySelector('#roblox-inspired-pro-encoded').currentTime-24)<.2&&!document.querySelector('#roblox-inspired-pro-encoded').seeking,{timeout:12000});
    console.log('PASS installed silent Aura showcase playback and seek');
    console.log('PASS all 21 gallery cards, nine recovered family previews and genuine bundled models.');
  }finally{await browser.close();}
}
