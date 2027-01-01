import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {storyCatalog,generateStoryCase,storyUnlocked,completeStory,verifyCase,defaultSave,normalizeSave,careerGoals,collectionMemories,generateCase} from './engine.js';
const eps=storyCatalog('evening');assert.equal(eps.length,3);assert.equal(new Set(eps.map(x=>x.scene)).size,3);
let checked=0;
for(const ep of eps){
 const c=generateStoryCase(ep.id);assert(verifyCase(c).ok);const clues=c.clues.filter(x=>!x.theoryType);assert.equal(clues.length,3);
 for(let mask=0;mask<8;mask++){const ids=c.suspects.filter(s=>clues.every((x,i)=>!(mask&(1<<i))||x.matchedIds.includes(s.id))).map(s=>s.id);assert.equal(ids.length===1,mask===7);assert(ids.includes(c.culpritId));checked++;}
 assert.equal(c.baseReward,110);assert.equal(c.storyCampaign,'evening');assert.equal(c.statements.length,c.suspects.length);
}
for(let mask=0;mask<8;mask++){let s=defaultSave();for(let i=0;i<eps.length;i++)if(mask&(1<<i))s.storySolved[eps[i].id]={solvedAt:i+1,reward:110};s=normalizeSave(s);const opened=eps.filter(e=>storyUnlocked(s,e.id));assert.equal(opened.length,Math.min(3,Object.keys(s.storySolved).length+1));assert.equal(collectionMemories(s).find(m=>m.id==='evening').done,mask===7);}
let s=defaultSave();assert(!storyUnlocked(s,eps[1].id));for(const e of eps){const ac={caseData:generateStoryCase(e.id),solved:true,reward:110,finishedAt:1700000000000};assert(completeStory(s,ac));assert(!completeStory(s,ac));}
assert.deepEqual(normalizeSave(s).storySolved,s.storySolved);assert.equal(careerGoals(s).stories.find(x=>x.campaign==='evening').done,3);assert.equal(collectionMemories(s).find(m=>m.id==='evening').done,true);
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const EVENING_ART_394=(\{[^\n]*\});/)[1]);assert.equal(Object.keys(art).length,2);assert.notEqual(art.preparation,art.welcome);
for(const k of Object.keys(art))assert.equal(Buffer.from(art[k].split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
for(const e of eps)assert(src.includes('"'+generateStoryCase(e.id).object+'":'));
assert(src.includes('eveningCover394()'));assert(src.includes("route==='evening')renderEvening394()"));assert(src.includes('evening?eveningArt394(!next)'));
console.log('PASS '+checked+' identity clue subsets, 8 save masks, 3 authored cases, replay and two original art states');
