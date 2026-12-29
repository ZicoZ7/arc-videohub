import test from 'node:test';
import assert from 'node:assert/strict';
import {oyasuWaveForTimeline,loadOyasuOriginalAudio} from '../ui/oyasu-preview-audio.js';

// Construct a small synthetic digital PCM regression fixture (not music).
function fixture(){
 const rate=8000,n=rate*4,b=new Uint8Array(n+56),d=new DataView(b.buffer);
 for(const [at,w] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'JUNK'],[48,'data']])for(let i=0;i<w.length;i++)b[at+i]=w.charCodeAt(i);
 for(const [at,v] of [[4,b.length-8],[16,16],[24,rate],[28,rate*4],[40,4],[52,n]])d.setUint32(at,v,true);
 for(const [at,v] of [[20,1],[22,2],[32,4],[34,16]])d.setUint16(at,v,true);
 for(let i=56;i<b.length;i++)b[i]=(i%71)*3;
 return b;
}

test('Oyasu preserves every supplied stereo PCM sample and only zero-pads the tail',()=>{
 const original=fixture(),padded=oyasuWaveForTimeline(original,1.125),v=new DataView(padded.buffer);
 assert.equal(v.getUint32(4,true),padded.length-8);assert.equal(v.getUint32(52,true),8000*4*1.125);
 assert.deepEqual(padded.subarray(56,original.length),original.subarray(56));assert.ok(padded.subarray(original.length).every(n=>n===0));
 assert.deepEqual(padded.subarray(36,52),original.subarray(36,52));assert.strictEqual(oyasuWaveForTimeline(original,1),original);
});

test('Oyasu cannot silently substitute missing, malformed or mismatched soundtrack',async()=>{
 await assert.rejects(loadOyasuOriginalAudio('ref2',1,async()=>({ok:false,status:404})),/No substitute audio/);
 await assert.rejects(loadOyasuOriginalAudio('other',1,async()=>{throw Error('unexpected')}),/Unknown Oyasu/);
 assert.throws(()=>oyasuWaveForTimeline(new Uint8Array(64),1),/complete WAV/);assert.throws(()=>oyasuWaveForTimeline(fixture(),2),/length does not match/);
 const source=fixture();let url,opts;const out=await loadOyasuOriginalAudio('ref3',1.1,async(u,o)=>{url=u;opts=o;return {ok:true,arrayBuffer:async()=>source.buffer}});
 assert.equal(url,'/api/studio/oyasu-club/audio/ref3');assert.equal(opts.cache,'no-store');assert.deepEqual(out.subarray(56,source.length),source.subarray(56));
});
