import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {defaultSave,villageState} from './engine.js';
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const VISIT_ART_382=(\{[^\n]*\});/)[1]);
assert.deepEqual(Object.keys(art).sort(),['archive','portrait','post']);assert.equal(new Set(Object.values(art)).size,3);
for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function residentVisitModel('),src.indexOf('function visitResident('));
const model=new Function('villageState',code+';return residentVisitModel')(villageState);
const state=defaultSave(),before=JSON.stringify(state);let samples=0;
for(let h=0;h<24;h++){const current=villageState(state,h);for(const r of current.people){r.fixed=true;for(const p of current.places){const live=model(state,r,'village',p.id,h);assert.equal(live.context,r.place===p.id?'live':'memory');if(r.place===p.id){assert.equal(live.activity,r.activity);assert.equal(live.label,p.name);assert.equal(live.key,r.place==='station'&&current.phase==='night'?'station-night':p.id);}else assert.equal(live.key,'portrait');assert.equal(model(state,r,'home',p.id,h).context,'memory');samples+=2;}}assert.equal(model(state,{key:'foreign',fixed:false},'village','post',h).key,'portrait');}
assert.equal(JSON.stringify(state),before);assert(src.includes('modalReturn=rememberModalReturn(source||document.activeElement)'));assert(src.includes('visitResident(btn.dataset.id,btn)'));
console.log('PASS three original visit backgrounds, '+samples+' presence contexts, no save mutation or invented location; focus return pre-rerender');
