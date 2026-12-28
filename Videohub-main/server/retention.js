/** Conservative, opt-in retention review. No file moves during a scan.
 * Archive a verified, complete copy on another drive before removing originals.
 * A film keeps its rendered videos and VideoHub metadata at the existing path.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { DONE } from './finish.js';

export const BUILD_DAYS = 7, FILM_DAYS = 14;
const DAY = 864e5, MARKER = '.videohub/source-archive.json';
const BUILD = /^(?:build|member-build|release-build|integrated|model-test|parity|demo-test|house-docs-test|setup-button|updates-live|pro-procedural-test|lemo-doc-audit|lemo-doc-final)-[a-z0-9-]+$/i;
const SHARED = /(?:^|[-_ ])(?:library|studio|shared|assets|engine|templates?|backup)(?:$|[-_ ])/i;
const SOURCE = /\.(?:m?js|cjs|tsx?|jsx|py|html?|css|json|md|ps1|ya?ml|txt)$/i;
const SKIP_AGE = /^(?:node_modules|render|qa|snaps|tmp|temp|profiles|\.cache|\.git|\.videohub)$/i;
const key = p => process.platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p);
const inside = (child, parent) => { const a=key(child),b=key(parent);return a===b||a.startsWith(b+path.sep); };
const pause = () => new Promise(r=>setImmediate(r));
const hash = s => crypto.createHash('sha256').update(s).digest('hex');
const failure = (message,code=409) => Object.assign(new Error(message),{code});
const exists = p => {try{return fs.existsSync(p);}catch{return false;}};
const real = p => {try{return fs.realpathSync(p);}catch{return null;}};
const normalDir = p => {try{return fs.lstatSync(p).isDirectory() && key(real(p))===key(p);}catch{return false;}};
const readJSON = p => {try{return JSON.parse(fs.readFileSync(p,'utf8'));}catch{return null;}};
export const defaultArchiveRoot = () => path.join(os.homedir(),'VideoHub-Archive');
export const archiveMarker = p => readJSON(path.join(p,MARKER));
export const sourceArchived = p => exists(path.join(p,MARKER));
let active = false;
export const retentionBusy = () => active;
export function holdRetention() { if(active) throw failure('An archive operation is running.'); active=true; }
export function releaseRetention() { active=false; }

// Every directory and entry is checked without following links. A link anywhere in
// the candidate refuses the whole tree: no unknown shared targets are copied/deleted.
async function inventory(root,{keep=new Set(),ageIgnore=false,limit=300000}={}) {
 if(!normalDir(root)) throw failure('Folder is missing or is a junction/link.');
 const files=[],dirs=[],stack=[root];let newest=0,size=0,freed=0,visited=0,links=0;
 while(stack.length){
  const d=stack.pop(); if(key(d)!==key(root)) dirs.push(d);
  for(const e of fs.readdirSync(d,{withFileTypes:true})){
   if(++visited>limit)throw failure('Folder contains too many entries for a safe archive.');
   if(visited%400===0)await pause();
   const full=path.join(d,e.name),rel=path.relative(root,full).split(path.sep).join('/');
   const st=fs.lstatSync(full);
   if(st.isSymbolicLink()){links++;continue;}
   // Exclude metadata in films and every retained final/web video from movement.
   // Stat the retained files for last activity but never add them to the archive list.
   if(keep.has(key(full)) || (keep.has(key(path.join(root,'.videohub'))) && inside(full,path.join(root,'.videohub')))) {
    if(st.isFile()&&!rel.startsWith('.videohub/'))newest=Math.max(newest,st.mtimeMs);
    continue;
   }
   if(st.isDirectory()){stack.push(full);continue;}
   if(!st.isFile()) throw failure('Unsupported special file in folder.');
   size+=st.size;if(st.nlink<=1)freed+=st.size;
   if(!ageIgnore||!rel.split('/').slice(0,-1).some(q=>SKIP_AGE.test(q)))newest=Math.max(newest,st.mtimeMs);
   files.push({rel,size:st.size,mtime:st.mtimeMs,nlink:st.nlink});
  }
 }
 if(links)throw failure('Contains junctions or symbolic links; shared targets are protected.');
 files.sort((a,b)=>a.rel.localeCompare(b.rel));
 return {files,dirs,size,freed,newest,signature:hash(JSON.stringify(files.map(f=>[f.rel,f.size,f.mtime,f.nlink])))};
}
// Detect libraries reused via a project-local junction, including node_modules.
// Also inspect source text for explicit references to another candidate folder.
// A read failure is not treated as proof a project is independent.
async function dependencies(projects, candidates, workspace) {
 const blocked=new Map();
 const filmRoot=path.join(workspace,'films');let folders=[];
 try{folders=fs.readdirSync(filmRoot,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>path.join(filmRoot,e.name));}catch{}
 const roots=[...new Set([...projects.map(p=>p.path),...folders,path.join(workspace,'asset-library'),path.join(workspace,'tools'),path.join(path.dirname(workspace),'templates')].filter(Boolean))];
 const targets=candidates.map(p=>({path:key(p.path),name:path.basename(p.path).toLowerCase(),id:p.id}));
 let visited=0;
 for(const base of roots){
  if(!normalDir(base))continue;
  const stack=[base];let count=0;
  while(stack.length){
   const d=stack.pop(); let es;try{es=fs.readdirSync(d,{withFileTypes:true});}catch{continue;}
   for(const e of es){
    if(++visited%400===0)await pause(); if(++count>45000)break;
    const full=path.join(d,e.name);
    if(e.isSymbolicLink()){
     const to=real(full);if(to)for(const t of targets)if(!inside(base,t.path)&&inside(to,t.path))blocked.set(t.id,'Linked dependency used by another project.');
     continue;
    }
    if(e.isDirectory()){if(!/^(?:node_modules|\.git|render|qa|snaps|tmp|profiles|\.cache)$/i.test(e.name))stack.push(full);continue;}
    if(!SOURCE.test(e.name))continue;
    let st;try{st=fs.statSync(full);}catch{continue;}
    if(st.size>4*1024*1024)continue;
    let s;try{s=fs.readFileSync(full,'utf8').toLowerCase().replace(/\\+/g,'/');}catch{continue;}
    for(const t of targets){
     if(inside(base,t.path)||blocked.has(t.id))continue;
     if(s.includes(t.path.replace(/\\/g,'/')+'/') || s.includes('../'+t.name+'/') || s.includes('/films/'+t.name+'/'))blocked.set(t.id,'Source referenced by another project.');
    }
   }
   if(count>45000)break;
  }
 }
 return blocked;
}
function finalKeep(p){
 const latest=(p.outputs||[]).find(o=>o.rel===p.latest&&o.role==='final'&&o.audio!==false);
 if(!latest||!inside(latest.path,p.path)||!exists(latest.path))return null;
 try{if(!fs.lstatSync(latest.path).isFile()||key(real(latest.path))!==key(latest.path))return null;}catch{return null;}
 return new Set([key(path.join(p.path,'.videohub')),...(p.outputs||[]).filter(o=>['final','web'].includes(o.role)&&inside(o.path,p.path)).map(o=>key(o.path))]);
}
export async function retentionPlan({projects,workspace,archiveRoot=defaultArchiveRoot(),now=Date.now(),busyWhy=()=>null,roots=[]}) {
 const results=[],protectedFilms=[],archived=[];
 const filmRoot=path.join(workspace,'films'),buildRoot=path.join(workspace,'desktop-packaging');
 const candidates=[];
 for(const p of projects){
  if(sourceArchived(p.path)){const marker=archiveMarker(p.path);if(marker)archived.push({id:p.id,title:p.title||p.name,archive:marker.archive,state:marker.state});continue;}
  if(p.group||p.studio||p.rootType==='media'||!inside(p.path,filmRoot)||key(path.dirname(p.path))!==key(filmRoot)||!DONE.has(p.status)||p.statusAuto||p.notesOpen||busyWhy(p))continue;
  if(SHARED.test(path.basename(p.path))||roots.some(r=>inside(r,p.path)&&key(r)!==key(filmRoot))){protectedFilms.push({title:p.title||p.name,reason:'Shared library or watched folder.'});continue;}
  const keep=finalKeep(p);if(!keep)continue;
  // The render date is a lower bound. Ignore bulk-updated .videohub metadata;
  // actual source/audio/final changes still reset the retention clock.
  const last=(p.outputs||[]).find(o=>o.rel===p.latest)?.mtime||0;
  if(now-last<FILM_DAYS*DAY)continue;
  candidates.push({...p,keep});
 }
 const blocked=candidates.length?await dependencies(projects,candidates,workspace):new Map();
 const add=(kind,p,inv,days)=>{
  if(!inv.size||now-inv.newest<days*DAY)return;
  const age=Math.floor((now-inv.newest)/DAY),id=hash(kind+key(p.path)+inv.signature).slice(0,24);
  results.push({id,kind,title:p.title||p.name,path:p.path,projectId:p.id||null,days:age,size:inv.size,freed:inv.freed,signature:inv.signature,keep:p.keep||new Set()});
 };
 for(const p of candidates){
  if(blocked.has(p.id)){protectedFilms.push({title:p.title||p.name,reason:blocked.get(p.id)});continue;}
  try{add('film',p,await inventory(p.path,{keep:p.keep,ageIgnore:true}),FILM_DAYS);}
  catch(e){protectedFilms.push({title:p.title||p.name,reason:e.message});}
 }
 if(normalDir(buildRoot))for(const e of fs.readdirSync(buildRoot,{withFileTypes:true})){
  if(!e.isDirectory()||!BUILD.test(e.name))continue;
  const p=path.join(buildRoot,e.name);
  try{const inv=await inventory(p);add('build',{path:p,title:e.name},inv,BUILD_DAYS);}catch{}
 }
 // Archive only to another volume when the goal is storage recovery.
 const drive=p=>path.parse(path.resolve(p)).root.toLowerCase();
 let crossVolume=drive(workspace)!==drive(archiveRoot),target=archiveRoot;
 try{while(!exists(target)&&path.dirname(target)!==target)target=path.dirname(target);crossVolume=fs.statSync(workspace).dev!==fs.statSync(target).dev;}catch{}
 let free=null;try{const stat=fs.statfsSync(target);free=stat.bavail*stat.bsize;}catch{}
 return {archiveRoot,crossVolume,availableBytes:free,results:results.sort((a,b)=>b.freed-a.freed),protectedFilms,archived};
}
export function publicPlan(p) {return {...p,results:p.results.map(({keep,signature,...r})=>r)};}
const fileHash=async p=>{const h=crypto.createHash('sha256');for await(const chunk of fs.createReadStream(p))h.update(chunk);return h.digest('hex');};
function checkedFile(root,rel){
 const f=path.join(root,...rel.split('/'));
 if(!inside(f,root)||key(f)===key(root))throw failure('Invalid archive path.');
 const st=fs.lstatSync(f);
 if(!st.isFile()||key(real(f))!==key(f))throw failure('File changed or is a link: '+rel);
 return {f,st};
}
function ensureRoot(root){if(!exists(root))fs.mkdirSync(root,{recursive:true});if(!normalDir(root))throw failure('Archive destination is a link or unavailable.');}
export async function archiveCandidate(item,{archiveRoot,workspace,assertIdle=()=>{}}){
 assertIdle();
 if(!normalDir(item.path)||!inside(item.path,workspace))throw failure('Archive source is outside the workspace or is a link.');
 if(item.kind==='film' && key(path.dirname(item.path))!==key(path.join(workspace,'films')))throw failure('Invalid film source.');
 if(item.kind==='build' && (key(path.dirname(item.path))!==key(path.join(workspace,'desktop-packaging'))||!BUILD.test(path.basename(item.path))))throw failure('Invalid build source.');
 if(inside(archiveRoot,workspace)||inside(workspace,archiveRoot))throw failure('Choose an independent archive destination.');
 ensureRoot(archiveRoot);
 const inv=await inventory(item.path,{keep:item.keep,ageIgnore:item.kind==='film'});
 if(inv.signature!==item.signature)throw failure('Files changed since review; refresh the list.');
 const stat=fs.statfsSync(archiveRoot);
 if(stat.bavail*stat.bsize<inv.size+64*1024*1024)throw failure('Not enough room on the archive drive.');
 const archive=path.join(archiveRoot,item.kind+'s',path.basename(item.path)+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+item.id.slice(0,6));
 if(inside(archive,item.path)||!inside(archive,archiveRoot))throw failure('Invalid archive destination.');
 fs.mkdirSync(path.dirname(archive),{recursive:true});fs.mkdirSync(archive);
 const destRoot=path.join(archive,'source');fs.mkdirSync(destRoot);
 const manifest={version:1,source:item.path,archive,kind:item.kind,files:[],state:'copying',created:new Date().toISOString()};
 const manifestFile=path.join(archive,'manifest.json');
 const save=()=>fs.writeFileSync(manifestFile,JSON.stringify(manifest));
 save();
 try{
  for(const entry of inv.files){
   assertIdle();
   const {f,st}=checkedFile(item.path,entry.rel);
   if(st.size!==entry.size||st.mtimeMs!==entry.mtime)throw failure('Source changed: '+entry.rel);
   const out=path.join(destRoot,...entry.rel.split('/'));fs.mkdirSync(path.dirname(out),{recursive:true});
   await fsp.copyFile(f,out,fs.constants.COPYFILE_EXCL);
   const digest=await fileHash(f);
   if(digest!==await fileHash(out))throw failure('Archive verification failed: '+entry.rel);
   await fsp.utimes(out,st.atime,st.mtime);
   manifest.files.push({...entry,sha256:digest});
  }
  assertIdle();
  const after=await inventory(item.path,{keep:item.keep,ageIgnore:item.kind==='film'});
  if(after.signature!==inv.signature)throw failure('Source changed during archive; nothing removed.');
  manifest.state='verified';save();
  // All originals still exist until every copy has been verified.
  // Leave an explicit recovery pointer before the first source is removed.
  if(item.kind==='film'){
   const m=path.join(item.path,MARKER);fs.mkdirSync(path.dirname(m),{recursive:true});
   fs.writeFileSync(m,JSON.stringify({archive,state:'verified',created:manifest.created}),{flag:'wx'});
  }
  for(const entry of manifest.files){
   assertIdle();
   const {f,st}=checkedFile(item.path,entry.rel);
   if(st.size!==entry.size||st.mtimeMs!==entry.mtime||await fileHash(f)!==entry.sha256)throw failure('Source changed after copy; verified archive retained.');
   await fsp.unlink(f);
  }
  // Remove only empty directories from the verified inventory, never recursive.
  for(const d of inv.dirs.sort((a,b)=>b.length-a.length)){
   if(normalDir(d)&&inside(d,item.path)&&key(d)!==key(item.path))try{await fsp.rmdir(d);}catch{}
  }
  if(item.kind==='build'&&normalDir(item.path))try{await fsp.rmdir(item.path);}catch{}
  manifest.state='archived';save();
  if(item.kind==='film')fs.writeFileSync(path.join(item.path,MARKER),JSON.stringify({archive,state:'archived',created:manifest.created}));
  return archive;
 }catch(e){manifest.error=e.message;save();throw failure(e.message+' Archive copy (if any) is preserved at '+archive);}
}
export async function restoreCandidate(p,{workspace,assertIdle=()=>{}}){
 assertIdle();
 if(!normalDir(p.path)||key(path.dirname(p.path))!==key(path.join(workspace,'films')))throw failure('Invalid restore film.');
 const marker=archiveMarker(p.path);
 if(!marker||!path.isAbsolute(marker.archive))throw failure('No archive found.');
 const manifest=readJSON(path.join(marker.archive,'manifest.json'));
 if(!manifest||key(manifest.source)!==key(p.path)||!['verified','archived'].includes(manifest.state)||!Array.isArray(manifest.files)||!normalDir(path.join(marker.archive,'source')))throw failure('Archive manifest missing or does not match this film.');
 const source=path.join(marker.archive,'source'),todo=[];
 for(const entry of manifest.files){
  const {f}=checkedFile(source,entry.rel);
  const out=path.join(p.path,...entry.rel.split('/'));
  if(!inside(out,p.path))throw failure('Invalid restore path.');
  if(exists(out)){const {f:current}=checkedFile(p.path,entry.rel);if(await fileHash(current)!==entry.sha256)throw failure('Newer file exists: '+entry.rel);}
  else {if(await fileHash(f)!==entry.sha256)throw failure('Archive damaged: '+entry.rel);todo.push({entry,f,out});}
 }
 const free=fs.statfsSync(p.path),need=todo.reduce((n,x)=>n+x.entry.size,0);
 if(free.bavail*free.bsize<need+64*1024*1024)throw failure('Not enough free space to restore.');
 for(const {entry,f,out} of todo){
  assertIdle();fs.mkdirSync(path.dirname(out),{recursive:true});
  if(key(real(path.dirname(out)))!==key(path.dirname(out)))throw failure('Restore destination contains a link.');
  await fsp.copyFile(f,out,fs.constants.COPYFILE_EXCL);
  if(await fileHash(out)!==entry.sha256)throw failure('Restore verification failed: '+entry.rel);
  await fsp.utimes(out,new Date(),new Date(entry.mtime));
 }
 await fsp.unlink(path.join(p.path,MARKER));return {ok:true,archive:marker.archive};
}
