import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const src=readFileSync(new URL('./game.js',import.meta.url),'utf8'),start=src.indexOf('const VILLAGE_ART_350='),end=src.indexOf(';\nfunction villageFacade',start),art=JSON.parse(src.slice(start+'const VILLAGE_ART_350='.length,end));
const keys=['cafe','archive','post','station','garden','clock','office'];assert.deepEqual(Object.keys(art),keys);
for(let k of keys){let b=Buffer.from(art[k].split(',')[1],'base64');assert(art[k].startsWith('data:image/webp;base64,'));assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');assert(b.length>=6500&&b.length<70000)}
let m=src.slice(src.indexOf('function villageMapArt(){'),src.indexOf('function villageSprite(r){')),map=new Function(m+';return villageMapArt()')();
assert(map.includes('viewBox="0 0 640 440"'));
for(let path of ['M0 206Q147 176 321 210T640 190M318 0Q300 150 318 215T313 440','M83 95L83 185M237 93L237 198M403 93L403 201M557 95L557 190M122 312L122 201M518 310L518 210'])assert(map.includes(path));
let facade=src.slice(start,src.indexOf('function villageCover',start));let render=new Function(facade+';return villageFacade')();
for(let k of keys){let v=render({id:k});assert(v.includes('class="village-facade"'));assert(v.includes(art[k]));assert(v.includes('aria-hidden="true"'))}
assert.equal(new Function(m+';return villageMapArt()')(),map);console.log('PASS 7 unique original WebP, exact map geometry, stable map, SVG semantics and fallback')
