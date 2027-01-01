import assert from 'node:assert/strict';
import {defaultSave,careerGoals,getDecorCatalog,storyCatalog,generateStoryCase,completeStory,generateCase,endlessSeed,rewardForResult,checkAchievements,normalizeSave,ERRANDS,hearErrand,chooseErrand,completeErrand} from './engine.js';
import fs from 'node:fs';
const catalog=getDecorCatalog().sort((a,b)=>a.price-b.price),total=catalog.reduce((s,x)=>s+x.price,0),scenarios=[];
for(const mode of ['quick','standard','long'])for(const wrong of [0,1,3]){
 const save=defaultSave(),snapshots=[],first={};let earned=0;
 for(let i=1;i<=100;i++){
  const c=generateCase(endlessSeed(i,mode),mode),reward=rewardForResult(c,wrong,c.clues.length);
  save.coins+=reward;save.reputation+=reward;save.solved++;if(!wrong)save.perfect++;earned+=reward;
  for(const item of catalog){if(save.ownedDecor.includes(item.id)||save.coins<item.price)continue;save.coins-=item.price;save.ownedDecor.push(item.id);first[item.id]=i;}
  checkAchievements(save);
  const g=careerGoals(save);assert(g.segment.percent>=0&&g.segment.percent<=100);assert(g.segment.value<=g.segment.max);assert(g.reputationNeeded>0);if(g.decor)assert(g.decor.missing>0);
  assert.equal(save.coins+catalog.filter(x=>save.ownedDecor.includes(x.id)).reduce((s,x)=>s+x.price,0),100+earned);
  if([1,5,10,30,50,100].includes(i))snapshots.push({cases:i,earned,coins:save.coins,items:save.ownedDecor.length,level:g.level,next:g.next?.title||'complete',firstAll:save.ownedDecor.length===catalog.length?Math.max(...Object.values(first)):null});
 }
 assert.equal(careerGoals(save).next,null);assert.equal(careerGoals(save).last.n,100);assert.deepEqual(careerGoals(normalizeSave(save)),careerGoals(save));scenarios.push({mode,wrong,snapshots,first});
}
const extras=defaultSave();for(const e of ERRANDS){for(const cl of e.clues)hearErrand(extras,e.id,cl.name);for(const opt of e.solution)chooseErrand(extras,e.id,opt);const before=extras.coins;assert.equal(completeErrand(extras,e.id),'success');assert.equal(extras.coins,before+e.reward);assert.notEqual(completeErrand(extras,e.id),'success');assert.equal(extras.coins,before+e.reward);}assert.equal(extras.coins,100+ERRANDS.reduce((s,e)=>s+e.reward,0));
const a=defaultSave(),initial=careerGoals(a);assert.equal(initial.decor.missing,20);assert.equal(initial.segment.max,1);
a.solved=1;a.coins=155;const after=careerGoals(a);assert.equal(after.decor.id,'plant');assert.equal(after.decor.missing,0);assert.equal(after.segment.max,9);assert.equal(after.segment.value,0);
for(const campaign of ['festival','rail','museum','evening'])for(const ep of storyCatalog(campaign)){const c=generateStoryCase(ep.id);const ac={caseData:c,solved:true,reward:c.baseReward,finishedAt:Date.now()};assert(completeStory(a,ac));assert(!completeStory(a,ac));}
assert(careerGoals(a).stories.every(s=>s.done===s.total&&!s.next));assert.deepEqual(careerGoals(normalizeSave(a)),careerGoals(a));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({decorTotal:total,scenarios,initial},null,2));
console.log('PASS career goals: 900 simulated cases, 9 styles, expense conservation, segment boundaries, next decor, 11 story chapters, replay protection, save migration.');
