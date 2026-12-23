import assert from 'node:assert/strict';
import {generateCase,generateStoryCase,defaultSave,normalizeSave,observationFields,normalizeObservations,observeField,observationReady} from './engine.js';
let count=0;
function check(c){
 const ac={caseData:c,revealed:[],solved:false};
 for(const cl of c.clues){
  const before=JSON.stringify(c),fields=observationFields(cl),emph=[...new Set([...cl.text.matchAll(/\*\*(.*?)\*\*/g)].map(m=>m[1]).filter(x=>x.trim()))];
  assert.deepEqual(fields.filter(f=>f.id!=='source').map(f=>f.value),emph.length?emph:[cl.text]);assert.equal(fields.at(-1).value,cl.source);
  assert(!observationReady(ac,cl.id));assert(!observeField(ac,cl.id,'invalid'));
  for(const f of fields){assert(observeField(ac,cl.id,f.id));assert(!observeField(ac,cl.id,f.id));}
  assert(observationReady(ac,cl.id));assert.equal(ac.revealed.length,0);assert.equal(JSON.stringify(c),before);count++;
 }
 const s=defaultSave();s.activeCase=ac;assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).activeCase.observations,ac.observations);
}
for(let i=1;i<=200;i++){for(const mode of ['quick','standard','long']){const c=generateCase(i,mode);check(c);}}
for(const id of ['recipe','parcel','ribbon','railmap','railticket']){const c=generateStoryCase(id);check(c);}
let ac={caseData:generateCase(23,'quick'),revealed:[],observations:{invalid:['source'],c0:['invalid','source','source']}};
assert(!normalizeObservations(ac).invalid);assert(!normalizeObservations(ac).c0?.includes('invalid'));
console.log('PASS: '+count+' report excerpts, exact sources, no hidden matches, immutable cases, persistence, invalid IDs rejected.');
