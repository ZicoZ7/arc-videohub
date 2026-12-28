import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {retentionPlan,archiveCandidate,restoreCandidate,sourceArchived} from './retention.js';
function fixture(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'videohub-retention-test-'));
 t.after(()=>{if(path.dirname(dir)===path.resolve(os.tmpdir())&&path.basename(dir).startsWith('videohub-retention-test-'))fs.rmSync(dir,{recursive:true,force:true});});
 const workspace=path.join(dir,'workspace'),archiveRoot=path.join(dir,'archive');fs.mkdirSync(workspace);fs.mkdirSync(path.join(workspace,'films'));fs.mkdirSync(path.join(workspace,'desktop-packaging'));
 const old=new Date(Date.now()-20*864e5);
 const write=(file,text='test',when=old)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text);fs.utimesSync(file,when,when);};
 const film=(name,status='approved')=>{const p=path.join(workspace,'films',name);write(path.join(p,'film.mjs'),'original source');write(path.join(p,'voice','words.json'),'words');write(path.join(p,'audio','mix.wav'),'audio');write(path.join(p,'.videohub','project.json'),'{}',new Date());const final=path.join(p,'final.mp4');write(final,'final');return {id:name,title:name,path:p,status,statusAuto:false,notesOpen:0,latest:'final.mp4',outputs:[{rel:'final.mp4',role:'final',path:final,mtime:+old,audio:true}]};};
 return {dir,workspace,archiveRoot,old,write,film};
}
test('review uses 7/14 days, ignores metadata-only edits, protects shared and active projects',async t=>{
 const f=fixture(t),done=f.film('finished'),fresh=f.film('new'),unapproved=f.film('working','in-progress'),lib=f.film('shared-library'),ref=f.film('reused');
 f.write(path.join(fresh.path,'film.mjs'),'new',new Date());
 f.write(path.join(unapproved.path,'ref.mjs'),"import '../reused/film.mjs';");
 f.write(path.join(f.workspace,'desktop-packaging','build-old','bundle.exe'),'build');
 f.write(path.join(f.workspace,'desktop-packaging','build-new','bundle.exe'),'new',new Date());
 f.write(path.join(f.workspace,'desktop-packaging','inputs','reference.txt'),'input');
 const p=await retentionPlan({...f,projects:[done,fresh,unapproved,lib,ref]});
 assert.deepEqual(new Set(p.results.map(r=>r.title)),new Set(['finished','build-old']));
 assert(p.protectedFilms.some(r=>r.title==='shared-library'));
 assert(p.protectedFilms.some(r=>r.title==='reused'));
 assert.equal(fs.readFileSync(path.join(done.path,'film.mjs'),'utf8'),'original source');
});
test('verified archive keeps final and metadata, restores exact sources; stale candidates refused',async t=>{
 const f=fixture(t),done=f.film('finished');
 let p=await retentionPlan({...f,projects:[done]});const r=p.results[0];
 f.write(path.join(done.path,'film.mjs'),'modified',new Date());
 await assert.rejects(archiveCandidate(r,f),/changed/);
 f.write(path.join(done.path,'film.mjs'),'original source');
 p=await retentionPlan({...f,projects:[done]});
 await archiveCandidate(p.results[0],f);
 assert(sourceArchived(done.path));
 assert(fs.existsSync(path.join(done.path,'final.mp4')));
 assert(fs.existsSync(path.join(done.path,'.videohub','project.json')));
 assert(!fs.existsSync(path.join(done.path,'film.mjs')));
 await restoreCandidate(done,f);
 assert.equal(fs.readFileSync(path.join(done.path,'film.mjs'),'utf8'),'original source');
 assert.equal(fs.readFileSync(path.join(done.path,'voice','words.json'),'utf8'),'words');
 assert(!sourceArchived(done.path));
});
test('junctions and dependent targets are never archived',async t=>{
 const f=fixture(t),a=f.film('target'),b=f.film('consumer','in-progress');
 fs.symlinkSync(a.path,path.join(b.path,'node_modules'),'junction');
 const p=await retentionPlan({...f,projects:[a,b]});
 assert(!p.results.some(r=>r.title==='target'));
 assert(p.protectedFilms.some(r=>r.title==='target'));
});
