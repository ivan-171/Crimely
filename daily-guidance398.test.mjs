import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {generateCase,dailySeed,dailyCaseStep398,generateStoryCase} from './engine.js';
let n=0;
for(let i=0;i<140;i++){const c=generateCase(dailySeed('2027-01-01')+i,'standard',{isDaily:true,dateKey:'2027-01-01'});
 for(let mask=0;mask<1<<c.clues.length;mask++){const revealed=c.clues.filter((_,k)=>mask&(1<<k)).map(x=>x.id),ac={caseData:c,revealed,solved:false};const before=JSON.stringify(ac),x=dailyCaseStep398(ac),next=c.clues.findIndex(q=>!revealed.includes(q.id));assert.equal(x.total,c.clues.length);assert.equal(x.read,revealed.length);assert.equal(x.ready,next===-1);assert.deepEqual(x.next,next===-1?null:{id:c.clues[next].id,number:next+1});assert.equal(JSON.stringify(ac),before);assert(!('culpritId' in x)&&!('method' in x));n++;}
 assert.equal(dailyCaseStep398({caseData:c,solved:true}),null);
}
assert.equal(dailyCaseStep398({caseData:generateStoryCase('museum-photo'),solved:false}),null);const g=readFileSync('game.js','utf8');assert(g.includes('dailyInvestigation398(ac)'));assert(g.includes('dailyClose398(ac)'));assert(g.includes('Volver al diario'));assert(g.includes('daily-guide-people398'));console.log('PASS '+n+' report states, next step never reveals hidden answers, non-daily unchanged, direct daily return after closure');
