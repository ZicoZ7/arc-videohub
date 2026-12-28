import test from 'node:test';
import assert from 'node:assert/strict';
import {captionProfile,cinematicDialogueCues,sourceTranscriptForCuts,captionCues} from '../ui/review/captions.js';
import {captionAss} from './export-captions.js';
const w=[[0,.24,'I'],[.24,.55,'want'],[.55,.78,'to'],[.78,1.18,'cancel'],[1.18,1.41,'my'],[1.41,1.88,'membership.']];
test('cinematic dialogue only when explicitly selected',()=>{assert.equal(captionProfile({style:'3d-film'}),'standard');assert.equal(captionProfile({style:'3d-film',meta:{transcript:{captionProfile:'cinematic-dialogue'}}}),'cinematic-dialogue');assert.equal(captionProfile({style:'explainer-pro'}),'editorial-top')});
test('cinematic dialogue groups stable phrases and uses compact export',()=>{const c=sourceTranscriptForCuts(null,w,[],'cinematic-dialogue').cues;assert.equal(c.length,1);assert.equal(c[0][2],'I want to cancel my membership.');assert.equal(c[0][3],'cinematic-dialogue');assert.match(captionAss(c,720,1280),/Style: Cinema,Arial,28/);assert.doesNotMatch(captionAss(c,720,1280),/Arial Black|Editorial/);assert.match(captionAss(captionCues(w),720,1280),/Arial Black,42/)});
