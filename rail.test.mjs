import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,generateStoryCase,storyCatalog,storyUnlocked,completeStory,verifyCase,festivalUnlocked,railFinished,villageState,recordResidentCase,residentRoster,generateCase,dailySeed} from './engine.js';
const s=defaultSave(),eps=storyCatalog('rail');assert.equal(eps.length,2);assert.equal(storyCatalog().length,3);assert(storyUnlocked(s,'railmap'));assert(!storyUnlocked(s,'railticket'));assert(storyUnlocked(s,'recipe'));
for(const e of storyCatalog())assert(verifyCase(generateStoryCase(e.id)).ok);
for(const e of eps){const c=generateStoryCase(e.id);assert(verifyCase(c).ok);const [a,b,d]=c.clues.filter(x=>!x.theoryType).map(x=>x.matchedIds);assert.deepEqual(a.filter(x=>b.includes(x)&&d.includes(x)),[c.culpritId]);for(const [x,y] of [[a,b],[a,d],[b,d]])assert.equal(x.filter(i=>y.includes(i)).length,2);assert.equal(c.storyCampaign,'rail');assert.equal(c.statements.length,5);assert(c.suspects.some(p=>p.name===c.briefingPerson));}
const close=id=>({caseData:generateStoryCase(id),solved:true,finishedAt:1234,reward:100,interviewed:['arlo']});
assert(!completeStory(s,close('railticket')));assert(completeStory(s,close('railmap')));assert(!completeStory(s,close('railmap')));assert(storyUnlocked(s,'railticket'));assert(!festivalUnlocked(s));assert(villageState(s,8).places.find(x=>x.id==='archive').railRestored);assert(!villageState(s,8).places.find(x=>x.id==='post').railRestored);
assert(completeStory(s,close('railticket')));assert(!completeStory(s,close('railticket')));assert(railFinished(s));assert(!festivalUnlocked(s));assert(villageState(s,8).places.find(x=>x.id==='post').railRestored);assert(storyUnlocked(s,'recipe'));assert(!storyUnlocked(s,'parcel'));
assert.equal(recordResidentCase(s,close('railmap'),'2026-12-23'),true);assert.equal(residentRoster(s).find(x=>x.name==='Arlo Tern').cases[0].interviewed,true);
assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).storySolved,s.storySolved);
const bad=normalizeSave({storySolved:{railticket:{solvedAt:100},parcel:{solvedAt:100}}});assert.deepEqual(bad.storySolved,{});
const prior=normalizeSave({storySolved:{recipe:{solvedAt:100,reward:99},parcel:{solvedAt:200},ribbon:{solvedAt:300}},festivalCards:['lanterns']});assert(festivalUnlocked(prior));assert(!railFinished(prior));assert(storyUnlocked(prior,'railmap'));assert.deepEqual(prior.festivalCards,['lanterns']);
assert(completeStory(prior,close('railmap')));assert(completeStory(prior,close('railticket')));assert.equal(Object.keys(normalizeSave(prior).storySolved).length,5);
console.log('PASS: independent two-season progression, all three clues necessary for both chapters, historic cases unchanged, old album and new restoration safe.');
