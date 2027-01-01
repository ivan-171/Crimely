import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {generateCase,storyCatalog,generateStoryCase} from './engine.js';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const base=readConst('CASE_INTERIORS_364'),more=readConst('CASE_INTERIORS_365'),rest=readConst('CASE_INTERIORS_366'),reused=readConst('INTERIOR_3D_353'),station=readConst('STATION_3D_353');
assert.equal(Object.keys(rest).length,7);assert.equal(new Set([...Object.values(base),...Object.values(more),...Object.values(rest)]).size,15);
assert.deepEqual(Object.keys(rest).sort(),['Jardín de Invierno','Panadería','Parque de los Sauces','Plaza del Reloj','Puente Viejo','Salón de Té','Tienda de Antigüedades'].sort());
for(const v of Object.values(rest))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function caseInterior(name)'),src.indexOf('function renderMap(ac)'));
const {caseInterior,caseInteriorScene}=new Function('const esc=s=>s;const CASE_INTERIORS_364='+JSON.stringify(base)+';const CASE_INTERIORS_365='+JSON.stringify(more)+';const CASE_INTERIORS_366='+JSON.stringify(rest)+';const INTERIOR_3D_353='+JSON.stringify(reused)+';const STATION_3D_353='+JSON.stringify(station)+';'+code+';return {caseInterior,caseInteriorScene}')();
let scenes=0,locations=0;let locSet=new Set();
for(const c of [...Array.from({length:1000},(_,i)=>generateCase(36600+i,['quick','standard','long'][i%3])),...storyCatalog().map(e=>generateStoryCase(e.id)),...storyCatalog('rail').map(e=>generateStoryCase(e.id))]){
 assert(caseInteriorScene(c.scene));scenes++;
 for(const l of new Set(c.suspects.flatMap(p=>Object.values(p.route)))){locSet.add(l);const html=caseInteriorScene(l);assert(html);assert(html.includes('no añade pistas'));locations++}
}
assert.equal(locSet.size,20);
for(const [k,v] of Object.entries({...base,...more,...rest}))assert.equal(caseInterior(k),v);
for(const invalid of ['constructor','__proto__','Lugar inexistente','',null])assert.equal(caseInteriorScene(invalid),'');
console.log('PASS all '+locSet.size+' places, '+scenes+' incident scenes and '+locations+' verified route-place sets illustrated; no changes to clues or occupants');
