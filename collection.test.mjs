import assert from 'node:assert/strict';
import {defaultSave,collectionSummary,collectionMonth,collectionMemories,generateNewspaper,generateSequence,readPaperClue,choosePaperCard,solveNewspaper,readSequenceClue,swapSequence,solveSequence,sequenceState,normalizeSave,paperResidentReaction} from './engine.js';
const s=defaultSave(),today='2026-12-23';
assert.deepEqual(collectionSummary(s,today),{objects:0,sequences:0,days:0,complete:0,volumes:0,next:1});
assert.equal(collectionMonth(s,'2026-12','all',today).length,23);assert.equal(collectionMonth(s,'2026-02','all',today).length,28);assert.equal(collectionMonth(s,'2024-02','all',today).length,29);assert.equal(collectionMonth(s,'2027-01','all',today).length,0);
function obj(d){const g=generateNewspaper(d);for(const c of g.clues)readPaperClue(s,d,c.id);choosePaperCard(s,d,g.target);assert.equal(solveNewspaper(s,d),'success');}
function seq(d){const g=generateSequence(d);for(const c of g.clues)readSequenceClue(s,d,c.id);for(let i=0;i<5;i++){const j=sequenceState(s,d).order.indexOf(g.target[i]);if(i!==j)swapSequence(s,d,i,j);}assert.equal(solveSequence(s,d),'success');}
obj('2026-01-01');assert.equal(collectionSummary(s,today).volumes,1);seq('2026-01-01');assert.equal(collectionSummary(s,today).days,1);assert.equal(collectionSummary(s,today).complete,1);
for(let i=2;i<=15;i++)obj('2026-01-'+String(i).padStart(2,'0'));assert.equal(collectionSummary(s,today).volumes,4);assert.equal(collectionSummary(s,today).days,15);assert.equal(collectionSummary(s,today).next,null);
assert.equal(collectionMonth(s,'2026-01','complete',today).length,1);assert.equal(collectionMonth(s,'2026-01','pending',today).length,30);assert.equal(collectionMonth(s,'2026-01','solved',today).length,15);
const before=JSON.stringify(s);assert.equal(collectionMemories(s).filter(m=>m.done).length,0);assert.equal(JSON.stringify(s),before);
const normalized=normalizeSave(JSON.parse(before));assert.deepEqual(collectionSummary(normalized,today),collectionSummary(s,today));
const d=Array.from({length:28},(_,i)=>'2026-02-'+String(i+1).padStart(2,'0')).find(d=>generateNewspaper(d).theme.id==='post');
assert.equal(paperResidentReaction(s,{fixed:true,name:'Arlo Tern'},d),'');obj(d);assert(paperResidentReaction(s,{fixed:true,name:'Arlo Tern'},d));assert.equal(paperResidentReaction(s,{fixed:false,name:'Arlo Tern'},d),'');assert.equal(paperResidentReaction(s,{fixed:true,name:'Mabel Kettle'},d),'');
console.log('PASS: calendar boundaries, distinct edition milestones, both modes, completion filters, no collection payouts, normalized saves and truthful reactions.');
