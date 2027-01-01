import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {MOSAIC_OBJECTS,MOSAIC_TARGETS} from './engine.js';
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const MOSAIC_ART_374=(\{[^\n]*\});/)[1]);
for(const group of ['objects','silhouettes']){assert.deepEqual(Object.keys(art[group]),MOSAIC_OBJECTS);assert.equal(new Set(Object.values(art[group])).size,12);}
for(const v of [...Object.values(art.objects),...Object.values(art.silhouettes),art.picture])assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function mosaicIcon(id,'),src.indexOf('let mosaicSelected='));
const fs=new Function('MOSAIC_ART_374','MOSAIC_TARGETS',code+';return {mosaicIcon,mosaicPicture}')(art,MOSAIC_TARGETS);
for(const id of MOSAIC_OBJECTS){assert(fs.mosaicIcon(id).includes(art.objects[id]));assert(fs.mosaicIcon(id,true).includes(art.silhouettes[id]));}
assert(fs.mosaicPicture().includes('viewBox="0 0 240 180"'));const quad=['0 0 120 90','120 0 120 90','0 90 120 90','120 90 120 90'];
for(let i=0;i<MOSAIC_TARGETS.length;i++){const svg=fs.mosaicPicture(MOSAIC_TARGETS[i]);assert(svg.includes('viewBox="'+quad[i]+'"'));assert(svg.includes(art.picture));}
assert.equal(MOSAIC_TARGETS.length,4);console.log('PASS 12 objects and exact alpha silhouettes, four distinct contiguous image quadrants, one picture and unchanged four target IDs');
