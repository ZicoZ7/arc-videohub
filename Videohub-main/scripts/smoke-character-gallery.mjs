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
    const families=['quaternius-classic','quaternius','vitruvian','gym-explainer-pro','basic','vice-city','wojak','wojak-pro','vice-city-pro','3d-film','ps2','3d-film-pro','roblox-inspired-pro','rounded-3d-pro','roblox-inspired','gym-basic','diagram-2d','diagram-3d','arc','arc-3d'];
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
    console.log('PASS all 20 gallery cards, nine recovered family previews and genuine bundled models.');
  }finally{await browser.close();}
}
