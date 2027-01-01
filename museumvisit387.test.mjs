import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
import {storyCatalog,defaultSave,normalizeSave,completeStory,generateStoryCase,villageWalkPath,VILLAGE_FOOT} from './engine.js';
const g=readFileSync('game.js','utf8'),code=g.slice(g.indexOf('const MUSEUM_EXHIBITS_387='),g.indexOf('function museumVillageLink387'));
const c=vm.createContext({storyCatalog});vm.runInContext(code+'\nthis.state=museumVisitState387;',c);
let n=0;for(let mask=0;mask<8;mask++){let s=defaultSave();for(const [i,e] of storyCatalog('museum').entries())if(mask&(1<<i))s.storySolved[e.id]={solvedAt:i+1,reward:110};s=normalizeSave(s);const before=JSON.stringify(s),m=c.state(s);assert.equal(m.done,Object.keys(s.storySolved).length);assert.equal(m.open,mask===7);assert.equal(m.exhibits.length,m.open?3:0);assert.equal(JSON.stringify(s),before);n++;}
for(const from of Object.keys(VILLAGE_FOOT)){const path=villageWalkPath(from,'archive');assert.deepEqual(path[0],VILLAGE_FOOT[from]);assert.deepEqual(path.at(-1),VILLAGE_FOOT.archive);n++;}
assert(g.includes("villageGo('museum','museum')"));assert(g.includes("route==='museum-visit')renderMuseumVisit387()"));
let actions=g.slice(g.indexOf("else if(a==='museum-walk')"),g.indexOf("else if(a==='village-enter')"));const readOnly=actions.replace(/else if\(a==='museum-(?:collect|label-solve)'\)\{[^\n]*\n/g,'');assert(!readOnly.includes('persist('));assert(actions.includes('museumVisitState387(save).exhibits.some'));
console.log('PASS '+n+' museum visit state/path checks, three gated exhibits, no save mutation');
