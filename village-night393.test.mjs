import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {defaultSave,normalizeSave,villageState,storyCatalog} from './engine.js';
const g=readFileSync('game.js','utf8'),art=JSON.parse(g.match(/const VILLAGE_NIGHT_393=(\{[^\n]*\});/)[1]);
assert.equal(Object.keys(art).length,16);assert.equal(new Set(Object.values(art)).size,16);
for(const uri of Object.values(art))assert.equal(Buffer.from(uri.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const select=new Function(g.slice(g.indexOf('function nightFacadeKey393'),g.indexOf('function villageFacade'))+';return nightFacadeKey393')();
let checked=0;
for(let mask=0;mask<8;mask++){let s=defaultSave();for(let [i,e] of storyCatalog('museum').entries())if(mask&(1<<i))s.storySolved[e.id]={solvedAt:i+1,reward:110};s=normalizeSave(s);const before=JSON.stringify(s);
 for(let h=0;h<24;h++){const state=villageState(s,h),p=[...state.places,{id:'museum',people:state.museumPeople||[]},{id:'office',people:[]}];
  for(const actual of p)for(const position of ['office','museum']){const k=select(actual,state.phase,position);if(state.phase==='night'){assert(art[k]);assert.equal(k.endsWith('_lit'),actual.id==='office'?position==='office':actual.people.length>0);}else assert.equal(k,null);checked++;}
 }assert.equal(JSON.stringify(s),before);
}
assert(g.includes('villageFacade(x,state.phase,villageLast)'));assert(g.includes('Las luces indican dónde hay alguien.'));
console.log('PASS '+checked+' night facade selections by actual occupancy, 16 original renders, no state mutation, daytime unchanged');
