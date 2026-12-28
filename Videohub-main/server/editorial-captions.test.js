import test from 'node:test';
import assert from 'node:assert/strict';
import {captionProfile,EDITORIAL_TOP,editorialCaptionCues,captionCueAt,captionCues,sourceTranscriptForCuts,editorialTokenLayout,editorialEmphasis} from '../ui/review/captions.js';
import {emptyEdit,removeInterval,remapTimedEntries} from '../ui/review/trim-model.js';
import {captionAss,exportCaptionCues} from './export-captions.js';
import fs from 'node:fs';
import path from 'node:path';
const words=[[0,.28,'What'],[.28,.60,'actually'],[.60,.97,'happens'],[.97,1.12,'when'],[1.12,1.22,'you'],[1.22,1.44,'soak'],[1.44,1.57,'your'],[1.57,1.82,'feet?']];
test('profile uses explicit style, exact title or slug and excludes Gym Explainer Pro',()=>{
  assert.equal(captionProfile({meta:{style:'explainer-pro'}}),EDITORIAL_TOP);
  assert.equal(captionProfile({title:'Feet | Explainer Pro'}),EDITORIAL_TOP);
  assert.equal(captionProfile({name:'sleep-routine-explainer-pro-arc'}),EDITORIAL_TOP);
  assert.equal(captionProfile({title:'Pull Day | Gym Explainer Pro',name:'pull-day-gym-explainer-pro-arc'}),'standard');
  assert.equal(captionProfile({meta:{style:'gym-explainer-pro'}}),'standard');
  assert.equal(captionProfile({meta:{style:'ps2'},title:'Feet | Explainer Pro'}),'standard');
  assert.equal(captionProfile({meta:{style:'explainer-pro',transcript:{captionProfile:'standard'}}}),'standard');
});
test('active word follows exact timestamp and short phrase is stable',()=>{
  const c=editorialCaptionCues(words);
  assert.deepEqual(captionCueAt(c,.1)?.slice(2),['What actually happens',0,['What','actually','happens']]);
  assert.deepEqual(captionCueAt(c,.5)?.slice(2),['What actually happens',1,['What','actually','happens']]);
  assert.equal(captionCueAt(c,.7)[3],2);assert.equal(captionCueAt(c,4),null);
  assert.equal(captionCues(words).every(x=>x.length===3),true);
});
test('cut deletes exact words, preserves highlight metadata and remapped time',()=>{
 const edit=removeInterval(emptyEdit(100,4),30,66);
 const words=[[0,.25,'First'],[.32,.53,'REMOVE'],[.67,.90,'Second']];
 const t=sourceTranscriptForCuts(edit,words,[],EDITORIAL_TOP);
 assert.equal(t.cues.some(c=>/REMOVE/.test(c[2])),false);
 assert.equal(t.cues.every(c=>c.length===5),true);
 assert.equal(t.phrases.every(c=>c.length===3),true);
 const remap=remapTimedEntries(edit,t.cues);
 assert.equal(captionCueAt(remap,.36)?.[4][0],'Second');
});
test('reference caption typography and export vectors: gray connectors, white key words, two handles',()=>{
 const layout=editorialTokenLayout(['with','warm','water.']);
 assert.deepEqual(layout.rows.map(x=>x.bold),[false,true,true]);
 assert.equal(editorialEmphasis('warm'),true);assert.equal(editorialEmphasis('with'),false);
 const a=captionAss([[0,2,'with warm water.',1,['with','warm','water.']]],720,1280);
 assert.match(a,/Style: Editorial,Arial,34,[^\r\n]+,8,29,29,211,1/);
 assert.match(a,/Style: Key,Arial,34,&H00F7F5F3/);
 assert.match(a,/Dialogue: 0,[^\r\n]+&HEBCE87&[^\r\n]+&HC7&/);
 assert.match(a,/Dialogue: 1,[^\r\n]+&HE8AE6C&/);
 assert.match(a,/Dialogue: 2,[^\r\n]+&HFFF3EA&/);
 assert.match(a,/Dialogue: 3,[^\r\n]+&HE8AE6C&/);
 assert.match(a,/Dialogue: 4,[^\r\n]+Editorial,[^\r\n]+with/);
 assert.match(a,/Dialogue: 4,[^\r\n]+Key,[^\r\n]+warm/);
 assert.match(captionAss(captionCues(words),720,1280),/Style: Review,Arial Black,42/);
 assert.doesNotMatch(captionAss(captionCues(words),720,1280),/Style: Key/);
});
test('phrase-only captions still use top lane without invented spoken times',()=>{
 const a=editorialCaptionCues([],[[1,2,'a phrase']]);
 assert.deepEqual(a,[[1,2,'a phrase',-1,['a phrase']]]);
 assert.match(captionAss(a,720,1280),/Style: Editorial/);
});

