import test from 'node:test';
import assert from 'node:assert/strict';
import {presenterCueState,presenterSpeech,createPresenterOverlay} from './presenter-overlay.mjs';
const cue={start:6,end:12,anchor:'right',gestures:[{at:6,name:'explain'},{at:8,name:'point-left'}],blinks:[9]};
test('no presenter before or after explicit cue',()=>{assert.equal(presenterCueState([cue],5.99),null);assert.equal(presenterCueState([cue],12),null);assert.equal(presenterCueState([cue],6).p,0);});
test('timed slide and deterministic gesture state',()=>{let a=presenterCueState([cue],6.14);assert.ok(a.p>0&&a.p<1);assert.equal(presenterCueState([cue],7).p,1);let b=presenterCueState([cue],8.12);assert.equal(b.gesture,'point-left');assert.equal(b.previousGesture,'explain');assert.deepEqual(b,presenterCueState([cue],8.12));assert.ok(presenterCueState([cue],11.88).p<1);});
test('protected mechanism region reroutes or hides presenter',()=>{let a=presenterCueState([cue],7,{protectedRects:[{x:380,y:950,w:350,h:360}]});assert.notEqual(a.rect.anchor,'right');assert.equal(presenterCueState([cue],7,{protectedRects:[{x:0,y:0,w:720,h:1280}]}),null);assert.equal(presenterCueState([cue],7,{bottomInset:160}).rect.y+presenterCueState([cue],7,{bottomInset:160}).rect.h,1120);});
test('mouth only on supplied speech, blinks independent',()=>{const words=[[6.2,6.6,'example'],[8.7,9.3,'more']];assert.ok(presenterSpeech(words,6.4,cue).mouth>.5);assert.equal(presenterSpeech(words,7,cue).mouth,0);assert.equal(presenterSpeech([],9,cue).blink,1);assert.equal(presenterSpeech([],9,cue).mouth,0);});
test('overlapping cue intervals rejected',()=>{assert.throws(()=>createPresenterOverlay({renderer:{draw(){}},cues:[cue,{start:7,end:9}]}));});

test('story delivery changes at explicit cue and accent pulses',()=>{const c={...cue,delivery:[{at:6,expression:'default'},{at:8,expression:'wideEyed',headPitch:-.1}],accents:[{at:8.5,strength:.8,side:'left'}]};assert.equal(presenterCueState([c],7).expression,'default');assert.equal(presenterCueState([c],8.6).expression,'wideEyed');assert.ok(presenterCueState([c],8.5).accents[0].strength>.7);assert.equal(presenterCueState([c],9).accents.length,0);});
