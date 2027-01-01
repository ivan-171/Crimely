import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {FESTIVAL_CARDS,festivalCardForDay} from './engine.js';
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const POSTCARD_ART_381=(\{[^\n]*\});/)[1]);
assert.deepEqual(Object.keys(art).sort(),FESTIVAL_CARDS.map(e=>e.id).sort());assert.equal(new Set(Object.values(art)).size,7);
for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function festivalCardArt('),src.indexOf('function festivalPanel('));
const {festivalCardArt,festivalNextCard}=new Function('POSTCARD_ART_381','esc','festivalCardForDay',code+';return {festivalCardArt,festivalNextCard}')(art,s=>s,festivalCardForDay);
for(const card of FESTIVAL_CARDS){const h=festivalCardArt(card);assert(h.includes(art[card.id])&&h.includes(card.name));}
const ids=FESTIVAL_CARDS.map(e=>e.id);
for(let w=0;w<7;w++)for(let m=0;m<128;m++){const d=new Date(Date.UTC(2027,0,1+w)).toISOString().slice(0,10),owned=ids.filter((x,i)=>m&(1<<i)),before=JSON.stringify(owned);let expected=null;for(let i=0;i<7;i++){const date=new Date(Date.parse(d+'T00:00:00Z')+86400000*i).toISOString().slice(0,10);if(!owned.includes(festivalCardForDay(date).id)){expected=i;break;}}assert.equal(festivalNextCard(owned,d),expected);assert.equal(JSON.stringify(owned),before);}
console.log('PASS seven distinct postcards and 896 weekly collection states, no save or reward mutation');
