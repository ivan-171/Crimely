import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {generateCase,storyCatalog,generateStoryCase} from './engine.js';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const newArt=readConst('HYPOTHESIS_ART_362');const oldArt=readConst('EVIDENCE_ART_355');
assert.equal(Object.keys(newArt).length,6);assert.equal(new Set(Object.values(newArt)).size,6);
for(const v of Object.values(newArt))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function hypothesisCategory('),src.indexOf('function renderDeductionNotebook'));
const {hypothesisCategory,hypothesisIcon}=new Function('const HYPOTHESIS_ART_362='+JSON.stringify(newArt)+';const EVIDENCE_ART_355='+JSON.stringify(oldArt)+';'+code+';return {hypothesisCategory,hypothesisIcon}')();
let count=0;const keys=new Set();
for(const c of [...Array.from({length:360},(_,i)=>generateCase(36200+i,['quick','standard','long'][i%3])),...storyCatalog().map(e=>generateStoryCase(e.id)),...storyCatalog('rail').map(e=>generateStoryCase(e.id))]){
 for(const [type,opts] of [['method',c.methodOptions],['motive',c.motiveOptions]])for(const v of opts){const key=hypothesisCategory(v);keys.add(key);const icon=hypothesisIcon(type,v);assert(icon.includes(newArt[key]||oldArt[key]));assert(icon.includes('aria-hidden="true"'));assert.equal(icon,hypothesisIcon('other',v));count++;}
}
for(const [v,k] of Object.entries({'acceso':'keyonly','paquete':'object','dinero':'coins','concurso':'trophy','amistad':'heart','herramienta':'technical','distracción':'bell','corte':'lamp','secreto':'lock','otro':'document'}))assert.equal(hypothesisCategory(v),k);
assert.equal(Object.values(newArt).length+4,10);console.log('PASS '+count+' theory illustrations across generated and story cases; '+keys.size+' categories encountered, rendering depends only on candidate wording');
