import test from 'node:test';
import assert from 'node:assert/strict';
import {showcasePlan,showcaseTopic} from '../../templates/styles/arc-lockin-assets/showcase-plan.mjs';
const ids=(topic,d,opts)=>showcasePlan(topic,d,opts).map(s=>s.id);
test('health stories always use Home, not isolated health charts',()=>{
 for(const subject of ['sleep','energy','food','stress','health','nutrition','recovery','hydration','how dinner fits your meal'])assert.deepEqual(ids(subject,4),['home-page']);
});
test('focus and outdoor use correct app pages',()=>{
 assert.deepEqual(ids('focus time',4),['lockin-time']);
 assert.deepEqual(ids('run',7),['gps-run','gps-share-run']);
 assert.deepEqual(ids('bike',7),['gps-bike','gps-share-bike']);
 assert.deepEqual(ids('cycling workout',3),['gps-bike']);
});
test('workout sequences use full pages and fit the spoken beat',()=>{
 assert.deepEqual(ids('gym',3.8),['arena-scroll']);
 assert.deepEqual(ids('push day',6),['arena-scroll','workout-checklist']);
 assert.deepEqual(ids('gym',12),['arena-scroll','workout-checklist','chart:body-heatmap-combined','chart:skills']);
 assert.deepEqual(ids('progress',6),['chart:body-heatmap-combined','chart:skills']);
});
test('avoid injecting unrelated UI or too-short page flashes; exact topic takes precedence',()=>{
 assert.equal(showcaseTopic('an unrelated comedy about a cat'),null);
 assert.deepEqual(ids('cat',6),[]);
 assert.deepEqual(ids('sleep',1),[]);
 assert.equal(showcaseTopic('health'),'health');
 const p=showcasePlan('workout',12);assert.equal(p[0].start,0);assert.equal(p.at(-1).end,12);
 for(let i=1;i<p.length;i++)assert.equal(p[i-1].end,p[i].start);
});
