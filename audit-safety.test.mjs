import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,generateCase,rewardForResult,endlessSeed,verifyCase} from './engine.js';
const healthy={...defaultSave(),coins:999,reputation:245,solved:8,perfect:5,ownedDecor:['plant','lamp'],equippedDecor:['lamp'],dailySolved:{'2026-12-01':{solvedAt:123456789,reward:79,title:'Caso'}},achievements:{first:123456789}};
for(const corrupt of [null,[],{caseData:{methodOptions:[],motiveOptions:[]}},{caseData:{suspects:[],clues:[],methodOptions:[],motiveOptions:[]}},{caseData:{seed:'bad'}}]){
 const s=normalizeSave({...healthy,activeCase:corrupt});assert.equal(s.activeCase,null);assert.equal(s.coins,999);assert.equal(s.solved,8);assert.equal(s.reputation,245);assert.equal(s.dailySolved['2026-12-01'].reward,79);assert.equal(s.achievements.first,123456789);assert.deepEqual(s.equippedDecor,['lamp']);
}
const malformed=normalizeSave({...healthy,coins:-1,reputation:-2,solved:'three',perfect:100,wrongAccusations:Infinity,ownedDecor:['plant','ghost','plant','lamp'],equippedDecor:['ghost','lamp','lamp'],achievements:{first:123456789,ghost:true},dailySolved:{bad:1,'2026-12-01':{solvedAt:123456789,reward:79,title:'Caso'}}});
assert.equal(malformed.coins,100);assert.equal(malformed.reputation,0);assert.equal(malformed.solved,0);assert.equal(malformed.perfect,0);assert.equal(malformed.wrongAccusations,0);assert.deepEqual(malformed.ownedDecor,['plant','lamp']);assert.deepEqual(malformed.equippedDecor,['lamp']);assert.deepEqual(Object.keys(malformed.achievements),['first']);assert.deepEqual(Object.keys(malformed.dailySolved),['2026-12-01']);
for(const mode of ['quick','standard','long']){
 const c=generateCase(endlessSeed(3,mode),mode);for(let n=0;n<=c.clues.length;n++){assert.equal(rewardForResult(c,0,n),c.baseReward);assert.equal(rewardForResult(c,1,n),Math.max(20,c.baseReward-12))}
 const id=c.clues[0].id,person=c.suspects[0].id;
 const s=normalizeSave({...healthy,activeCase:{caseData:c,revealed:[id,id,'ghost'],interviewed:[person,person,'ghost'],marks:{[person]:'suspect',ghost:'clear'},wrongCount:-1,focus:999,resolutionDraft:{culpritId:person,method:c.methodOptions[0],motive:'invalid'},solved:false}});
 assert(verifyCase(s.activeCase.caseData).ok);assert.deepEqual(s.activeCase.caseData,c);assert.deepEqual(s.activeCase.revealed,[id]);assert.deepEqual(s.activeCase.interviewed,[person]);assert.deepEqual(s.activeCase.marks,{[person]:'suspect'});assert.equal(s.activeCase.focus,c.focusMax);assert.equal(s.activeCase.wrongCount,0);assert.equal(s.activeCase.resolutionDraft.culpritId,person);assert.equal(s.activeCase.resolutionDraft.motive,'');
}
console.log('PASS audit safety — corrupt active case isolation, valid balance/history preserved, inventory deduplication, valid IDs, numeric normalization, no penalty for reading clues.');
