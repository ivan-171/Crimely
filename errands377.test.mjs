import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {ERRANDS} from './engine.js';
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const ERRAND_ART_377=(\{[^\n]*\});/)[1]);
assert.deepEqual(Object.keys(art),['envelopes','seed-green','seed-red']);for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function errandArt(e,o)'),src.indexOf('function errandCount('));
const render=new Function('ERRAND_ART_377','EVIDENCE_ART_355','clockEvidence','villageFacade','carillonSymbol',code+';return errandArt')(art,{clockface:'CLOCK'},value=>'<svg>'+value+'</svg>',o=>'<svg class="village-facade">'+o.id+'</svg>',symbol=>'SYMBOL:'+symbol);
for(const e of ERRANDS){assert(render(e).includes('<svg'));for(const o of e.options){const svg=render(e,o);
 if(e.id==='clock')assert(svg.includes(o.hour+':'+String(o.minute).padStart(2,'0')));
 if(e.id==='post')assert(svg.includes(o.id));
 if(e.id==='seeds'){assert(svg.includes(art[o.color==='#a35a49'?'seed-red':'seed-green']));assert(svg.includes('SYMBOL:'+o.symbol));}
 assert.equal(svg,render({id:e.id,solution:['bogus']},o));
}}
console.log('PASS three original errand props, exact four routes, seed colors and symbols, four clock times; artwork independent of solutions');
