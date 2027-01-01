import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const figures=readConst('RESIDENT_3D_352'),faces=readConst('PORTRAIT_3D_352');
assert.equal(Object.keys(figures).length,8);assert.equal(Object.keys(faces).length,20);assert.equal(new Set(Object.values(faces)).size,20);
for(const v of Object.values({...figures,...faces}))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const part=src.slice(src.indexOf('const RESIDENT_3D_352='),src.indexOf('function evidenceArt('));
const {portrait,residentPortraitKey}=new Function(part+';return {portrait,residentPortraitKey}')();
for(const name of Object.keys(figures)){assert.equal(residentPortraitKey(name),name);assert(portrait({name}).includes(faces[name]));}
for(let i=0;i<1000;i++){const name='Guest '+i;const key=residentPortraitKey(name);assert(key in faces);assert.equal(portrait({name,culprit:true,role:'suspect',evidence:'red'}),portrait({name,culprit:false,role:'lawyer',evidence:'blue'}));}
assert(src.includes('RESIDENT_3D_352.Detective'));assert(src.includes('const rendered=RESIDENT_3D_352[r.name]'));
console.log('PASS 8 resident models and 20 distinct portraits, 1,000 identities, no case clue or culprit dependence');
const five=['Harriet Wren','Walter Alder','Jasper Graves','Rose Quill','Freddie Moon'];assert.equal(new Set(five.map(n=>residentPortraitKey(n,five))).size,5);
for(let i=0;i<1000;i++){const cast=Array.from({length:5},(_,j)=>'Guest '+(i*5+j));const ids=cast.map(n=>residentPortraitKey(n,cast));assert.equal(new Set(ids).size,5);assert.deepEqual(ids,cast.map(n=>residentPortraitKey(n,[...cast].reverse())))}
console.log('PASS 1,000 five-person casts have unique, order-independent portrait allocations');
