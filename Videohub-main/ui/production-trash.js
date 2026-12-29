// One UI shared by Production's Trash dialog and the Cleanup page.
import { h, api, toast, GB } from './app.js';
import { icon } from './icons.js';
import { trashName } from './system.js';
const btn=(text,fn,cls='',ico)=>h('button',{type:'button',class:cls,onclick:fn},ico?icon(ico):null,text);
const post=(path,body)=>api(path,{method:'POST',body});
const kind=t=>t.kind==='batch'?'Batch':t.kind==='item'?'Video in '+t.batchTitle:'File in '+t.itemTitle;
const size=n=>n?GB(n):'0 B';
function modal(title,body,confirmLabel,action){
  const d=h('dialog',{class:'prod-trash-dialog prod-trash-review'});
  const status=h('p',{class:'dim',role:'status'});
  let working=false;
  const cancel=btn('Cancel',()=>d.close(),'ghost');
  const confirm=btn(confirmLabel,async()=>{
    if(working)return;working=true;cancel.disabled=confirm.disabled=true;status.textContent='Moving reviewed files to the '+trashName()+'…';
    try{await action();d.close();}catch(e){status.textContent=e.message;working=false;cancel.disabled=confirm.disabled=false;toast(e.message,true);}
  },'danger prod-permanent-delete','trash');
  d.addEventListener('cancel',e=>{if(working)e.preventDefault();});
  d.addEventListener('close',()=>d.remove());
  d.append(h('h2',{},title),body,status,h('div',{class:'prod-trash-dialog-actions'},cancel,confirm));document.body.append(d);d.showModal();
}
export function productionTrashPanel({onChanged=async()=>{},compact=false}={}){
  const root=h('div',{class:'prod-trash-content'+(compact?' compact':'')});
  let data=null,busy=false,alive=true;
  function draw(){
    if(!alive)return;
    if(!data){root.replaceChildren(h('p',{class:'dim'},'Checking Production Trash…'));return;}
    const entries=data.entries||[],available=entries.filter(t=>!t.blocked);
    if(compact&&!entries.length){root.replaceChildren(h('div',{class:'prod-trash-empty-inline'},icon('ready'),h('span',{},'Production Trash is empty. Removed batches and videos appear here.'),btn('Refresh',load,'sm ghost','refresh')));return;}
    const totals=h('div',{class:'prod-trash-totals'},h('span',{},h('strong',{},String(entries.length)),' entries'),h('span',{},h('strong',{},size(data.bytes)),' registered file size'),h('span',{},h('strong',{},size(data.reclaimable)),' estimated recoverable'));
    const explanation=h('p',{class:'dim prod-trash-explanation'},'Trash entries can still be restored. Deleting from this list sends only registered Production files to the '+trashName()+'. Original references, editable films and unregistered files stay untouched. Space is recovered after the system bin is emptied; shared hard links may free nothing.');
    const actions=h('div',{class:'prod-trash-toolbar'},h('span',{class:'dim'},entries.length?'Choose an entry or clear available entries.':'No removed Production entries.'),
      entries.length?btn(available.length===entries.length?'Empty Trash':'Review available',()=>review(available),'danger sm prod-permanent-delete','trash'):null,btn('Refresh',load,'sm ghost','refresh'));
    if(entries.length&&actions.querySelector('button'))actions.querySelector('button').disabled=busy||data.busy||!available.length;
    const list=h('div',{class:'prod-trash-list'},...(entries.length?entries.map(t=>{
      const restore=btn('Restore',()=>restoreEntry(t),'sm','reset');restore.disabled=busy||data.busy;
      const remove=btn('Delete from Trash',()=>review([t]),'sm danger prod-permanent-delete','trash');remove.disabled=busy||data.busy||!!t.blocked;
      return h('div',{class:'prod-trash-row'},h('div',{class:'prod-trash-row-copy'},h('strong',{},t.title),h('small',{class:'dim'},kind(t)),
        t.blocked?h('small',{class:'prod-trash-blocked'},t.blocked):h('small',{class:'dim'},`${t.files||0} local files · ${size(t.bytes)} · ${size(t.reclaimable)} potentially recoverable${t.missing?' · '+t.missing+' missing':''}`)),
        h('div',{class:'prod-trash-row-actions'},restore,remove));
    }):[h('div',{class:'prod-trash-empty'},icon('trash'),h('strong',{},'Production Trash is empty'),h('span',{class:'dim'},'Deleted cards and batches will appear here.'))]));
    root.replaceChildren(totals,explanation,actions,list);
  }
  async function load(){
    try{data=await api('/api/production/trash');draw();}
    catch(e){if(alive)root.replaceChildren(h('p',{class:'dim'},'Could not load Production Trash. '+e.message),btn('Retry',load,'sm','refresh'));}
  }
  async function restoreEntry(entry){
    if(busy)return;busy=true;draw();
    try{await post('/api/production/restore',entry);await onChanged();toast('Restored to Production.');await load();}
    catch(e){toast(e.message,true);}finally{busy=false;draw();}
  }
  async function review(entries){
    if(busy||!entries.length)return;busy=true;draw();
    const keys=entries.map(e=>e.key);
    try{
      const plan=await post('/api/production/trash/preview',{keys});
      const body=h('div',{class:'prod-trash-review-body'},
        h('p',{},`${plan.entries.length} Production entr${plan.entries.length===1?'y':'ies'} will be permanently removed from the board.`),
        h('div',{class:'prod-trash-totals'},h('span',{},h('strong',{},String(plan.files)),' files'),h('span',{},h('strong',{},size(plan.bytes)),' file size'),h('span',{},h('strong',{},size(plan.reclaimable)),' estimated recoverable')),
        h('p',{class:'dim'},'Files go to the '+trashName()+', not directly to permanent disk deletion. Originals, editable films, and unregistered files are protected. You cannot restore the Production entry once it is deleted.'),
        plan.missing?h('p',{class:'dim'},plan.missing+' registered files are already missing; their records will be removed.'):null,
        h('details',{class:'prod-trash-file-list'},h('summary',{},'Review all '+plan.files+' files'),...plan.filesToRecycle.map(f=>h('div',{class:'prod-trash-file'},h('div',{},h('strong',{},f.name),h('small',{class:'dim',title:f.path},f.path)),h('span',{class:'dim'},size(f.size),f.shared?h('small',{},'Shared link'):null)))));
      modal(entries.length===1?'Delete from Production Trash?':'Empty Production Trash?',body,'Move to '+trashName(),async()=>{
        const result=await post('/api/production/trash/purge',{keys,fingerprint:plan.fingerprint});
        await onChanged();await load();
        if(result.failed.length){
          const details=result.failed.map(f=>f.title+': '+f.errors.map(e=>e.name+' — '+e.error).join('; ')).join('\n');
          toast(`${result.removed.length} removed; ${result.failed.length} kept in Trash. ${details}`,true);
        }else toast(`${result.removed.length} removed from Production Trash. ${result.recycled} files moved to the ${trashName()}.`);
      });
    }catch(e){toast(e.message,true);await load();}finally{busy=false;draw();}
  }
  draw();load();return {el:root,refresh:load,destroy(){alive=false;}};
}
