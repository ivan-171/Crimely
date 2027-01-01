import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const art=readConst('CLOSURE_ART_363'),prior=readConst('HYPOTHESIS_ART_362');
assert.equal(Object.keys(art).length,3);assert.equal(new Set(Object.values(art)).size,3);
for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function closureToken('),src.indexOf('function renderResult('));
const {closureToken}=new Function('const CLOSURE_ART_363='+JSON.stringify(art)+';const HYPOTHESIS_ART_362='+JSON.stringify(prior)+';'+code+';return {closureToken}')();
for(const k of ['coins','medal','closed-file','wax-stamp']){let token=closureToken(k);assert(token.includes(art[k]||prior[k]));assert(token.includes('aria-hidden="true"'));assert(token.includes('alt=""'))}
assert.equal(closureToken('invalid'),'');
const result=src.slice(src.indexOf('function renderResult('),src.indexOf('function renderResult(')+6500);
assert(result.includes('ac.reward>0?'));assert(result.includes('<strong>+${ac.reward}</strong>'));assert(result.includes('<strong>${Math.min(100,save.solved)}/100</strong>'));assert(result.includes('Modo repetición'));
console.log('PASS 3 original reward models, 4 decorative tokens and unchanged reward/replay gating');
