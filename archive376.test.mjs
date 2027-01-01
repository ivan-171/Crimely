import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {collectionSummary,generateNewspaper,generateSequence,newspaperState,sequenceState} from './engine.js';
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const ARCHIVE_ART_376=(\[[^\n]*\]);/)[1]);
assert.equal(art.length,5);assert.equal(new Set(art).size,5);for(const v of art)assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const block=src.slice(src.indexOf('function archiveVolumeArt('),src.indexOf('function collectionCover('));
const fac=new Function('ARCHIVE_ART_376','collectionSummary','generateNewspaper','generateSequence','newspaperState','sequenceState','newspaperArt','sequenceIcon','esc',block+';return {archiveVolumeArt,collectionToday}')(art,collectionSummary,generateNewspaper,generateSequence,newspaperState,sequenceState,()=>'',()=>'',s=>s);
for(let count=0;count<=16;count++){
 const save={newspaper:{},paperSequences:{}};const complete=(day)=>{const a=generateNewspaper(day),b=generateSequence(day);save.newspaper[day]={solved:true,chosen:a.target,seen:a.clues.map(x=>x.id),excluded:[]};save.paperSequences[day]={solved:true,order:b.target,seen:b.clues.map(x=>x.id)};};for(let i=1;i<=count;i++){const day='2026-12-'+String(i).padStart(2,'0');complete(day);}
 const sum=collectionSummary(save,'2027-01-01'),n=[1,3,7,15].filter(x=>count>=x).length;assert.equal(sum.volumes,n);assert(fac.archiveVolumeArt(n).includes(art[n]));
 const today='2027-01-01',before=JSON.stringify(save);let html=fac.collectionToday(save,today);assert(html.includes('0/2 resueltos'));assert(html.includes('La maleta sin dueño'));assert(html.includes('La ruta de la mañana'));assert.equal(JSON.stringify(save),before);
 complete(today);html=fac.collectionToday(save,today);assert(html.includes('2/2 resueltos'));assert.equal((html.match(/Resuelto · revisar/g)||[]).length,2);
}
assert(src.includes('collectionToday(save,today)'));console.log('PASS five original cabinet states, 17 milestone counts and daily shortcuts with no mutations or double rewards');
