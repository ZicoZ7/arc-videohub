import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeOutputTitle, renderTitleStem, titleOutputName } from './render-output-name.js';
test('safe publishing filenames retain the title, remove filesystem punctuation, and avoid collisions',()=>{
 assert.equal(titleOutputName('Why It Works?'),'Why It Works.mp4');
 assert.equal(titleOutputName('Why It Works?', {exists:n=>n==='Why It Works.mp4'}),'Why It Works (2).mp4');
 assert.equal(titleOutputName('Why It Works?', {preview:true}),'Why It Works - preview.mp4');
 assert.equal(renderTitleStem('CON'),'Video - CON');assert.equal(renderTitleStem('c_004'),'Video - c_004');
 assert.doesNotMatch(renderTitleStem('../a:x\\b|c?'), /[\\/:*?"<>|]/);assert.ok(!renderTitleStem('../a').startsWith('.'));
 assert.ok(Buffer.byteLength(renderTitleStem('😀'.repeat(100)))<=180);
 for(const v of ['',{},'a'.repeat(101),'a\nb'])assert.throws(()=>normalizeOutputTitle(v),{code:400});
});
