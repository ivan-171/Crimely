import assert from 'node:assert/strict';import {generateCase,boardOverview,setBoardLink} from './engine.js';
let n=0,links=0;
for(let seed=1;seed<=360;seed++){
 const c=generateCase(seed,['quick','standard','long'][seed%3]),ac={caseData:c,solved:false,revealed:c.clues.filter((_,i)=>i%3!==seed%3).map(x=>x.id),board:{links:[],notes:[]}};
 for(const [i,p] of c.suspects.entries())for(const [j,l] of c.clues.entries())if(ac.revealed.includes(l.id)&&(i+j)%3!==0){assert(setBoardLink(ac,p.id,l.id,['fits','conflicts','unsure'][(i+j+seed)%3]));links++;}
 let before=JSON.stringify(ac),o=boardOverview(ac);assert.equal(JSON.stringify(ac),before);assert.equal(o.people.length,c.suspects.length);assert.equal(o.reports.length,ac.revealed.length);
 assert(!JSON.stringify(o).includes('matchedIds'));assert(!JSON.stringify(o).includes('culpritId'));
 for(const p of o.people){for(const k of ['fits','conflicts','unsure'])assert.equal(p.counts[k],ac.board.links.filter(l=>l.person===p.id&&l.stance===k).length);assert(Object.keys(p.stances).every(x=>ac.revealed.includes(x)));}
 const mutate={...ac,caseData:{...c,solution:{culpritId:'fake'},clues:c.clues.map(cl=>({...cl,matchedIds:['fake']}))}};assert.deepEqual(boardOverview(mutate),o);n++;
}
assert.deepEqual(boardOverview(null),{people:[],reports:[]});console.log('PASS '+n+' boards and '+links+' own connections, no hidden clue/answer dependence');
