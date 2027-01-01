import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {generateCase,storyCatalog,generateStoryCase} from './engine.js';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const more=readConst('CASE_INTERIORS_365'),old=readConst('CASE_INTERIORS_364'),rest=readConst('CASE_INTERIORS_366'),reused=readConst('INTERIOR_3D_353'),station=readConst('STATION_3D_353');
assert.deepEqual(Object.keys(more).sort(),['Biblioteca','Casa del Lago','Galería','Teatro']);
assert.equal(new Set([...Object.values(more),...Object.values(old)]).size,8);
for(const v of Object.values(more)){assert(v.startsWith('data:image/webp;base64,'));assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');}
const code=src.slice(src.indexOf('function caseInterior(name)'),src.indexOf('function renderMap(ac)'));
const {caseInterior,caseInteriorScene}=new Function('const esc=s=>s;const CASE_INTERIORS_364='+JSON.stringify(old)+';const CASE_INTERIORS_365='+JSON.stringify(more)+';const CASE_INTERIORS_366='+JSON.stringify(rest)+';const INTERIOR_3D_353='+JSON.stringify(reused)+';const STATION_3D_353='+JSON.stringify(station)+';'+code+';return {caseInterior,caseInteriorScene}')();
for(const [name,img] of Object.entries(more)){assert.equal(caseInterior(name),img);assert(caseInteriorScene(name).includes('no añade pistas'));assert(caseInteriorScene(name).includes(name))}
for(const [name,img] of Object.entries(old))assert.equal(caseInterior(name),img);
for(const invalid of ['__proto__','constructor','Lugar inexistente','',null])assert.equal(caseInteriorScene(invalid),'');
let locs=0,n=0;for(const c of [...Array.from({length:650},(_,i)=>generateCase(36500+i,['quick','standard','long'][i%3])),...storyCatalog().map(e=>generateStoryCase(e.id)),...storyCatalog('rail').map(e=>generateStoryCase(e.id))]){
 const locations=new Set([c.scene,...c.suspects.flatMap(p=>Object.values(p.route))]);for(const l of locations){const v=caseInteriorScene(l);assert.equal(v,caseInteriorScene(l,{caseData:c,culpritId:'fake'}));assert(!v.includes('matchedIds'));if(Object.hasOwn(more,l)){assert(v.includes(more[l]));n++}locs++;}
}
console.log('PASS 4 new interiors, '+n+' new-illustrated locations in '+locs+' sets; source only visible name; original assets unchanged');
