import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {generateCase,storyCatalog,generateStoryCase} from './engine.js';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const art=readConst('CASE_INTERIORS_364'),more=readConst('CASE_INTERIORS_365'),rest=readConst('CASE_INTERIORS_366'),old=readConst('INTERIOR_3D_353'),station=readConst('STATION_3D_353');
assert.equal(Object.keys(art).length,4);assert.equal(new Set(Object.values(art)).size,4);
for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function caseInterior(name)'),src.indexOf('function renderMap(ac)'));
const {caseInterior,caseInteriorScene}=new Function('const esc=s=>s;const CASE_INTERIORS_364='+JSON.stringify(art)+';const CASE_INTERIORS_365='+JSON.stringify(more)+';const CASE_INTERIORS_366='+JSON.stringify(rest)+';const INTERIOR_3D_353='+JSON.stringify(old)+';const STATION_3D_353='+JSON.stringify(station)+';'+code+';return {caseInterior,caseInteriorScene}')();
const supported=['Ayuntamiento','Hotel Mirlo','Museo Local','Mercado Cubierto','Café Bellota','Archivo Municipal','Invernadero','Taller del Relojero','Estación',...Object.keys(more),...Object.keys(rest)];let places=0,illustrated=0;
for(const c of [...Array.from({length:500},(_,i)=>generateCase(36400+i,['quick','standard','long'][i%3])),...storyCatalog().map(e=>generateStoryCase(e.id)),...storyCatalog('rail').map(e=>generateStoryCase(e.id))]){
 const locs=new Set([c.scene,...c.suspects.flatMap(p=>Object.values(p.route))]);for(const l of locs){const html=caseInteriorScene(l);assert.equal(!!html,supported.includes(l));if(html){assert(html.includes('no añade pistas'));assert(html.includes(caseInterior(l)));illustrated++;}places++;}
}
assert.equal(caseInteriorScene('Lugar inexistente'),'');assert.equal(caseInteriorScene('__proto__'),'');assert.equal(supported.length,20);console.log('PASS '+places+' location sets, '+illustrated+' illustrated places, no clue or visitor state in artwork');
