import assert from 'node:assert/strict';import {VILLAGE_FOOT,villageWalkPath,defaultSave,villageState} from './engine.js';
const ids=Object.keys(VILLAGE_FOOT);assert.equal(ids.length,7);
for(const a of ids)for(const b of ids){const path=villageWalkPath(a,b);assert.deepEqual(path[0],VILLAGE_FOOT[a]);assert.deepEqual(path.at(-1),VILLAGE_FOOT[b]);assert(path.length<=8);for(let i=1;i<path.length;i++){assert(path[i].every(n=>Number.isFinite(n)&&n>=0&&n<=100));assert(path[i][0]===path[i-1][0]||path[i][1]===path[i-1][1]);if(path[i][1]!==path[i-1][1])assert([6,36,37,63,94].includes(path[i][0]));}}
assert.deepEqual(villageWalkPath('invalid','office'),[]);assert.deepEqual(villageWalkPath('office','invalid'),[]);assert.deepEqual(villageWalkPath('office','office'),[[50,87]]);
let save=defaultSave(),before=JSON.stringify(save);for(let h=0;h<24;h++){const map=villageState(save,h);for(const r of map.people)assert(ids.includes(r.place));}assert.equal(JSON.stringify(save),before);
console.log('PASS walking path: 49 valid pairs, axis-aligned street paths, fountain bypass, no invalid routes, no state/reward changes.');
