import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync} from 'node:fs';
import {generateStoryCase,generateCase,storyCatalog,storyUnlocked,completeStory,verifyCase,defaultSave,normalizeSave,careerGoals,agendaFocus,dailySeed,closureReview,deductionNotebook} from './engine.js';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const old={recipe:'9f5f2af9460d2ab265e5e35e0b8de3f4084bdea34b4c75052d5f1d2a12bd77a6',parcel:'f303cfe2c24ebfe6a62116ed6bf53ad9b0f5ac8dc508e674e59ee3495ce8c66a',ribbon:'a3aa299a014db96256e1ad3c76575b8853d755c785842c117d05207360934488',railmap:'a82fb214457a73b1d8d278bff86387b78574d91d4144fdc1fae88598871d90e8',railticket:'51d450e6ce3d7b35030ebb1bf721d035b6412187e3e5f13f59f0ae7bd4087e42'};
for(const [id,digest] of Object.entries(old))assert.equal(hash(generateStoryCase(id)),digest);
assert.equal(hash(Array.from({length:500},(_,i)=>generateCase(628501+i,['quick','standard','long'][i%3]))),'4519e3b7a55df4846f584267508fab0f7a932b6687771bdd6df1fddd0ee62fef');
let save=defaultSave();save.coins=321;save.reputation=123;save.solved=5;
for(const id of Object.keys(old)){assert(completeStory(save,{caseData:generateStoryCase(id),solved:true,reward:110,finishedAt:101}));}
const prior=normalizeSave(save);assert.equal(Object.keys(prior.storySolved).length,5);const mex=storyCatalog('museum');assert.equal(mex.length,3);assert.equal(storyUnlocked(prior,mex[0].id),true);assert.equal(storyUnlocked(prior,mex[1].id),false);assert.equal(storyUnlocked(prior,mex[2].id),false);
const wrong=normalizeSave({...prior,storySolved:{...prior.storySolved,[mex[2].id]:{solvedAt:5,reward:110}}});assert.equal(Object.keys(wrong.storySolved).length,5);
const today='2027-01-01',daily=generateCase(dailySeed(today),'standard',{isDaily:true,dateKey:today});prior.dailySolved[today]={reward:85,solvedAt:Date.parse('2027-01-01T10:00:00.000Z')};
assert.equal(agendaFocus(prior,today,daily).route,'museum');assert.equal(agendaFocus(prior,today,daily).storyId,mex[0].id);let s=prior;
for(const [i,e] of mex.entries()){
 const c=generateStoryCase(e.id);assert(verifyCase(c).ok);assert.equal(c.clues.length,5);assert.equal(c.storyCampaign,'museum');assert.equal(c.suspects.length,5);
 const identity=c.clues.filter(x=>!x.theoryType).map(x=>x.matchedIds);assert.deepEqual(identity.map(x=>x.length),[3,3,3]);for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)assert.equal(identity[a].filter(x=>identity[b].includes(x)).length,2);
 assert.deepEqual(identity[0].filter(x=>identity[1].includes(x)&&identity[2].includes(x)),[c.culpritId]);assert(storyUnlocked(s,e.id));
 const ac={caseData:c,solved:true,revealed:c.clues.map(x=>x.id),interviewed:[],marks:{},reward:110,finishedAt:i+105};assert(completeStory(s,ac));assert(!completeStory(s,ac));s=normalizeSave(s);assert.equal(Object.keys(s.storySolved).length,6+i);assert.equal(s.coins,321);assert.equal(s.reputation,123);
 assert.equal(agendaFocus(s,today,daily).kind,'story');if(i===2)assert.equal(agendaFocus(s,today,daily).route,'evening');
}
assert.equal(careerGoals(s).stories.length,4);assert(careerGoals(s).stories.filter(x=>x.campaign!=='evening').every(x=>x.done===x.total));assert.equal(careerGoals(s).stories.find(x=>x.campaign==='evening').done,0);
const g=readFileSync('game.js','utf8');const art=JSON.parse(g.match(/const MUSEUM_ART_386=(.*?);\n/)[1]);assert.notEqual(art.preparation,art.exhibition);for(const x of Object.values(art))assert.equal(Buffer.from(x.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
assert(g.includes("data-route=\"museum\""));assert(g.includes("route==='museum')renderMuseum()"));console.log('PASS 3 authored museum cases, 5 prior exact, 500 procedural exact, migration, sequential locks, fair identity, replay and two original art states');
