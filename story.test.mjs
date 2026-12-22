import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,generateStoryCase,storyCatalog,storyUnlocked,completeStory,verifyCase,recordResidentCase,residentRoster,residentKey,generateCase,dailySeed} from './engine.js';
const save=defaultSave(),catalog=storyCatalog();assert.equal(catalog.length,3);
assert.equal(storyUnlocked(save,'recipe'),true);assert.equal(storyUnlocked(save,'parcel'),false);assert.equal(storyUnlocked(save,'unknown'),false);
assert.equal(generateStoryCase('invalid'),null);
let first=generateStoryCase('recipe'),second=generateStoryCase('parcel'),third=generateStoryCase('ribbon');
const daily=JSON.stringify(generateCase(dailySeed('2026-12-23'),'standard'));
for(const c of [first,second,third]){
 assert.ok(verifyCase(c).ok);assert.ok(c.storyId);assert.equal(c.suspects.length,5);
 assert.ok(c.clues.filter(cl=>!cl.theoryType).every(cl=>cl.matchedIds.length>1));
 assert.equal([...c.clues.find(cl=>cl.predicateKey==='scene').matchedIds].sort().join(','),c.suspects.filter(s=>s.route[c.crimeTime]===c.scene).map(s=>s.id).sort().join(','));
 assert.equal([...c.clues.find(cl=>cl.predicateKey==='access').matchedIds].sort().join(','),c.suspects.filter(s=>s.access===c.suspects.find(s=>s.id===c.culpritId).access).map(s=>s.id).sort().join(','));
 assert.equal(c.solution.method,c.method);assert.equal(c.solution.motive,c.motive);assert.equal(c.statements.length,c.suspects.length);assert.ok(c.statements.every(s=>s.text.length>20));
 assert.deepEqual(generateStoryCase(c.storyId),c);
}
assert.equal(completeStory(save,{caseData:second,solved:true,reward:100}),false);
let ac={caseData:first,solved:true,finishedAt:1000,reward:98,interviewed:['mabel','elara']};
assert.equal(completeStory(save,ac),true);assert.equal(completeStory(save,ac),false);
assert.equal(storyUnlocked(save,'parcel'),true);assert.equal(recordResidentCase(save,ac,'2026-12-23'),true);
assert.equal(residentRoster(save).length,5);assert.ok(residentRoster(save).find(x=>x.name==='Elara Wick').cases[0].interviewed);
assert.ok(completeStory(save,{caseData:second,solved:true,finishedAt:2000,reward:100}));
let normalized=normalizeSave(JSON.parse(JSON.stringify(save)));
assert.equal(Object.keys(normalized.storySolved).length,2);assert.equal(normalized.storySolved.recipe.reward,98);
assert.deepEqual(normalizeSave({version:'1.7.0'}).storySolved,{});
assert.deepEqual(normalizeSave({storySolved:{parcel:{solvedAt:100}}}).storySolved,{});
assert.equal(JSON.stringify(generateCase(dailySeed('2026-12-23'),'standard')),daily);
console.log('PASS: three authored chapters, independent factual match sets, unique three-part solution, recurring resident identities, sequence gate, replay protection, save migration, deterministic unchanged procedural case.');
