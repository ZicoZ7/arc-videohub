// Local production board. Agent work stays in Codex; the board is the durable handoff.
import { h, api, toast, confirmBox } from './app.js';
import { icon } from './icons.js';
import { productionTrashPanel } from './production-trash.js';

const labels={draft:'Add reference',ready:'Ready',creating:'Creating',review:'Review',revision:'Needs fixes',rendering:'Rendering',failed:'Render failed',finished:'Finished',done:'Done'};
const accepts='video/*,audio/*,image/*,.mkv,.m4v,.avi';
const mediaUrl=(i,a)=>'/api/production/media/'+encodeURIComponent(i.id)+'/'+encodeURIComponent(a.id);
const json=(path,method,body)=>api(path,{method,body});
const btn=(label,fn,cls='',ico)=>h('button',{type:'button',class:cls,onclick:fn},ico?icon(ico):null,label);
const field=(label,value='',placeholder='',large=false)=>{const input=h(large?'textarea':'input',{value,placeholder,rows:large?3:undefined,class:'prod-input'});return{input,node:h('label',{class:'prod-field'},h('span',{},label),input)};};
const tag=(s)=>h('span',{class:'prod-status '+s},h('span',{class:'prod-status-dot'}),labels[s]||s);
const formButton=(title,label,body)=>{return confirmBox(title,h('div',{class:'prod-modal-grid'},...body),label);};
function playAsset(item,asset){const image=/\.(png|jpe?g|webp|gif)$/i.test(asset.name);const audio=/\.(wav|mp3|m4a|aac|flac|ogg)$/i.test(asset.name);
  const video=image?h('img',{src:mediaUrl(item,asset),alt:asset.name,class:'prod-media-view'}):h(audio?'audio':'video',{src:mediaUrl(item,asset),controls:true,preload:'metadata',class:'prod-media-view'});
  const d=h('dialog',{class:'prod-media-dialog'},h('div',{class:'row'},h('strong',{},asset.name),h('span',{class:'spacer'}),btn('Close',()=>d.close())),video);
  d.addEventListener('close',()=>{video.pause?.();d.remove();});document.body.append(d);d.showModal();
}

export async function productionPage(page){
  let data=await api('/api/production'),batchId=data.batches[0]?.id||null,disposed=false,busy=false,signature='';
  const saved=()=>{try{return localStorage.getItem('vh-production-batch')}catch{return null}};if(data.batches.some(b=>b.id===saved()))batchId=saved();
  const content=h('div',{class:'prod-board'});page.append(content);
  const batch=()=>data.batches.find(b=>b.id===batchId);
  const selectBatch=id=>{batchId=id;try{localStorage.setItem('vh-production-batch',id)}catch{};draw();};
  const handle=fn=>async()=>{if(busy)return;busy=true;try{await fn();}catch(e){toast(e.message,true);}finally{busy=false;}};
  const reload=async()=>{data=await api('/api/production');signature=JSON.stringify(data);if(!disposed)draw();};
  let popup=null;
  function closeMenu(){
    if(!popup)return;const {node,anchor,outside,keys,position}=popup;popup=null;
    document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',keys,true);
    window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true);
    anchor.setAttribute('aria-expanded','false');node.remove();
  }
  function actionMenu(label,actions){
    const anchor=h('button',{type:'button',class:'prod-kebab',title:label,'aria-label':label,'aria-haspopup':'menu','aria-expanded':'false'},icon('more'));
    anchor.addEventListener('click',e=>{
      e.stopPropagation();if(popup?.anchor===anchor){closeMenu();return;}closeMenu();
      const node=h('div',{class:'prod-action-menu',role:'menu','aria-label':label});
      for(const action of actions){
        if(action instanceof Node){node.append(action);continue;}
        if(action.separator){node.append(h('hr',{}));continue;}
        node.append(h('button',{type:'button',class:action.danger?'prod-menu-danger':'',role:'menuitem',disabled:action.disabled,onclick:()=>{closeMenu();action.run();}},icon(action.icon||'more'),h('span',{},action.label)));
      }
      document.body.append(node);
      const position=()=>{const r=anchor.getBoundingClientRect();node.style.left=Math.max(8,Math.min(innerWidth-node.offsetWidth-8,r.right-node.offsetWidth))+'px';node.style.top=Math.max(8,Math.min(innerHeight-node.offsetHeight-8,r.bottom+5))+'px';};
      const outside=e=>{if(!node.contains(e.target)&&!anchor.contains(e.target))closeMenu();};
      const keys=e=>{if(e.key==='Escape'){closeMenu();anchor.focus();}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        const buttons=[...node.querySelectorAll('button:not(:disabled)')];if(!buttons.length)return;e.preventDefault();const n=buttons.indexOf(document.activeElement),d=e.key==='ArrowDown'?1:-1;buttons[(n+d+buttons.length)%buttons.length].focus();
      }};
      popup={node,anchor,outside,keys,position};anchor.setAttribute('aria-expanded','true');position();
      document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',keys,true);
      window.addEventListener('resize',position);window.addEventListener('scroll',position,true);
      node.querySelector('button:not(:disabled)')?.focus();
    });return anchor;
  }
  const moveToTrash=(kind,b,i,a)=>handle(async()=>{
    const title=a?.name||i?.title||b.title;const what=kind==='batch'?'batch':kind==='item'?'video card':'file';
    if(!await formButton('Move '+what+' to Trash?','Move to Trash',[h('strong',{},title),h('p',{class:'dim'},'Removes this '+what+' from Production. Your local files and editable films stay intact. You can restore it from Trash.')] ))return;
    await json('/api/production/trash','POST',{kind,batchId:b.id,itemId:i?.id,assetId:a?.id});await reload();toast('Moved to Production Trash.');
  });
  const openFolder=(b,i)=>handle(async()=>{
    const r=await json('/api/production/'+(i?'items/'+i.id:'batches/'+b.id)+'/open','POST',{});
    toast('Opening local folder. '+r.path);
  });
  const copyFolder=(b,i)=>handle(async()=>{
    const path=i?.folder||b.folder;try{await navigator.clipboard.writeText(path);toast('Folder path copied.');}
    catch{const f=field('Local folder path',path);f.input.readOnly=true;await formButton('Local folder','Close',[f.node]);}
  });
  const showTrash=handle(async()=>{
    const d=h('dialog',{class:'prod-trash-dialog'});
    const panel=productionTrashPanel({onChanged:reload});
    d.append(h('div',{class:'row prod-trash-head'},h('h2',{},'Production Trash'),h('span',{class:'spacer'}),btn('Close',()=>d.close(),'sm')),panel.el);
    d.addEventListener('close',()=>{panel.destroy();d.remove();});document.body.append(d);d.showModal();
  });
  const pathForm=async(title,description,label,multiple=true)=>{
    const f=field(multiple?'Full local paths, one per line':'Full local path','',multiple?'E:\\Downloads\\reference.mp4\nE:\\Downloads\\another.mp4':'E:\\Videos\\Finished.mp4',multiple);
    if(!(await formButton(title,label,[h('p',{class:'dim'},description),f.node])))return null;
    return f.input.value.split(/\r?\n/).map(s=>s.trim().replace(/^"|"$/g,'')).filter(Boolean);
  };
  const addBatch=handle(async()=>{const title=field('Batch name','','Day 1');
    if(await formButton('New batch','Create',[title.node])){
      const b=await json('/api/production/batches','POST',{title:title.input.value});await reload();selectBatch(b.id);
    }
  });
  async function patchItem(i,body){await json('/api/production/items/'+i.id,'PATCH',body);await reload();}
  async function uploadFiles(b,files,itemId){
    if(!files.length)return;
    busy=true;let n=0;const errors=[];
    const notice=h('div',{class:'prod-upload','role':'status'},'Importing 0 / '+files.length+' local files…');content.prepend(notice);
    try{
      for(const f of files){notice.textContent='Importing '+(n+1)+' / '+files.length+' · '+f.name;
        try{const u='/api/production/batches/'+b.id+'/upload?name='+encodeURIComponent(f.name)+(itemId?'&item='+encodeURIComponent(itemId):'');const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:f});const j=await r.json();if(!r.ok)throw new Error(j.error||'Import failed');n++;}catch(e){errors.push(f.name+': '+e.message);}
      }
      await reload();toast(n+' local file'+(n===1?'':'s')+' imported.');if(errors.length)toast(errors.join('\n'),true);
    }finally{busy=false;notice.remove();}
  }
  function filePicker(b,itemId,caption='Import references'){
    const input=h('input',{type:'file',multiple:true,accept:accepts,hidden:true,onchange:e=>{const files=[...e.target.files];e.target.value='';closeMenu();if(!busy)uploadFiles(b,files,itemId).catch(err=>toast(err.message,true));}});
    return h('span',{class:'prod-picker'},input,btn(caption,()=>input.click(),itemId?'sm':'primary', 'upload'));
  }
  const importPaths= (b,itemId)=>handle(async()=>{
    const paths=await pathForm('Import existing local files','Same-drive files are hard-linked; different drives are copied. Originals stay where they are.','Import files');
    if(!paths?.length)return;
    const r=await json('/api/production/batches/'+b.id+'/import','POST',{paths,itemId});await reload();toast(r.accepted.length+' imported.');if(r.failed.length)toast(r.failed.map(x=>x.error+' '+x.path).join('\n'),true);
  });
  const addBlank=b=>handle(async()=>{
    const name=field('Video title','','New idea');
    if(await formButton('Add idea','Add',[name.node])){await json('/api/production/batches/'+b.id+'/items','POST',{title:name.input.value});await reload();}
  });
  const combinedNote=(style,brief)=>[style,brief].filter(Boolean).join('\n');
  const editBatch=b=>handle(async()=>{
    const title=field('Batch name',b.title);const note=field('Optional notes for all videos',combinedNote(b.style,b.brief),'E.g. Paper Systems + PS2 Athlete, vertical',true);
    if(await formButton('Batch settings','Save',[title.node,note.node])){await json('/api/production/batches/'+b.id,'PATCH',{title:title.input.value,...(note.input.value===combinedNote(b.style,b.brief)?{}:{style:'',brief:note.input.value})});await reload();}
  });
  const renameItem=i=>handle(async()=>{
    const name=field('Video title',i.title);
    if(await formButton('Rename video','Save',[name.node]))await patchItem(i,{title:name.input.value});
  });
  const batchActions=b=>[
    {label:'Rename / batch notes',icon:'pen',run:editBatch(b)},
    {label:'Open local folder',icon:'folder',run:openFolder(b)},
    {label:'Copy folder path',icon:'copy',run:copyFolder(b)},
    {separator:true},
    {label:'Move batch to Trash',icon:'trash',danger:true,run:moveToTrash('batch',b)}
  ];
  const videoActions=(b,i)=>[
    {label:'Rename video',icon:'pen',run:renameItem(i)},
    filePicker(b,i.id,'Add reference'),
    {label:'Open local folder',icon:'folder',run:openFolder(b,i)},
    {label:'Copy folder path',icon:'copy',run:copyFolder(b,i)},
    {label:'Import local paths',icon:'folder',run:importPaths(b,i.id)},
    {separator:true},
    {label:'Attach existing film',icon:'plus',run:linkFilm(i)},
    {label:'Collect existing render',icon:'plus',run:linkResult(i)},
    {separator:true},
    {label:'Move video to Trash',icon:'trash',danger:true,run:moveToTrash('item',b,i)}
  ];
  const linkFilm=i=>handle(async()=>{
    const list=await api('/api/projects');const all=data.batches.flatMap(b=>b.items.flatMap(x=>x.id===i.id?[]:x.projects.map(p=>p.id)));
    const choose=h('select',{class:'prod-input'},h('option',{value:''},'Choose existing editable film'),...list.projects.filter(p=>!p.group&&p.rootType!=='media'&&!all.includes(p.id)).map(p=>h('option',{value:p.id},p.title||p.name)));
    if(await formButton('Link an existing film','Link film',[h('p',{class:'dim'},'The project remains in its current folder. Future renders are collected in this Production item.'),choose])&&choose.value){await json('/api/production/items/'+i.id+'/link','POST',{project:choose.value});await reload();toast('Film linked.');}
  });
  const linkResult=i=>handle(async()=>{
    const candidates=i.projects.flatMap(p=>p.outputs||[]);const select=h('select',{class:'prod-input'},h('option',{value:''},'Choose an existing film output'),...candidates.map(o=>h('option',{value:o.path},o.name)));
    const f=field('Or enter an existing MP4 path','','E:\\Videos\\Finished.mp4');
    if(await formButton('Collect a finished render','Add result',[h('p',{class:'dim'},'Creates a hard link on the same drive, or a copy across drives. No rerender or deletion.'),select,f.node])){
      const source=f.input.value.trim().replace(/^"|"$/g,'')||select.value;if(!source)return;
      await json('/api/production/items/'+i.id+'/result','POST',{path:source});await reload();toast('Finished render collected.');
    }
  });
  const queueRender=(i,p)=>handle(async()=>{
    const options=await api('/api/project/'+p.id+'/render-options');
    const titles=options.titleOptions||[];let selected=titles[0]?.title||null;
    const choices=h('fieldset',{class:'render-title-options',style:{padding:'10px'}},h('legend',{},'YouTube title for saved MP4'),...titles.map((t,n)=>h('label',{class:'prod-render-choice'},h('input',{type:'radio',name:'production-title',checked:n===0,onchange:()=>selected=t.title}),h('span',{},t.title))));
    if(await formButton('Approve and queue this render','Queue full render',[h('p',{},'Render '+p.title+' through the existing protected queue. The final MP4 will be collected in this item’s Results folder.'),choices])){
      await json('/api/production/items/'+i.id+'/render','POST',{project:p.id,outputTitle:selected||undefined});await reload();toast('Render queued.');
    }
  });
  function readyForQueue(b){
    return b.items.filter(i=>i.status==='review'&&!i.done).flatMap(i=>i.projects.filter(p=>!p.notesOpen&&p.live).map(p=>({item:i,project:p})));
  }
  const queueBatch=b=>handle(async()=>{
    const choices=readyForQueue(b);
    if(!choices.length){toast('No review-ready films without open notes.',true);return;}
    const checked=new Set(choices.map(x=>x.project.id));
    const rows=choices.map(({item,project})=>h('label',{class:'prod-render-choice'},
      h('input',{type:'checkbox',checked:true,onchange:e=>e.target.checked?checked.add(project.id):checked.delete(project.id)}),
      h('div',{},h('strong',{},item.title+' · '+project.title),h('p',{class:'dim'},project.titleIdeas?.[0]||'Use first YouTube title suggestion'))
    ));
    if(!(await formButton('Approve selected reviewed films','Queue selected renders',[h('p',{},'Only select videos you have reviewed and approved. Each final uses the existing protected queue and its own Results folder.'),...rows])))return;
    let count=0,errors=[];
    for(const {item,project} of choices.filter(x=>checked.has(x.project.id))){
      try{await json('/api/production/items/'+item.id+'/render','POST',{project:project.id,outputTitle:project.titleIdeas?.[0]});count++}
      catch(e){errors.push(item.title+': '+e.message)}
    }
    await reload();toast(count+' renders queued.');if(errors.length)toast(errors.join('\n'),true);
  });
  // A single optional note. Autosave without rebuilding the card or interrupting playback.
  const pendingNotes=new Map();
  function noteEditor(i){
    const original=pendingNotes.get(i.id)??combinedNote(i.style,i.brief);
    const status=h('small',{class:'prod-save-state dim'},'Optional');
    const input=h('textarea',{class:'prod-input prod-note',rows:2,value:original,placeholder:'E.g. Paper Systems style + PS2 Athlete. Leave blank and tell Codex directly.'});
    let timer, last=combinedNote(i.style,i.brief), chain=Promise.resolve();
    const save=()=>{
      clearTimeout(timer);const value=input.value;
      if(value===last&&!pendingNotes.has(i.id))return;
      pendingNotes.set(i.id,value);status.textContent='Saving…';
      chain=chain.catch(()=>{}).then(async()=>{
        if(value!==last){await json('/api/production/items/'+i.id,'PATCH',{style:'',brief:value});last=value;const savedItem=data.batches.flatMap(b=>b.items).find(x=>x.id===i.id);if(savedItem){savedItem.style='';savedItem.brief=value;}}
        if(pendingNotes.get(i.id)===value){pendingNotes.delete(i.id);status.textContent='Saved';}
      }).catch(e=>{status.textContent='Not saved — edit to retry';toast(e.message,true);});
      return chain;
    };
    input.addEventListener('input',()=>{pendingNotes.set(i.id,input.value);status.textContent='Saving…';clearTimeout(timer);timer=setTimeout(save,500);});
    input.addEventListener('blur',save);
    return h('label',{class:'prod-note-box'},h('span',{class:'prod-note-heading'},h('strong',{},'Notes for Codex'),status),input);
  }
  function playerPanel(b,i,assets,title,selected,onSelect){
    const available=assets;
    if(!available.length)return null;
    const holder=h('div',{class:'prod-inline-player'});
    const show=a=>{
      if(!a.exists){holder.replaceChildren(h('p',{class:'dim'},'File is missing.'));return;}
      const img=/\.(png|jpe?g|webp|gif)$/i.test(a.name),aud=/\.(mp3|wav|m4a|ogg|flac|aac)$/i.test(a.name);
      const media=img?h('img',{src:mediaUrl(i,a),alt:a.name,loading:'lazy'}):h(aud?'audio':'video',{src:mediaUrl(i,a),controls:true,preload:'metadata',playsinline:true,'aria-label':title+' '+a.name});
      const fallback=h('small',{class:'prod-play-error',hidden:true},'Cannot play this file here. Use the folder to open it.');
      media.addEventListener('error',()=>fallback.hidden=false);
      holder.replaceChildren(media,fallback);
    };
    let active=available.find(a=>a.id===selected)||available[0];show(active);
    const choose=available.length>1?h('select',{class:'prod-input prod-media-select','aria-label':title+' version',onchange:async e=>{active=available.find(a=>a.id===e.target.value);show(active);if(onSelect)await onSelect(active.id);}},...available.map((a,n)=>h('option',{value:a.id,selected:active.id===a.id},(n+1)+'. '+a.name))):null;
    return h('section',{class:'prod-player-panel'},holder,h('div',{class:'prod-player-head'},choose||h('span',{class:'dim',title:active.name},title),active.exists?btn('Expand',()=>playAsset(i,active),'sm','play'):null,actionMenu('File options: '+active.name,[{label:'Move file to Trash',icon:'trash',danger:true,run:moveToTrash('asset',b,i,active)}])));
  }
  function itemCard(b,i){
    const refs=i.references;
    const results=i.results;
    // All videos are visible: no tabs or hidden result versions.
    const mediaArea=h('div',{class:'prod-card-media'+(refs.length+results.length>1?' multi':'')},
      ...refs.map((a,n)=>playerPanel(b,i,[a],refs.length>1?'Reference '+(n+1):'Reference')),
      ...results.map((a,n)=>{
        const panel=playerPanel(b,i,[a],results.length>1?'Final video '+(n+1):'Final video');
        if(results.length>1)panel.append(h('label',{class:'prod-final-pick'},h('input',{type:'radio',name:'result-'+i.id,checked:i.selectedResult===a.id,disabled:!a.exists,onchange:handle(async()=>{await json('/api/production/items/'+i.id,'PATCH',{selectedResult:a.id});i.selectedResult=a.id;})}),'Use this final'));
        return panel;
      }),
      !refs.length&&!results.length?h('section',{class:'prod-reference-empty'},h('p',{},'No reference yet'),filePicker(b,i.id,'Add reference')):null
    );
    const done=h('input',{type:'checkbox',checked:i.done,disabled:!i.results.some(r=>r.id===i.selectedResult&&r.exists),onchange:handle(()=>patchItem(i,{done:!i.done}))});
    const currentJob=i.job&&['queued','running','failed'].includes(i.job.state)?h('div',{class:'prod-job'},h('span',{},i.job.state==='failed'?(i.job.error||'Render failed'):(i.job.state==='queued'?'Queued':'Rendering')),i.job.state!=='failed'?h('progress',{max:100,value:Math.min(100,Math.max(0,(Number(i.job.progress)||0)*100))}):null,h('a',{href:'#/renders',class:'prod-textlink'},'Renders'),i.job.productionError?h('p',{class:'err'},i.job.productionError):null):null;
    const projectActions=i.projects.map(p=>h('div',{class:'prod-project-action'},i.projects.length>1?h('strong',{},p.title):null,h('a',{href:'#/review/'+p.id+'/~live',class:'prod-review-button'},icon('play'),'Live preview'),btn('Render',queueRender(i,p),'sm','renders'),h('a',{href:'#/p/'+p.id,class:'prod-textlink'},'Film details')));
    return h('article',{class:'prod-item'+(i.done?' completed':'')+(refs.length+results.length>1?' wide':'')},
      h('div',{class:'prod-item-head'},h('div',{class:'prod-item-title'},h('span',{class:'prod-number'},String(b.items.findIndex(x=>x.id===i.id)+1).padStart(2,'0')),h('h3',{},i.title),actionMenu('Video options: '+i.title,videoActions(b,i))),h('div',{class:'row prod-actions'},tag(i.status),h('label',{class:'prod-done'},done,'Done'))),
      h('div',{class:'prod-visual-layout'},
        mediaArea,
        h('div',{class:'prod-card-info'},noteEditor(i),currentJob,...projectActions)),
      i.missing.includes('reference')&&i.references.length?h('p',{class:'prod-warning'},'Reference file is missing.'):null
    );
  }
  function draw(){
    closeMenu();const b=batch();if(!b&&data.batches.length){batchId=data.batches[0].id;return draw();}
    const side=h('aside',{class:'prod-batches'},h('div',{class:'prod-side-heading'},h('h3',{},'Batches'),btn('New',addBatch,'primary sm','plus')),
      ...data.batches.map(x=>h('div',{class:'prod-batch-wrap'},
        h('button',{type:'button',class:'prod-batch'+(x.id===batchId?' selected':''),onclick:()=>selectBatch(x.id)},h('div',{class:'prod-batch-line'},h('strong',{},x.title),h('span',{class:'dim'},x.counts.done+'/'+x.counts.total)),h('progress',{max:Math.max(1,x.counts.total),value:x.counts.done})),
        actionMenu('Batch options: '+x.title,batchActions(x)))),
      btn('Trash'+(data.trash?.length?' ('+data.trash.length+')':''),showTrash,'prod-trash-button','trash'));
    if(!b){content.replaceChildren(side,h('section',{class:'prod-main prod-empty'},icon('production'),h('h2',{},'Create your first batch'),h('p',{class:'dim'},'Add videos to a batch, then tell Codex to process it.'),btn('Create batch',addBatch,'primary','plus')));return;}
    const c=b.counts, visible=b.items;
    const main=h('section',{class:'prod-main'},
      h('header',{class:'prod-header'},h('div',{class:'prod-header-copy'},h('p',{class:'prod-eyebrow'},'PRODUCTION'),h('h1',{},b.title),h('p',{class:'dim'},c.done+' / '+c.total+' done')),
        h('div',{class:'prod-header-actions'},actionMenu('Batch options',batchActions(b)),readyForQueue(b).length?btn('Render reviewed ('+readyForQueue(b).length+')',queueBatch(b),'','renders'):null)),
      h('div',{class:'prod-toolbar'},h('div',{class:'row prod-actions'},filePicker(b,undefined,'Add videos'),btn('Add idea',addBlank(b),'','plus')),
        h('span',{class:'prod-codex-hint'},'Tell Codex: ',h('strong',{},'Process '+b.title))),
      (b.style||b.brief)?h('details',{class:'prod-defaults'},h('summary',{},'Batch notes'),h('p',{},combinedNote(b.style,b.brief))):null,
      h('div',{class:'prod-items'},...(visible.length?visible.map(i=>itemCard(b,i)):[h('div',{class:'prod-empty'},h('h3',{},b.items.length?'Nothing here':'Drop your videos here'),h('p',{class:'dim'},b.items.length?'Try another filter.':'Add multiple videos at once. Notes are optional.'),!b.items.length?filePicker(b,undefined,'Add videos'):null)]))
    );
    main.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files')){e.preventDefault();main.classList.add('prod-drag');}});
    main.addEventListener('dragleave',e=>{if(!main.contains(e.relatedTarget))main.classList.remove('prod-drag');});
    main.addEventListener('drop',e=>{main.classList.remove('prod-drag');if(e.dataTransfer.files.length){e.preventDefault();if(!busy)uploadFiles(b,[...e.dataTransfer.files]).catch(err=>toast(err.message,true));}});
    content.replaceChildren(side,main);
  }
  draw();signature=JSON.stringify(data);
  const timer=setInterval(async()=>{if(disposed||busy||popup||pendingNotes.size||content.contains(document.activeElement)&&document.activeElement?.matches('textarea')||document.querySelector('dialog[open],.modal-bg')||[...content.querySelectorAll('video,audio')].some(v=>!v.paused&&!v.ended))return;try{const next=await api('/api/production');const sig=JSON.stringify(next);if(!disposed&&sig!==signature){data=next;signature=sig;draw();}}catch{}},3500);
  return ()=>{disposed=true;closeMenu();clearInterval(timer);};
}
