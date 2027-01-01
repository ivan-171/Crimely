import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync('game.js','utf8'),css=readFileSync('styles.css','utf8');
const models=JSON.parse(src.match(/const PANORAMA_359=(\{[^\n]*\});/)[1]);assert.equal(Object.keys(models).length,3);assert.equal(new Set(Object.values(models)).size,3);
for(const data of Object.values(models)){assert(data.startsWith('data:image/webp;base64,'));assert.equal(Buffer.from(data.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');}
assert(src.includes('PANORAMA_359.day'));assert(src.includes('PANORAMA_359.night'));assert(src.includes('PANORAMA_359.festival'));assert.match(css,/data-day-phase=night\] \.town-panorama \.panorama-day\{display:none\}/);assert.match(css,/data-day-phase=night\] \.town-panorama\{filter:none\}/);
console.log('PASS three unique original panorama images and live CSS phase switching');
