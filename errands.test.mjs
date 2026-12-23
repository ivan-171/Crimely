import assert from 'node:assert/strict';
import {ERRANDS,defaultSave,normalizeSave,hearErrand,chooseErrand,resetErrandDraft,completeErrand,errandState,residentRoster,generateCase,dailySeed} from './engine.js';
const permutations=a=>a.length===1?[a]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
const post=ERRANDS[0];assert.deepEqual(permutations(post.options.map(o=>o.id)).filter(d=>d.indexOf('archive')===d.indexOf('cafe')+1&&d[3]==='clock'&&d.indexOf('cafe')<d.indexOf('garden')),[post.solution]);
const seeds=ERRANDS[1];assert.deepEqual(seeds.options.filter(o=>o.symbol==='moon'&&o.color==='#547761').map(o=>o.id),seeds.solution);
const clock=ERRANDS[2];assert.deepEqual(clock.options.filter(o=>o.minute===45&&o.hour===2).map(o=>o.id),clock.solution);
let s=defaultSave();s.activeCase={caseData:generateCase(dailySeed('2026-12-23'),'standard',{isDaily:true,dateKey:'2026-12-23'}),revealed:[],interviewed:[]};const active=JSON.stringify(s.activeCase);
for(const e of ERRANDS){
  assert.equal(completeErrand(s,e.id),'incomplete');assert.equal(hearErrand(s,e.id,'nobody'),false);
  for(const c of e.clues){assert.equal(hearErrand(s,e.id,c.name),true);assert.equal(hearErrand(s,e.id,c.name),false);}
  assert.equal(chooseErrand(s,e.id,'invalid'),false);
  const wrong=e.kind==='order'?[...e.solution].reverse():[e.options.find(o=>o.id!==e.solution[0]).id];for(const id of wrong)chooseErrand(s,e.id,id);
  assert.equal(completeErrand(s,e.id),'incorrect');assert.equal(resetErrandDraft(s,e.id),true);
  for(const id of e.solution)assert.equal(chooseErrand(s,e.id,id),true);
  const copy=normalizeSave(JSON.parse(JSON.stringify(s)));assert.deepEqual(errandState(copy,e.id),errandState(s,e.id));
  const coins=s.coins;assert.equal(completeErrand(s,e.id),'success');assert.equal(s.coins,coins+15);
  assert.equal(completeErrand(s,e.id),'done');assert.equal(s.coins,coins+15);assert.equal(resetErrandDraft(s,e.id),false);
  assert.equal(chooseErrand(s,e.id,e.options[0].id),false);assert.equal(normalizeSave(JSON.parse(JSON.stringify(s))).errands[e.id].done,true);
}
assert.equal(s.coins,145);assert.equal(s.solved,0);assert.equal(s.reputation,0);assert.equal(JSON.stringify(s.activeCase),active);
assert.equal(residentRoster(s).filter(r=>r.fixed&&r.meetings===1).length,5);
const corrupt=normalizeSave({errands:{post:{seen:['Arlo Tern','bogus'],draft:['cafe','cafe'],done:true},fake:{done:true}}});
assert.deepEqual(corrupt.errands,{post:{seen:['Arlo Tern'],draft:[],done:false}});assert.deepEqual(normalizeSave({version:'2.0.0'}).errands,{});
console.log('PASS: three uniquely deducible commissions, all five resident visits, draft persistence, wrong answers, one-time reward, corrupt migration and no active-case interference.');
