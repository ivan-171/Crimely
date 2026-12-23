import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,discoveryList,collectDiscovery,contextualResidentLine,residentRoster,ERRANDS,hearErrand,chooseErrand,completeErrand,generateStoryCase,completeStory,generateCase} from './engine.js';
let s=defaultSave();s.activeCase={caseData:generateCase(23,'quick'),revealed:[],interviewed:[],marks:{},solved:false};const active=JSON.stringify(s.activeCase);
assert.equal(discoveryList(s).length,10);assert.equal(discoveryList(s).filter(d=>d.available).length,6);
const r=()=>residentRoster(s).find(x=>x.name==='Mabel Kettle'&&x.fixed);const before=contextualResidentLine(s,r(),'2026-12-23');
assert(!collectDiscovery(s,'map','archive'));assert(!collectDiscovery(s,'tea','post'));assert(!collectDiscovery(s,'bad','cafe'));
for(const d of discoveryList(s).filter(d=>d.available)){assert(collectDiscovery(s,d.id,d.place));assert(!collectDiscovery(s,d.id,d.place));}
assert.equal(s.discoveries.length,6);assert.equal(s.coins,100);assert.equal(s.reputation,0);assert.equal(JSON.stringify(s.activeCase),active);
const seed=ERRANDS.find(e=>e.id==='seeds');for(const c of seed.clues)hearErrand(s,seed.id,c.name);for(const id of seed.solution)chooseErrand(s,seed.id,id);assert.equal(completeErrand(s,seed.id),'success');
assert.match(contextualResidentLine(s,r(),'2026-12-23'),/semillas/);assert.notEqual(contextualResidentLine(s,r(),'2026-12-23'),before);assert(collectDiscovery(s,'blossom','garden'));
for(const id of ['railmap','railticket'])assert(completeStory(s,{caseData:generateStoryCase(id),solved:true,finishedAt:1234,reward:100}));
assert(collectDiscovery(s,'map','archive'));assert(collectDiscovery(s,'program','post'));assert(collectDiscovery(s,'stationbell','station'));assert.equal(s.discoveries.length,10);
const loaded=normalizeSave(JSON.parse(JSON.stringify(s)));assert.deepEqual(loaded.discoveries,s.discoveries);assert.equal(JSON.stringify(s.activeCase),active);assert.equal(s.coins,115);
const forged=normalizeSave({discoveries:['tea','tea','map','program','blossom','bad']});assert.deepEqual(forged.discoveries,['tea']);assert.deepEqual(normalizeSave({version:'2.4.0'}).discoveries,[]);
console.log('PASS: six open keepsakes, four gated, context from confirmed progress, correct place, no duplicate, valid migration, no case or currency effects.');
