import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,villageState,TOWN_RESIDENTS,VILLAGE_PLACES,ERRANDS,hearErrand,chooseErrand,completeErrand} from './engine.js';
const s=defaultSave();const before=JSON.stringify(s);
for(let hour=0;hour<24;hour++){const v=villageState(s,hour);assert.equal(v.people.length,7);assert.equal(new Set(v.people.map(r=>r.key)).size,7);assert.equal(v.places.length,6);assert.equal(v.places.reduce((sum,p)=>sum+p.people.length,0),7);assert(v.people.every(r=>VILLAGE_PLACES.some(p=>p.id===r.place)&&r.activity&&r.x>0&&r.x<100));assert(v.places.every(p=>!p.restored));}
assert.equal(JSON.stringify(s),before);
const morning=villageState(s,8),afternoon=villageState(s,14),night=villageState(s,21);assert.equal(morning.people.find(r=>r.name==='Arlo Tern').place,'post');assert.equal(afternoon.people.find(r=>r.name==='Arlo Tern').place,'cafe');assert.equal(night.people.find(r=>r.name==='Arlo Tern').place,'clock');assert.equal(afternoon.people.find(r=>r.name==='Elara Wick').place,'garden');assert.equal(morning.places.filter(p=>p.id!=='station').every(p=>p.people.length===1),true);
for(const e of ERRANDS){for(const c of e.clues)hearErrand(s,e.id,c.name);for(const id of e.solution)chooseErrand(s,e.id,id);assert.equal(completeErrand(s,e.id),'success');const state=villageState(normalizeSave(s),10);assert(state.places.filter(p=>p.errand===e.id).every(p=>p.restored));}
assert(villageState(s,20).places.filter(p=>p.errand).every(p=>p.restored));assert.equal(s.coins,145);assert.equal(s.activeCase,null);
console.log('PASS: all seven inhabitants, valid locations at every hour, actual movement, persistent restoration and no case or currency side effects.');
