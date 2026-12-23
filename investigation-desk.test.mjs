import assert from 'node:assert/strict';import {generateCase,endlessSeed,generateStoryCase,storyCatalog,investigationDesk,rewardForResult} from './engine.js';
for(const mode of ['quick','standard','long']){
 for(let i=1;i<=200;i++){
  const c=generateCase(endlessSeed(i,mode),mode),ac={caseData:c,revealed:[]};
  const m=investigationDesk(ac);assert.equal(m.scene,c.scene);assert.equal(m.time,c.crimeTime);assert.equal(m.object,c.object);assert.equal(m.report.id,c.clues[0].id);assert.deepEqual(Object.keys(m.report).sort(),['id','number','opened']);assert.deepEqual(m.peopleAtScene,c.suspects.filter(s=>s.route[c.crimeTime]===c.scene).map(s=>({id:s.id,name:s.name})));assert(!Object.keys(m).some(k=>/culprit|solution|matched|method|motive/i.test(k)));assert.equal(rewardForResult(c,0,c.clues.length),c.baseReward);const old=JSON.stringify(c);
  ac.revealed.push(c.clues[0].id);assert.equal(investigationDesk(ac).report.id,c.clues[1].id);ac.revealed=c.clues.map(cl=>cl.id);assert.equal(investigationDesk(ac).report.opened,true);assert.equal(JSON.stringify(c),old);
 }
}
for(const t of ['festival','rail'])for(const e of storyCatalog(t)){const c=generateStoryCase(e.id);assert.equal(investigationDesk({caseData:c,revealed:[]}).scene,c.scene);}
assert.equal(investigationDesk(null),null);
console.log('PASS case desk: 600 generated cases + 5 story cases, exact location/time/people, next report and unchanged case; no hidden matches/solution or exploration penalty.');
