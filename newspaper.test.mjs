import assert from 'node:assert/strict';
import {generateNewspaper,newspaperMatches,defaultSave,newspaperState,readPaperClue,choosePaperCard,excludePaperCard,solveNewspaper,normalizeSave,generateCase,dateKeyLocal,validPaperDate} from './engine.js';
let themes=new Set(),variants=new Set();
for(let i=0;i<731;i++){
 const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10),g=generateNewspaper(date);assert.deepEqual(g,generateNewspaper(date));assert.equal(g.cards.length,8);assert.equal(new Set(g.cards.map(c=>[c.symbol,c.color,c.time].join())).size,8);
 assert.deepEqual(g.cards.filter(c=>newspaperMatches(c,g.clues)).map(c=>c.id),[g.target]);
 for(let mask=0;mask<7;mask++){const subset=g.clues.filter((_,i)=>mask&(1<<i));assert.equal(g.cards.filter(c=>newspaperMatches(c,subset)).length,2**(3-subset.length));}
 themes.add(g.theme.id);variants.add(JSON.stringify([g.theme.id,g.cards,g.clues]));
}
assert.equal(themes.size,3);assert(variants.size>700);assert(!validPaperDate('2026-02-31'));
const s=defaultSave(),date='2026-01-05',g=generateNewspaper(date);s.activeCase={caseData:generateCase(23,'quick')};const before=JSON.stringify(s.activeCase);
assert.equal(solveNewspaper(s,date),'incomplete');assert(!readPaperClue(s,date,'bad'));
for(const c of g.clues){assert(readPaperClue(s,date,c.id));assert(!readPaperClue(s,date,c.id));}
const wrong=g.cards.find(c=>c.id!==g.target).id;assert(choosePaperCard(s,date,wrong));assert.equal(solveNewspaper(s,date),'incorrect');assert(excludePaperCard(s,date,wrong));assert.equal(newspaperState(s,date).chosen,null);assert(!choosePaperCard(s,date,wrong));assert(excludePaperCard(s,date,wrong));assert(choosePaperCard(s,date,g.target));
assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).newspaper,s.newspaper);assert.equal(solveNewspaper(s,date),'success');assert.equal(s.coins,112);assert.equal(solveNewspaper(s,date),'done');assert.equal(s.coins,112);assert.equal(JSON.stringify(s.activeCase),before);
assert(!newspaperState(s,'2026-01-06').solved);assert(!choosePaperCard(s,'2099-01-01','A'));assert.equal(solveNewspaper(s,'2099-01-01'),'invalid');
assert.deepEqual(normalizeSave({version:'2.9.0'}).newspaper,{});assert(!normalizeSave({newspaper:{[date]:{seen:[],chosen:g.target,solved:true}}}).newspaper[date].solved);
console.log('PASS: 731 dated puzzles, 3 themes, '+variants.size+' variants, all 8 clue subsets, proof of uniqueness and necessity, one-time reward and no case changes.');
