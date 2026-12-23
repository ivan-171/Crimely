import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,generateStoryCase,completeStory,storyUnlocked,verifyCase,residentRoster,recordResidentCase,festivalUnlocked,festivalCardForDay,claimFestivalCard,FESTIVAL_CARDS} from './engine.js';
const save=defaultSave(),c=generateStoryCase('ribbon');assert.ok(verifyCase(c).ok);
const clues=c.clues.filter(x=>!x.theoryType);
assert.equal(clues.length,3);
for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)assert.equal(clues[i].matchedIds.filter(x=>clues[j].matchedIds.includes(x)).length,2);
assert.deepEqual(clues[0].matchedIds.filter(id=>clues.slice(1).every(cl=>cl.matchedIds.includes(id))),['jasper']);
assert.equal(storyUnlocked(save,'ribbon'),false);assert.equal(claimFestivalCard(save,'2026-12-23'),false);
for(const [i,id] of ['recipe','parcel','ribbon'].entries()){
 const active={caseData:generateStoryCase(id),solved:true,reward:100,finishedAt:1000+i};
 assert.equal(storyUnlocked(save,id),true);assert.equal(completeStory(save,active),true);assert.equal(recordResidentCase(save,active,'2026-12-23'),true);
}
assert.equal(festivalUnlocked(save),true);assert.equal(residentRoster(save).length,7);assert.ok(residentRoster(save).filter(r=>!['Nora Vale','Tobias Reed'].includes(r.name)).every(r=>r.cases.length===3)&&residentRoster(save).filter(r=>['Nora Vale','Tobias Reed'].includes(r.name)).every(r=>r.cases.length===0));
const first=festivalCardForDay('2026-12-23');assert.equal(festivalCardForDay('2026-12-30').id,first.id);
assert.equal(claimFestivalCard(save,'2026-12-23'),true);assert.equal(claimFestivalCard(save,'2026-12-23'),false);
for(let d=24;d<=29;d++)assert.ok(claimFestivalCard(save,'2026-12-'+d));
assert.equal(save.festivalCards.length,FESTIVAL_CARDS.length);assert.equal(claimFestivalCard(save,'2026-12-30'),false);
assert.equal(save.coins,100,'postcards cannot farm currency');
assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(save))).festivalCards,save.festivalCards);
assert.deepEqual(normalizeSave({festivalCards:['lanterns']}).festivalCards,[]);
const old=normalizeSave({version:'1.8.0',storySolved:{recipe:{solvedAt:1,reward:100},parcel:{solvedAt:2,reward:110}}});
assert.ok(storyUnlocked(old,'ribbon'));assert.equal(festivalUnlocked(old),false);assert.deepEqual(old.festivalCards,[]);
console.log('PASS: third chapter needs all three identity clues; prior saves unlock correctly; festival souvenir, 7 deterministic weekly cards, no duplicate reward or currency, persistence.');
