import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,villageState,residentRoster,meetResident,residentKey,generateStoryCase,completeStory,collectDiscovery,discoveryList,contextualResidentLine,generateCase} from './engine.js';
const s=defaultSave(),date='2026-12-23';s.activeCase={caseData:generateCase(23,'quick')};const before=JSON.stringify(s.activeCase);
for(let h=0;h<24;h++){
 const st=villageState(s,h),station=st.places.find(p=>p.id==='station');assert(station);assert.equal(station.stationStage,0);assert(st.people.every(r=>st.places.some(p=>p.id===r.place)&&r.activity));
 for(const p of st.places){assert.equal(p.people.length,new Set(p.people.map(r=>r.key)).size);for(let i=0;i<p.people.length;i++)for(let j=i+1;j<p.people.length;j++)assert(Math.abs(p.people[i].x-p.people[j].x)>=14);}
}
const n=residentRoster(s).find(r=>r.name==='Nora Vale'),t=residentRoster(s).find(r=>r.name==='Tobias Reed');assert(n.fixed&&t.fixed);assert(n.friends.includes(t.name)&&t.friends.includes(n.name));
assert(meetResident(s,n.key,date));assert(!meetResident(s,n.key,date));assert(meetResident(s,t.key,date));assert.equal(residentRoster(normalizeSave(JSON.parse(JSON.stringify(s)))).find(r=>r.key===n.key).meetings,1);
assert(collectDiscovery(s,'ticket','station'));assert(!collectDiscovery(s,'stationbell','station'));
assert(completeStory(s,{caseData:generateStoryCase('railmap'),solved:true,finishedAt:1234,reward:100}));assert.equal(villageState(s,8).places.find(p=>p.id==='station').stationStage,1);assert(!collectDiscovery(s,'stationbell','station'));
assert(completeStory(s,{caseData:generateStoryCase('railticket'),solved:true,finishedAt:1234,reward:100}));assert.equal(villageState(s,8).places.find(p=>p.id==='station').stationStage,2);assert(collectDiscovery(s,'stationbell','station'));assert(!collectDiscovery(s,'stationbell','station'));
assert.match(villageState(s,8).people.find(r=>r.key===n.key).activity,/reapertura/);assert.match(contextualResidentLine(s,n,date),/reapertura|plano/);assert.equal(s.coins,100);assert.equal(JSON.stringify(s.activeCase),before);
console.log('PASS: new station and two fixed people at all 24 hours, collision spacing, relationships, story progression, keepsakes and old case untouched.');
