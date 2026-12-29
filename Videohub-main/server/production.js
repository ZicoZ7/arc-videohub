// Local production batches. No cloud, agent execution, or separate renderer. Reviewed Trash uses the OS recycle bin.
// The board owns IDs, briefs and decisions; films and render jobs retain their existing contracts.
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { trash as recycle } from './platform.js';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { DATA_DIR, readJson, writeJson, isInside, norm, probe } from './util.js';
import { outputsDir } from './ciktilar-dir.js';
import { config, baseDir } from './config.js';

const DB = path.join(DATA_DIR, 'production.json');
let purgeActive=false;
export const purgeBusy=()=>purgeActive;
const mutable=()=>{if(purgeActive)throw error('Production Trash is being cleared; wait until it finishes.',409);};
const mediaExt = /\.(mp4|mov|webm|mkv|m4v|avi|mp3|wav|m4a|ogg|flac|aac|png|jpe?g|webp|gif)$/i;
const videoExt = /\.(mp4|mov|webm|mkv|m4v|avi)$/i;
const LIMIT = 2 * 1024 ** 3;
const error = (message, code = 400) => Object.assign(new Error(message), { code });
const now = () => new Date().toISOString();
const id = prefix => prefix + '-' + randomUUID().slice(0, 12);
const clean = (s, max = 150) => String(s ?? '').trim().slice(0, max);
const slug = s => clean(s, 80).replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').replace(/[. ]+$/g, '').trim() || 'Untitled';
const safeName = name => {
  if (typeof name !== 'string' || name.length > 240 || !mediaExt.test(name) || /[\\/:*?"<>|\x00-\x1f]/.test(name)) throw error('Choose a supported local video, audio or image file.');
  return slug(path.basename(name, path.extname(name))) + path.extname(name).toLowerCase();
};
const load = () => {
  if (!fs.existsSync(DB)) return { version: 1, batches: [] };
  const data = readJson(DB, null);
  if (!data || data.version !== 1 || !Array.isArray(data.batches)) throw error('Production data could not be read. No changes made.', 500);
  return data;
};
const save = db => writeJson(DB, db);
const file = f => { try { return fs.statSync(f).isFile(); } catch { return false; } };
const refDir = item => path.join(item.folder, 'References');
const resultDir = item => path.join(item.folder, 'Results');
function validateBatch(batch) {
  const real=fs.realpathSync(batch.folder);
  if(batch.realFolder && norm(real)!==norm(batch.realFolder)) throw error('Production batch directory was redirected. No files changed.',409);
}
function dirs(item, batch) {
  validateBatch(batch);
  for (const f of [item.folder, refDir(item), resultDir(item)]) {
    if (!isInside(f, batch.folder) || !isInside(f, item.folder)) throw error('Production folder moved or redirected; check the folder first.', 409);
    fs.mkdirSync(f, { recursive: true });
  }
}
function lookup(db, batchId, itemId, includeTrash=false) {
  const batch = db.batches.find(b => b.id === batchId && (includeTrash || !b.trashedAt));
  if (!batch) throw error('Batch not found.', 404);
  const item = itemId ? batch.items.find(i => i.id === itemId && (includeTrash || !i.trashedAt)) : null;
  if (itemId && !item) throw error('Production item not found.', 404);
  return { batch, item };
}
function byItem(db, itemId, includeTrash=false) {
  for (const batch of db.batches) {
    if(batch.trashedAt&&!includeTrash)continue;
    const item = batch.items.find(i => i.id === itemId && (includeTrash || !i.trashedAt));
    if (item) return { batch, item };
  }
  throw error('Production item not found.', 404);
}
function writeBrief(batch, item) {
  validateBatch(batch);
  if (!isInside(item.folder, batch.folder)) throw error('Production folder is outside its batch.', 409);
  writeJson(path.join(item.folder, 'brief.json'), {
    batchId: batch.id, itemId: item.id, title: item.title, batchStyle: batch.style, batchBrief: batch.brief,
    style: item.style, brief: item.brief, references: item.references.filter(r=>!r.trashedAt), projects: item.projects,
    results: item.results.filter(r=>!r.trashedAt), selectedResult: item.selectedResult, done: item.done,
  });
}
const touch = (b, i) => { b.updatedAt = now(); if (i) i.updatedAt = b.updatedAt; };
export function createBatch(body = {}) {
  mutable();
  const title = clean(body.title) || 'Batch ' + new Date().toLocaleDateString('en-CA');
  const root = path.join(outputsDir(), 'Production');
  if (!isInside(root, outputsDir())) throw error('The Production folder must stay inside the configured outputs folder.');
  const b = { id: id('batch'), title, style: clean(body.style, 3000), brief: clean(body.brief, 12000), items: [], createdAt: now(), updatedAt: now() };
  b.folder = path.join(root, slug(title) + ' - ' + b.id);
  if (!isInside(b.folder, root)) throw error('Invalid batch folder.');
  fs.mkdirSync(b.folder, { recursive: true }); b.realFolder=fs.realpathSync(b.folder);
  const db = load(); db.batches.unshift(b); save(db); return b;
}
export function updateBatch(batchId, body) {
  mutable();
  const db = load(), { batch } = lookup(db, batchId);
  if (body.title !== undefined) { const name = clean(body.title); if (!name) throw error('Batch needs a name.'); batch.title = name; }
  if (body.style !== undefined) batch.style = clean(body.style, 3000);
  if (body.brief !== undefined) batch.brief = clean(body.brief, 12000);
  touch(batch); save(db); for (const item of batch.items) writeBrief(batch,item); return batch;
}
function draftItem(batch, title) {
  const item = { id: id('item'), title: clean(title) || 'Video ' + String(batch.items.length + 1).padStart(2,'0'),
    style: '', brief: '', stage: 'draft', references: [], projects: [], results: [], selectedResult: null,
    done: false, createdAt: now(), updatedAt: now() };
  item.folder = path.join(batch.folder, slug(item.title) + ' - ' + item.id);
  const filmRoot = (config().roots || []).find(r => r.enabled !== false && r.type === 'container')?.path || path.join(baseDir(),'films');
  item.filmFolder = path.join(filmRoot, 'production-' + item.id);
  dirs(item, batch); return item;
}
export function addItem(batchId, body = {}) {
  mutable();
  const db = load(), { batch } = lookup(db, batchId);
  const item = draftItem(batch, body.title);
  item.style = clean(body.style,3000); item.brief = clean(body.brief,12000); batch.items.push(item);
  touch(batch, item); save(db); writeBrief(batch,item); return item;
}
function free(dir, name) {
  const ext = path.extname(name), base = path.basename(name,ext);
  let target = path.join(dir,name);
  for (let n=2;fs.existsSync(target);n++) target=path.join(dir,base+' ('+n+')'+ext);
  if (!isInside(target,dir)) throw error('Invalid destination.');
  return target;
}
// Explicit selected local files are linked without extra space where possible.
// Never move/delete the original. A different drive gets an exclusive copy.
async function collectFile(source, dir) {
  if (typeof source !== 'string' || !path.isAbsolute(source) || !file(source)) throw error('Choose an existing full local file path.');
  source=fs.realpathSync(source);
  const st = fs.statSync(source); if (st.size < 1 || st.size > LIMIT) throw error('Media must be nonempty and at most 2 GB.');
  const name = safeName(path.basename(source)), dest = free(dir,name);
  let mode='link';
  try { await fs.promises.link(source,dest); } catch { await fs.promises.copyFile(source,dest,fs.constants.COPYFILE_EXCL); mode='copy'; }
  if (fs.statSync(dest).size !== st.size) { try { fs.unlinkSync(dest); } catch {} throw error('Collected file size did not match.',500); }
  return { id:id('asset'), name:path.basename(dest), path:dest, size:st.size, mode, createdAt:now() };
}
export async function importLocal(batchId, { paths, itemId } = {}) {
  mutable();
  if (!Array.isArray(paths) || paths.length < 1 || paths.length > 100) throw error('Choose up to 100 local media files.');
  const accepted=[],failed=[];
  for (const source of paths) {
    try {
      if (typeof source!=='string'||!path.isAbsolute(source)||!file(source)) throw error('File not found or not an absolute path.');
      safeName(path.basename(source));
      if(fs.statSync(source).size<1||fs.statSync(source).size>LIMIT)throw error('Media must be nonempty and at most 2 GB.');
      const first=lookup(load(),batchId,itemId);
      const target=first.item||draftItem(first.batch,path.basename(source,path.extname(source)));
      dirs(target,first.batch);
      const asset=await collectFile(source,refDir(target));
      const db=load(),{batch,item}=lookup(db,batchId,itemId),current=item||target;
      current.references.push(asset);
      if(!item)batch.items.push(current);
      touch(batch,current);save(db);writeBrief(batch,current);accepted.push(current.id);
    } catch(e) { failed.push({path:String(source),error:e.message}); }
  }
  return {accepted,failed};
}
// Browser file picker uploads to this loopback server only. Stream; never base64-buffer a video.
export async function uploadReference(batchId,itemId,req,url) {
  mutable();
  const name=safeName(url.searchParams.get('name')||'');
  const size=Number(req.headers['content-length']);
  if(req.headers['content-type']!=='application/octet-stream'||!Number.isSafeInteger(size)||size<1||size>LIMIT) throw error('Choose a nonempty local file (maximum 2 GB).',413);
  const initial=load(), {batch,item}=lookup(initial,batchId,itemId);
  const target=item||draftItem(batch,path.basename(name,path.extname(name))); dirs(target,batch);
  const tmp=free(refDir(target),'.upload-'+randomUUID()+'.part');
  let received=0, dest;
  try {
    const count=new Transform({transform(buf,enc,cb){received+=buf.length;cb(received>size?error('Upload size exceeded.',413):null,buf);}});
    await pipeline(req,count,fs.createWriteStream(tmp,{flags:'wx'}));
    if(received!==size) throw error('Incomplete upload.',400);
    dest=free(refDir(target),name); fs.renameSync(tmp,dest);
    const db=load(), resolved=lookup(db,batchId,itemId), current=resolved.item||target;
    const asset={id:id('asset'), name:path.basename(dest),path:dest,size,mode:'import',createdAt:now()};
    current.references.push(asset); if(!resolved.item) resolved.batch.items.push(current);
    touch(resolved.batch,current);save(db);writeBrief(resolved.batch,current);return current;
  } catch(e) { try{fs.unlinkSync(tmp)}catch{}; throw e; }
}
export function productionForProject(p) {
  if(!p) return null;
  const db=load();
  for(const batch of db.batches){
    const item=batch.items.find(i => i.id===p.meta?.productionItemId || norm(i.filmFolder)===norm(p.path) || i.projects.some(x=>x.id===p.id||norm(x.path)===norm(p.path)));
    if(item) return {batch,item};
  }
  return null;
}
export function linkProject(itemId,p) {
  mutable();
  if(!p || p.group || !p.path || !fs.existsSync(p.path) || p.rootType==='media') throw error('Choose an editable VideoHub film, not a finished-video folder.');
  const db=load(),{batch,item}=byItem(db,itemId),prior=productionForProject(p);
  if(prior && prior.item.id!==itemId) throw error('That film already belongs to another Production item.',409);
  const metaPath=path.join(p.path,'.videohub','project.json');
  if(!isInside(metaPath,p.path)) throw error('Film metadata is outside the film folder.');
  const meta=readJson(metaPath,fs.existsSync(metaPath)?null:{});if(!meta||typeof meta!=='object'||Array.isArray(meta))throw error('The film metadata is unreadable. No changes made.',409);
  writeJson(metaPath,{...meta,productionItemId:item.id,productionBatchId:batch.id});
  item.projects=item.projects.filter(x=>x.id!==p.id&&norm(x.path)!==norm(p.path));
  item.projects.push({id:p.id,title:p.title||p.name,path:p.path}); if(['draft','ready'].includes(item.stage)) item.stage='creating';
  touch(batch,item);save(db);writeBrief(batch,item);return item;
}
export function renderDestination(p) {
  const info=productionForProject(p);
  if(!info || purgeActive) return null;
  dirs(info.item,info.batch);
  return {batchId:info.batch.id,itemId:info.item.id,dir:resultDir(info.item)};
}
export function recordRender({itemId,projectId,source,linked,kind='final',jobId,version}) {
  mutable();
  if(!itemId||kind!=='final'||!linked||!file(linked)) return null;
  const db=load(),{batch,item}=byItem(db,itemId,true);
  if(!isInside(linked,resultDir(item))) throw error('Render destination does not belong to this Production item.',409);
  if(!item.results.some(r=>norm(r.path)===norm(linked))){
    const asset={id:id('result'),name:path.basename(linked),path:linked,source,projectId,jobId,version,size:fs.statSync(linked).size,createdAt:now()};
    item.results.push(asset);item.selectedResult=asset.id;item.done=false;item.stage='finished';touch(batch,item);save(db);writeBrief(batch,item);return asset;
  }
  return item.results.find(r=>norm(r.path)===norm(linked));
}
export async function importResult(itemId,source){
  mutable();
  if(!videoExt.test(String(source))||!file(source)) throw error('Choose an existing rendered video.');
  const info=await probe(source); if(!info?.ok||!(info.dur>0)||!info.w||!info.h) throw error('The video could not be verified as playable.');
  const db=load(),{batch,item}=byItem(db,itemId);dirs(item,batch);
  const asset=await collectFile(source,resultDir(item)); asset.id=id('result');
  const latest=load(),resolved=byItem(latest,itemId),current=resolved.item;
  current.results.push(asset);current.selectedResult=asset.id;current.done=false;current.stage='finished';touch(resolved.batch,current);save(latest);writeBrief(resolved.batch,current);return current;
}
export function updateItem(itemId,body={}){
  mutable();
  const db=load(),{batch,item}=byItem(db,itemId);
  if(body.title!==undefined){const title=clean(body.title);if(!title)throw error('Video needs a name.');item.title=title;}
  if(body.style!==undefined)item.style=clean(body.style,3000);
  if(body.brief!==undefined)item.brief=clean(body.brief,12000);
  if(body.stage!==undefined){if(!['draft','ready','creating','review','revision','finished'].includes(body.stage))throw error('Invalid production stage.');item.stage=body.stage;}
  if(body.selectedResult!==undefined){if(!item.results.some(r=>!r.trashedAt&&r.id===body.selectedResult&&file(r.path)))throw error('Select an available result.');item.selectedResult=body.selectedResult;}
  if(body.done!==undefined){if(typeof body.done!=='boolean')throw error('Invalid Done value.');if(body.done&&!item.results.some(r=>!r.trashedAt&&r.id===item.selectedResult&&file(r.path)))throw error('Select a finished video before marking Done.');item.done=body.done;}
  touch(batch,item);save(db);writeBrief(batch,item);return item;
}
function currentProjects(item,projects){
  return projects.filter(p=>p.meta?.productionItemId===item.id||norm(p.path)===norm(item.filmFolder)||item.projects.some(x=>x.id===p.id||norm(x.path)===norm(p.path))).map(p=>({id:p.id,title:p.title||p.name,path:p.path,status:p.status,notesOpen:p.notesOpen||0,latest:p.latest||null,live:!!p.render?.script||!!p.latest||!!p.meta?.live,titleIdeas:p.meta?.titleIdeas||[],postIdeas:p.meta?.postIdeas||[],captions:p.meta?.transcript?.file||null,outputs:(p.outputs||[]).filter(o=>['final','web'].includes(o.role)).map(o=>({path:o.path,name:o.name,rel:o.rel}))}));
}
export function board(projects=[],jobs=[]){
  const db=load();
  return {version:db.version,trash:trashList(db),root:path.join(outputsDir(),'Production'),batches:db.batches.filter(b=>!b.trashedAt).map(batch=>{
    const items=batch.items.filter(i=>!i.trashedAt).map(item=>{
      const ps=currentProjects(item,projects);
      const relevant=jobs.filter(j=>ps.some(p=>p.id===j.project)||j.production?.itemId===item.id);
      const active=relevant.find(j=>['queued','running'].includes(j.state)),latest=relevant[0];
      const references=item.references.filter(r=>!r.trashedAt).map(r=>({...r,exists:file(r.path)}));
      const results=item.results.filter(r=>!r.trashedAt).map(r=>({...r,exists:file(r.path)}));
      const missing=[];if(!references.some(r=>r.exists))missing.push('reference');
      const selected=results.find(r=>r.id===item.selectedResult&&r.exists);
      let status=item.done&&selected?'done':active?'rendering':latest?.state==='failed'&&item.stage!=='revision'&&(!results.some(r=>r.jobId===latest.id))?'failed':(item.stage==='revision'||ps.some(p=>p.notesOpen>0))?'revision':results.some(r=>r.exists)?'finished':item.stage==='review'?'review':ps.length||item.stage==='creating'?'creating':missing.length?'draft':'ready';
      return {...item,status,missing,references,results,storedProjectLinks:item.projects,projects:ps,job:active||latest||null};
    });
    return {...batch,items,counts:{total:items.length,done:items.filter(i=>i.status==='done').length,finished:items.filter(i=>['done','finished'].includes(i.status)).length,ready:items.filter(i=>i.status==='ready').length,review:items.filter(i=>['review','revision'].includes(i.status)).length,active:items.filter(i=>['creating','rendering'].includes(i.status)).length,failed:items.filter(i=>i.status==='failed').length}};
  })};
}
export function assetFor(itemId,assetId){
  const {batch,item}=byItem(load(),itemId),a=[...item.references,...item.results].find(x=>x.id===assetId&&!x.trashedAt);
  if(!a||!file(a.path)||!isInside(a.path,item.folder)||!isInside(a.path,batch.folder)||!mediaExt.test(a.path)) throw error('Media unavailable.',404);
  return a.path;
}
export function itemFolder(itemId){const {batch,item}=byItem(load(),itemId);dirs(item,batch);return item.folder;}
export function batchFolder(batchId){const {batch}=lookup(load(),batchId);validateBatch(batch);return batch.folder;}


// Reversible board trash: files, editable film associations and permanent IDs stay intact.
function trashList(db){
  const entries=[];
  const entry=(kind,b,i,a)=>({key:[kind,b.id,i?.id,a?.id].filter(Boolean).join('/'),kind,batchId:b.id,itemId:i?.id,assetId:a?.id,title:a?.name||i?.title||b.title,batchTitle:b.title,itemTitle:i?.title,trashedAt:(a||i||b).trashedAt});
  for(const b of db.batches){
    if(b.trashedAt){entries.push(entry('batch',b));continue;}
    for(const i of b.items){
      if(i.trashedAt){entries.push(entry('item',b,i));continue;}
      for(const a of [...i.references,...i.results])if(a.trashedAt)entries.push(entry('asset',b,i,a));
    }
  }
  return entries.sort((a,b)=>b.trashedAt.localeCompare(a.trashedAt));
}
function trashTarget(db,{kind,batchId,itemId,assetId},restoring=false){
  if(!['batch','item','asset'].includes(kind)||typeof batchId!=='string')throw error('Choose a batch, video or file.');
  // A child may only be restored after its parent is restored.
  const {batch,item}=lookup(db,batchId,kind==='batch'?null:itemId,true);
  if(kind!=='batch'&&(!item||batch.trashedAt))throw error('Restore the batch first.',409);
  if(kind==='asset'&&item.trashedAt)throw error('Restore the video card first.',409);
  const asset=kind==='asset'?[...item.references,...item.results].find(a=>a.id===assetId):null;
  if(kind==='asset'&&!asset)throw error('File not found.',404);
  const target=asset||item||batch;
  if(restoring?!target.trashedAt:!!target.trashedAt)throw error(restoring?'That entry is not in Trash.':'That entry is already in Trash.',409);
  return {batch,item,asset,target};
}
export function setTrashed(body,projects=[],jobs=[],restoring=false){
  mutable();
  const db=load(),{batch,item,asset,target}=trashTarget(db,body,restoring);
  const affected=item?[item]:batch.items;
  if(!restoring&&affected.some(i=>{
    const ps=currentProjects(i,projects);
    return jobs.some(j=>['queued','running'].includes(j.state)&&(ps.some(p=>p.id===j.project)||j.production?.itemId===i.id));
  }))throw error('A render is queued or running. Wait until it finishes before removing this entry.',409);
  if(restoring)delete target.trashedAt;else target.trashedAt=now();
  if(asset&&item.results.includes(asset)){
    const available=item.results.filter(r=>!r.trashedAt&&file(r.path));
    if(!available.some(r=>r.id===item.selectedResult)){
      item.selectedResult=available.at(-1)?.id||null;item.done=false;
      if(!available.length&&item.stage==='finished')item.stage='review';
    }
  }
  touch(batch,item);save(db);
  if(item&&!item.trashedAt&&fs.existsSync(item.folder))writeBrief(batch,item);
  return {ok:true};
}


// Permanent removal from Production Trash is limited to registered, owned regular
// files. Never recursively remove a batch/card directory: extra files and project
// sources may belong to the owner. The operating system handles bin recovery.
function activeRender(item,projects,jobs){
  const ps=currentProjects(item,projects);
  return jobs.some(j=>['queued','running'].includes(j.state)&&(ps.some(p=>p.id===j.project)||j.production?.itemId===item.id));
}
function regularOwned(filePath,dir,batch,item,kind,assetId){
  if(typeof filePath!=='string'||!path.isAbsolute(filePath)||norm(path.dirname(filePath))!==norm(dir)||
      !isInside(dir,item.folder)||!isInside(item.folder,batch.folder)||norm(dir)===norm(batch.folder)||
      !isInside(filePath,dir))throw error('A Production file is outside its expected folder. No files changed.',409);
  const expectedReal=path.resolve(batch.realFolder||batch.folder,path.relative(batch.folder,filePath));
  let st;
  try{st=fs.lstatSync(filePath,{bigint:true});}
  catch(e){if(e.code==='ENOENT'||e.code==='ENOTDIR')return {path:filePath,kind,assetId,missing:true,size:0};throw error('Could not inspect '+path.basename(filePath)+'. No files changed.',409);}
  validateBatch(batch);
  if(!st.isFile()||st.isSymbolicLink()||norm(fs.realpathSync(filePath))!==norm(expectedReal))throw error('A file or folder was redirected or is not a regular Production file. No files changed.',409);
  if(kind==='brief'){
    const b=readJson(filePath,null);
    if(!b||b.batchId!==batch.id||b.itemId!==item.id)return null; // a changed/unknown file belongs to the user
  }
  return {path:filePath,kind,assetId,size:Number(st.size),dev:String(st.dev),ino:String(st.ino),nlink:Number(st.nlink),mtime:String(st.mtimeNs),root:batch.folder};
}
function entryInventory(db,entry,projects,jobs){
  const {batch,item,asset}=trashTarget(db,entry,true);
  const affected=item?[item]:batch.items;
  if(affected.some(i=>activeRender(i,projects,jobs)))throw error('A render is queued or running for this entry. Wait until it finishes.',409);
  const files=[];
  for(const i of affected){
    const refs=asset?i.references.filter(a=>a.id===asset.id):i.references;
    const results=asset?i.results.filter(a=>a.id===asset.id):i.results;
    for(const a of refs){if(!mediaExt.test(a.path))throw error('Unsupported reference path. No files changed.',409);files.push(regularOwned(a.path,refDir(i),batch,i,'reference',a.id));}
    for(const a of results){if(!videoExt.test(a.path))throw error('Unsupported final video path. No files changed.',409);files.push(regularOwned(a.path,resultDir(i),batch,i,'result',a.id));}
    if(!asset){const b=regularOwned(path.join(i.folder,'brief.json'),i.folder,batch,i,'brief');if(b)files.push(b);}
  }
  // No duplicate metadata paths can authorize deleting a still-active asset.
  const keys=new Set(files.filter(f=>f.kind!=='brief').map(f=>f.assetId));
  const paths=new Set(files.map(f=>norm(f.path)));
  for(const b of db.batches)for(const i of b.items)for(const a of [...i.references,...i.results])
    if(!keys.has(a.id)&&paths.has(norm(a.path)))throw error('A file is also registered in another entry. Remove only its own copy.',409);
  return {entry,files};
}
function sizes(files){
  const existing=files.filter(f=>!f.missing), media=existing.filter(f=>f.kind!=='brief'),groups=new Map();
  for(const f of existing){
    // Only count known physical identities; all names of the same inode must
    // be included before deleting those names could release its disk space.
    if(f.ino==='0'||!f.nlink)continue;
    const key=f.dev+':'+f.ino, g=groups.get(key)||{count:0,links:f.nlink,size:f.size};g.count++;g.links=Math.max(g.links,f.nlink);groups.set(key,g);
  }
  let reclaimable=0;for(const g of groups.values())if(g.count>=g.links)reclaimable+=g.size;
  return {files:existing.length,mediaFiles:media.length,missing:files.length-existing.length,bytes:existing.reduce((n,f)=>n+f.size,0),reclaimable};
}
function buildPurgePlan(ids,projects=[],jobs=[]){
  if(!Array.isArray(ids)||!ids.length||ids.some(k=>typeof k!=='string'))throw error('Choose one or more entries from Production Trash.');
  const db=load(),list=trashList(db),wanted=[...new Set(ids)].sort(),entries=wanted.map(k=>list.find(t=>t.key===k));
  if(entries.some(e=>!e))throw error('Trash changed; refresh and review again.',409);
  const inventory=entries.map(e=>entryInventory(db,e,projects,jobs));
  const files=inventory.flatMap(x=>x.files);
  const unique=new Set(files.map(f=>norm(f.path)));
  if(unique.size!==files.length)throw error('Duplicate file paths in Trash. No files changed.',409);
  const fingerprint=createHash('sha256').update(JSON.stringify(inventory)).digest('hex');
  return {inventory,files,fingerprint,counts:sizes(files)};
}
export function trashOverview(projects=[],jobs=[]){
  const db=load(),entries=trashList(db),available=[];
  const rows=entries.map(e=>{
    try{const x=entryInventory(db,e,projects,jobs);available.push(...x.files);return {...e,...sizes(x.files),blocked:null};}
    catch(err){return {...e,blocked:err.message};}
  });
  // Overlapping registry paths are refused in preview; totals only use unique physical paths.
  const files=[...new Map(available.map(f=>[norm(f.path),f])).values()];
  return {entries:rows,...sizes(files),busy:purgeActive};
}
export function previewPurge(ids,projects=[],jobs=[]){
  mutable();const plan=buildPurgePlan(ids,projects,jobs);
  return {entries:plan.inventory.map(x=>({...x.entry,...sizes(x.files)})),...plan.counts,fingerprint:plan.fingerprint,
    filesToRecycle:plan.files.filter(f=>!f.missing).map(f=>({name:path.basename(f.path),path:f.path,size:f.size,kind:f.kind,shared:f.nlink>1}))};
}
export async function purgeTrash(ids,fingerprint,projects=[],jobs=[],recycler=recycle){
  mutable();const plan=buildPurgePlan(ids,projects,jobs);
  if(typeof fingerprint!=='string'||fingerprint!==plan.fingerprint)throw error('Files changed since review. Refresh and confirm again.',409);
  purgeActive=true;
  try{
    // Validate the entire reviewed list immediately before handing it to the OS.
    const current=buildPurgePlan(ids,projects,jobs);if(current.fingerprint!==fingerprint)throw error('Files changed since review.',409);
    const pending=plan.files.filter(f=>!f.missing);
    const result=pending.length?await recycler(pending.map(f=>({path:f.path,size:f.size,fileOnly:true,ownedRoot:f.root}))):[];
    const byPath=new Map(result.map(r=>[norm(r.path),r]));
    const db=load(),removed=[],failed=[];
    for(const {entry,files} of plan.inventory){
      const bad=files.filter(f=>{
        if(f.missing)return fs.existsSync(f.path);
        return !byPath.get(norm(f.path))?.ok||fs.existsSync(f.path);
      });
      if(bad.length){failed.push({title:entry.title,key:entry.key,errors:bad.map(f=>({name:path.basename(f.path),error:byPath.get(norm(f.path))?.error||'File could not be moved to system Trash; entry kept.'}))});continue;}
      const {batch,item,asset}=trashTarget(db,entry,true);
      if(asset){item.references=item.references.filter(a=>a.id!==asset.id);item.results=item.results.filter(a=>a.id!==asset.id);touch(batch,item);}
      else if(item){batch.items=batch.items.filter(i=>i.id!==item.id);touch(batch);}
      else db.batches=db.batches.filter(b=>b.id!==batch.id);
      removed.push(entry.key);
    }
    // Save a partial success only after confirmed OS results. Failed entries
    // stay in Production Trash; a retry sees already recycled files as missing.
    save(db);
    for(const {entry} of plan.inventory)if(entry.kind==='asset'&&removed.includes(entry.key)){
      const {batch,item}=lookup(db,entry.batchId,entry.itemId);if(fs.existsSync(item.folder))try{writeBrief(batch,item);}catch{}
    }
    return {removed,failed,recycled:pending.filter(f=>byPath.get(norm(f.path))?.ok&&!fs.existsSync(f.path)).length,remaining:trashList(db).length};
  }finally{purgeActive=false;}
}
