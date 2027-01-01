import assert from 'node:assert/strict';import {defaultSave,normalizeSave,storyCatalog,generateStoryCase,completeStory,collectDiscovery,discoveryList,collectionMemories} from './engine.js';
let s=defaultSave();s.coins=430;s.reputation=330;const old=JSON.stringify(s),id='museum-card';
assert(!collectDiscovery(s,id,'museum'));assert.equal(JSON.stringify(s),old);assert.equal(discoveryList(s).length,11);
for(let [i,e] of storyCatalog('museum').entries()){assert(completeStory(s,{caseData:generateStoryCase(e.id),solved:true,reward:110,finishedAt:i+1}));assert.equal(discoveryList(s,'museum')[0].available,i===2);assert.equal(collectionMemories(s).find(x=>x.kind==='museum').done,i===2);}
assert(!collectDiscovery(s,id,'archive'));assert(collectDiscovery(s,id,'museum'));assert(!collectDiscovery(s,id,'museum'));let loaded=normalizeSave(s);assert.deepEqual(loaded.discoveries,[id]);assert.equal(loaded.coins,430);assert.equal(loaded.reputation,330);assert(!collectDiscovery(loaded,id,'museum'));
assert.deepEqual(normalizeSave({discoveries:[id]}).discoveries,[]);
console.log('PASS museum keepsake gated, exact location, no duplicate, preserved coins and reputation, collection milestone, old save protection');
