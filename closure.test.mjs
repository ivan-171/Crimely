import assert from 'node:assert/strict';
import {generateCase,endlessSeed,generateStoryCase,storyCatalog,closureReview,normalizeSave,setBoardLink} from './engine.js';
let n=0,partial=0,complete=0;
function test(c){
 const ac={caseData:c,solved:false,revealed:[],interviewed:[],focus:c.focusMax,wrongCount:0};
 assert.equal(closureReview(ac),null);
 ac.solved=true;let r=closureReview(ac);assert(!r.proven);assert.equal(r.remaining,c.suspects.length);assert.equal(r.opened,0);assert(!r.method&&!r.motive);assert(r.steps.every(x=>!x.available));assert.equal(r.steps.at(-1).remaining,1);
 const minimum=r.steps.length,ids=c.suspects.map(s=>s.id);
 const chosen=r.steps.map(x=>c.clues.find(y=>y.id===x.id));
 assert.deepEqual(ids.filter(id=>chosen.every(cl=>cl.matchedIds.includes(id))),[c.culpritId]);
 for(const x of chosen)assert(ids.filter(id=>chosen.filter(cl=>cl!==x).every(cl=>cl.matchedIds.includes(id))).length>1);
 // Only a subset of the minimal chain is available. The explanation cannot claim proof.
 ac.revealed=chosen.slice(0,-1).map(cl=>cl.id);r=closureReview(ac);assert(!r.proven);assert(r.steps.some(x=>!x.available));partial++;
 ac.revealed=chosen.map(cl=>cl.id);r=closureReview(ac);assert(r.proven);assert(r.steps.every(x=>x.available));assert.equal(r.steps.length,minimum);
 const theory=c.clues.filter(x=>x.theoryType);ac.revealed.push(...theory.map(x=>x.id));r=closureReview(ac);assert(r.method&&r.motive);complete++;
 ac.solved=false;const cl=chosen[0],id=c.culpritId,other=c.suspects.find(p=>!cl.matchedIds.includes(p.id));assert(other);
 setBoardLink(ac,id,cl.id,'conflicts');setBoardLink(ac,other.id,cl.id,'conflicts');ac.solved=true;r=closureReview(ac);
 assert.equal(r.checked.length,2);assert.equal(r.checked.filter(x=>x.matches).length,1);assert.deepEqual(closureReview(normalizeSave({activeCase:ac}).activeCase),r);
 ac.focus=0;assert(closureReview(ac).assisted);n++;
}
for(const mode of ['quick','standard','long'])for(let i=1;i<=2000;i++)test(generateCase(endlessSeed(i,mode),mode));
for(const type of ['festival','rail'])for(const x of storyCatalog(type))test(generateStoryCase(x.id));
console.log('PASS closure review: '+n+' cases, '+partial+' partial evidence paths, '+complete+' complete, minimal chain, no false proof, manual contrasts, assistance, closed gate, save roundtrip.');
