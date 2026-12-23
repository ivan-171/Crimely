import assert from 'node:assert/strict';
import {generateCase,endlessSeed,generateStoryCase,storyCatalog,deductionNotebook,pickResolution,setBoardLink,normalizeSave} from './engine.js';
let n=0;
function test(c){
 const ac={caseData:c,solved:false,revealed:[],interviewed:[],focus:c.focusMax,wrongCount:0};
 assert.deepEqual(deductionNotebook(ac),{person:null,identity:0,marked:0,conflicts:[],method:false,motive:false,unread:c.clues.length});
 const person=c.suspects[0];pickResolution(ac,'culpritId',person.id);
 const id=c.clues.find(x=>!x.supportOnly&&!x.theoryType);
 const method=c.clues.find(x=>x.theoryType==='method');ac.revealed.push(id.id,method.id);
 setBoardLink(ac,person.id,id.id,'conflicts');
 const note=deductionNotebook(ac);assert.equal(note.identity,1);assert.equal(note.marked,1);assert.equal(note.method,true);assert.equal(note.motive,false);assert.equal(note.conflicts.length,1);assert.equal(note.person,person.name);
 assert.deepEqual(deductionNotebook(normalizeSave({activeCase:ac}).activeCase),note);
 const altered=structuredClone(ac);altered.caseData.culpritId='invalid';altered.caseData.method='SECRET';altered.caseData.motive='SECRET';altered.caseData.solution=null;for(const cl of altered.caseData.clues){cl.matchedIds=[];if(!altered.revealed.includes(cl.id)){cl.text='SECRET';cl.label='SECRET';cl.theoryType='method';}}
 assert.deepEqual(deductionNotebook(altered),note);
 setBoardLink(ac,person.id,id.id,'unsure');assert.equal(deductionNotebook(ac).conflicts.length,0);assert.equal(deductionNotebook(ac).marked,0);
 ac.solved=true;assert.equal(deductionNotebook(ac),null);n++;
}
for(const m of ['quick','standard','long'])for(let i=1;i<=2000;i++){const seed=endlessSeed(i,m);const c=generateCase(seed,m);test(c);}
for(const t of ['festival','rail'])for(const x of storyCatalog(t)){const c=generateStoryCase(x.id);test(c);}
console.log('PASS deduction notebook: '+n+' cases unchanged, selected person, personal contradictions, unread identity/theory not leaked, save roundtrip and closed state.');
