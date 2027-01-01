import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {generateCase,observationFields,storyCatalog,generateStoryCase} from './engine.js';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const art=readConst('EVIDENCE_ART_355');assert.equal(Object.keys(art).length,23);assert.equal(new Set(Object.values(art)).size,23);
for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+1));
const {evidenceArt,clueIllustration,traceEvidence,observationArt,clockEvidence}=new Function('const esc=s=>s;const VILLAGE_ART_350='+JSON.stringify(readConst('VILLAGE_ART_350'))+';const CASE_PLACES_356='+JSON.stringify(readConst('CASE_PLACES_356'))+';'+slice('const EVIDENCE_ART_355=','function residentCount')+slice('function clueIllustration','function inspectClue')+slice('function placeArt','let mapTime')+slice('function clockEvidence','function inspectionVisual')+';return {evidenceArt,clueIllustration,traceEvidence,observationArt,clockEvidence}')();
assert(evidenceArt(false).includes(art.envelope));assert(evidenceArt(true).includes(art.opened));
assert(traceEvidence('pintura azul').includes(art.paint));assert(traceEvidence('harina fina').includes(art.flour));assert(traceEvidence('unknown').includes(art.sample));
assert(observationArt({kind:'access',value:'llave de servicio'},true).includes(art.keyonly));assert(observationArt({kind:'access',value:'pase del ayuntamiento'},true).includes(art.pass));
for(let h=0;h<24;h++)for(let m=0;m<60;m++){let t=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');let v=clockEvidence(t);assert(v.includes('rotate('+(h%12*30+m*.5)+' 70 50)'));assert(v.includes('rotate('+(m*6)+' 70 50)'));assert(v.includes(art.clockface))}
const cases=[...Array.from({length:300},(_,i)=>generateCase(35500+i,['quick','normal','long'][i%3])),...storyCatalog().map(e=>generateStoryCase(e.id)),...storyCatalog('rail').map(e=>generateStoryCase(e.id))];
let count=0;for(const c of cases){for(const cl of c.clues){const before=clueIllustration(cl);assert.equal(before,clueIllustration({...cl,matchedIds:['fake'],culpritId:'fake'}));for(const f of observationFields(cl)){let u=observationArt(f,false),v=observationArt(f,true);assert(u.includes(art.document));assert(v.includes('<svg'));assert.equal(u,observationArt({...f,value:'secret synthetic changed'},false));count++}}}
console.log('PASS 23 original evidence assets, 1,440 exact clock times, '+count+' report fields, unseen values concealed and hidden matches irrelevant');
