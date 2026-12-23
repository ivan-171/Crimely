import assert from 'node:assert/strict';
import {defaultSave,normalizeSave,generateCase,MOSAIC_TARGETS,MOSAIC_OBJECTS,MOSAIC_START,normalizeMosaic,mosaicMatches,beginMosaic,findMosaic,swapMosaic,solveMosaic} from './engine.js';
const permutations=a=>a.length===1?[a]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
assert.equal(MOSAIC_OBJECTS.length,12);assert.equal(new Set(MOSAIC_OBJECTS).size,12);assert.equal(permutations(MOSAIC_TARGETS).filter(mosaicMatches).length,1);assert(!mosaicMatches(MOSAIC_START));
const s=defaultSave();s.activeCase={caseData:generateCase(23,'quick')};const active=JSON.stringify(s.activeCase);
assert(!findMosaic(s,'bird'));assert.equal(solveMosaic(s),'incomplete');assert(beginMosaic(s));assert(!beginMosaic(s));
for(const id of MOSAIC_OBJECTS.filter(id=>!MOSAIC_TARGETS.includes(id)))assert(!findMosaic(s,id));
for(const id of MOSAIC_TARGETS){assert(findMosaic(s,id));assert(!findMosaic(s,id));}
assert.equal(solveMosaic(s),'incorrect');assert(!swapMosaic(s,-1,1));assert(!swapMosaic(s,0,0));assert(!swapMosaic(s,1,7));
for(let i=0;i<4;i++){const j=s.mosaic.order.indexOf(MOSAIC_TARGETS[i]);if(i!==j)assert(swapMosaic(s,i,j));}
assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).mosaic,s.mosaic);
assert.equal(solveMosaic(s),'success');assert.equal(s.coins,145);assert.equal(solveMosaic(s),'done');assert.equal(s.coins,145);assert(!swapMosaic(s,0,1));assert.equal(JSON.stringify(s.activeCase),active);
assert.deepEqual(normalizeSave({version:'2.6.0'}).mosaic,normalizeMosaic(null));
assert(!normalizeMosaic({begun:true,found:['key'],order:MOSAIC_TARGETS,solved:true}).solved);
console.log('PASS: all 24 arrangements, found objects and distractors, persistence, unique reward, active case unchanged.');
