import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,CARILLON_SYMBOLS,CARILLON_CLUES,carillonMatches,startCarillon,readCarillonClue,rotateCarillon,resetCarillon,solveCarillon,normalizeCarillon,generateCase} from './engine.js';
const permutations=a=>a.length===1?[a]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
const all=permutations(CARILLON_SYMBOLS),ids=CARILLON_CLUES.map(c=>c.id),solutions=all.filter(d=>carillonMatches(d));assert.deepEqual(solutions,[['leaf','moon','sun','star']]);
for(const id of ids)assert(all.filter(d=>carillonMatches(d,ids.filter(x=>x!==id))).length>1);
const allStates=CARILLON_SYMBOLS.flatMap(a=>CARILLON_SYMBOLS.flatMap(b=>CARILLON_SYMBOLS.flatMap(c=>CARILLON_SYMBOLS.map(d=>[a,b,c,d]))));assert.equal(allStates.length,256);assert.equal(allStates.filter(d=>carillonMatches(d)).length,1);
let s=defaultSave();s.activeCase={caseData:generateCase(23,'quick'),revealed:[],interviewed:[],solved:false};const active=JSON.stringify(s.activeCase);
assert.equal(solveCarillon(s),'incomplete');assert.equal(readCarillonClue(s,'pair','archive'),false);assert.equal(rotateCarillon(s,0,1),false);assert(startCarillon(s));assert(!startCarillon(s));assert(!readCarillonClue(s,'pair','cafe'));
for(const c of CARILLON_CLUES){assert(readCarillonClue(s,c.id,c.place));assert(!readCarillonClue(s,c.id,c.place));}
assert.equal(solveCarillon(s),'incorrect');assert(resetCarillon(s));assert(rotateCarillon(s,0,-1));assert.equal(s.carillon.discs[0],'star');assert(rotateCarillon(s,0,-1));assert.equal(s.carillon.discs[0],'leaf');assert(rotateCarillon(s,1,1));assert(rotateCarillon(s,3,-1));
assert.deepEqual(s.carillon.discs,solutions[0]);assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).carillon,s.carillon);assert.equal(solveCarillon(s),'success');assert.equal(s.coins,140);assert.equal(solveCarillon(s),'done');assert(!rotateCarillon(s,0,1));assert(!resetCarillon(s));assert.equal(s.coins,140);assert.equal(JSON.stringify(s.activeCase),active);
assert.deepEqual(normalizeSave({version:'2.5.0'}).carillon,normalizeCarillon(null));assert(!normalizeCarillon({begun:true,discs:solutions[0],solved:true,seen:['pair']}).solved);
console.log('PASS: exhaustive 256 dial states, all 3 clues necessary, clue location, rotation and saving, one-time reward and no active-case changes.');
