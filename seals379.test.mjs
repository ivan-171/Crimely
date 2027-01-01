import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {ERRANDS,errandState,normalizeErrands} from './engine.js';
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const SEAL_ART_379=(\{[^\n]*\});/)[1]);
assert.deepEqual(ERRANDS.map(e=>e.id),['post','seeds','clock']);
assert.equal(Object.keys(art).length,11);for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
assert.equal(new Set(Object.values(art)).size,11);
const code=src.slice(src.indexOf('function errandSealMask('),src.indexOf('function errandCount('));
const {errandSealMask,errandSealArt,officeErrandSeals}=new Function('ERRANDS','errandState','SEAL_ART_379',code+';return {errandSealMask,errandSealArt,officeErrandSeals}')(ERRANDS,errandState,art);
for(let i=0;i<8;i++){const errands=normalizeErrands(Object.fromEntries(ERRANDS.filter((e,j)=>i&(1<<j)).map(e=>[e.id,{done:true,seen:e.clues.map(c=>c.name),draft:e.solution}])));const state={errands,coins:100},before=JSON.stringify(state);assert.equal(errandSealMask(state),i);assert(officeErrandSeals(state).includes(art['frame-'+i]));assert.equal(JSON.stringify(state),before);}
for(const e of ERRANDS){assert(errandSealArt(e.id).includes(art[e.id]));assert.equal(errandSealMask({errands:normalizeErrands({[e.id]:{done:true,seen:[],draft:[]}})}),0);}
assert(src.includes('officeErrandSeals(save)'));assert(src.includes('r.done?errandSealArt(x.id)'));assert(src.includes('m.done?errandSealArt(m.id)'));console.log('PASS all eight seal frame states, three earned medallions, no changes to saves or rewards');
