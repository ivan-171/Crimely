import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {defaultSave,normalizeSave,storyCatalog,villageState,villageScene,recordVillageScene,normalizeVillageMemories,contextualResidentLine} from './engine.js';
let n=0;
for(let mask=0;mask<8;mask++){let s=defaultSave();for(let [i,e] of storyCatalog('evening').entries())if(mask&(1<<i))s.storySolved[e.id]={solvedAt:i+1,reward:110};s=normalizeSave(s);const b=JSON.stringify(s);
 for(let h=0;h<24;h++){
  const t=villageState(s,h);assert.equal(!!t.welcomeReady,mask===7);assert.equal(t.people.length,7);assert.equal(new Set(t.people.map(r=>r.key)).size,7);
  const scene=villageScene(s,'station',h,'2027-01-01');
  if(t.phase==='night'){assert.equal(scene.variant,mask===7?3:0);assert.equal(scene.title,mask===7?'Las luces de bienvenida':'La última luz');assert.equal(t.people.find(x=>x.name==='Nora Vale').activity.includes('bienvenida'),mask===7);}
  else if(scene)assert.notEqual(scene.variant,3);
  assert.equal(t.places.reduce((a,p)=>a+p.people.length,0),7);n++;
 }assert.equal(JSON.stringify(s),b);
}
const s=defaultSave();for(let [i,e] of storyCatalog('evening').entries())s.storySolved[e.id]={solvedAt:i+1,reward:110};
const scene=villageScene(s,'station',21,'2027-01-01');assert(recordVillageScene(s,scene,'join'));assert(!recordVillageScene(s,scene,'listen'));assert.equal(normalizeVillageMemories(s.villageMemories).length,1);assert.equal(normalizeSave(s).villageMemories[0].key,'station-night:3');assert.equal(s.coins,100);assert.equal(s.reputation,0);
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const WELCOME_DECOR_395=(\{[^\n]*\});/)[1]);assert.equal(Object.keys(art).length,2);assert.notEqual(art.day,art.night);for(const uri of Object.values(art))assert.equal(Buffer.from(uri.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
assert(src.includes('welcomeMapArt395(state)'));assert(src.includes('La guirnalda de bienvenida ya está colocada.'));
console.log('PASS '+n+' story/time combinations, actual NPC activities, one remembered scene, two original decorations, no extra reward');
