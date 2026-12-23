import assert from 'node:assert/strict';
import {generateSequence,sequenceMatches,sequencePermutations,sequenceState,readSequenceClue,swapSequence,resetSequence,solveSequence,defaultSave,normalizeSave,generateCase,generateNewspaper} from './engine.js';
let themes=new Set(),types=new Set(),min=99,max=0;
for(let i=0;i<731;i++){
 const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10),g=generateSequence(date),all=sequencePermutations(g.cards.map(c=>c.id));assert.deepEqual(g,generateSequence(date));assert.equal(all.length,120);assert.deepEqual(all.filter(p=>sequenceMatches(p,g.clues)),[g.target]);assert(g.clues.length>=3);assert(new Set(g.clues.map(c=>c.op)).size>=2);assert(!sequenceMatches(g.initial,g.clues));
 for(let j=0;j<g.clues.length;j++)assert(all.filter(p=>sequenceMatches(p,g.clues.filter((_,k)=>j!==k))).length>1);
 min=Math.min(min,g.clues.length);max=Math.max(max,g.clues.length);themes.add(g.theme.id);g.clues.forEach(c=>types.add(c.op));
}
assert.equal(themes.size,3);assert(types.size>=4);
const s=defaultSave(),date='2026-01-05',g=generateSequence(date);s.activeCase={caseData:generateCase(23,'quick')};const before=JSON.stringify(s.activeCase),paper=generateNewspaper(date);
assert.equal(solveSequence(s,date),'incomplete');assert(!readSequenceClue(s,date,'bad'));
for(const c of g.clues){assert(readSequenceClue(s,date,c.id));assert(!readSequenceClue(s,date,c.id));}
assert.equal(solveSequence(s,date),'incorrect');assert(!swapSequence(s,date,-1,1));assert(swapSequence(s,date,0,1));assert(resetSequence(s,date));
for(let i=0;i<g.target.length;i++){const j=sequenceState(s,date).order.indexOf(g.target[i]);if(i!==j)assert(swapSequence(s,date,i,j));}
assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).paperSequences,s.paperSequences);assert.equal(solveSequence(s,date),'success');assert.equal(s.coins,115);assert.equal(solveSequence(s,date),'done');assert.equal(s.coins,115);assert(!resetSequence(s,date));assert.equal(JSON.stringify(s.activeCase),before);assert.deepEqual(generateNewspaper(date),paper);assert.deepEqual(s.newspaper,{});
assert(!sequenceState(s,'2026-01-06').solved);assert(!swapSequence(s,'2099-01-01',0,1));assert.deepEqual(normalizeSave({version:'3.0.0'}).paperSequences,{});
console.log('PASS: 731 editions * 120 permutations, '+themes.size+' themes, '+types.size+' clue types, '+min+'–'+max+' necessary clues, persistence, unique reward, historical case unaffected.');
