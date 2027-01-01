import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {villageScene} from './engine.js';
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const CHAT_ART_378=(\{[^\n]*\});/)[1]);
assert.equal(Object.keys(art).length,5);assert.equal(new Set(Object.values(art)).size,5);
for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function villageChatArt('),src.indexOf('function renderVillageChat('));
const fn=new Function('CHAT_ART_378','villageSprite','esc',code+';return {villageChatArt,villageChatCast}')(art,r=>'ACTOR:'+r.name,s=>s);
let scenes=0,lines=0;const keys=new Set();
for(const date of ['2026-12-30','2026-12-31','2027-01-01'])for(let h=0;h<24;h++)for(const place of ['station','cafe','garden','clock']){
 const scene=villageScene({},place,h,date);if(!scene)continue;scenes++;
 const key=place==='station'&&scene.phase==='night'?'station-night':place;keys.add(key);
 for(const line of scene.lines){const html=fn.villageChatCast(scene,scene.people.map(name=>({name})),line.speaker);assert(html.includes(art[key]));assert.equal((html.match(/class="speaking"/g)||[]).length,1);for(const n of scene.people)assert(html.includes('ACTOR:'+n));assert.equal((html.match(/ACTOR:/g)||[]).length,scene.people.length);assert.equal(html,fn.villageChatCast({...scene,lines:[{speaker:'unknown',text:'not a clue'}],reply:'changed'},scene.people.map(name=>({name})),line.speaker));lines++;}
 const closed=fn.villageChatCast(scene,scene.people.map(name=>({name})), '');assert(!closed.includes('class="speaking"'));
}
assert.equal(keys.size,5);console.log('PASS '+scenes+' live scene snapshots, '+lines+' speaker stages, 5 unique original locations and exact cast; no change to scene facts');
