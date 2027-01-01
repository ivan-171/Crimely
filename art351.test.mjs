import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const rooms=readConst('ROOM_ART_351'),decor=readConst('DECOR_ART_351');
assert.deepEqual(Object.keys(rooms),['room-day','room-night','chair-day','chair-night']);
assert.deepEqual(Object.keys(decor),['plant','catbed','lamp','bookcase','teaset','rug','typewriter','window','fireplace','clock']);
assert.equal(new Set(Object.values({...rooms,...decor})).size,14);
for(const v of Object.values({...rooms,...decor})){assert(v.startsWith('data:image/webp;base64,'));assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP')}
const roomCode=src.slice(src.indexOf('const ROOM_ART_351='),src.indexOf('function inspectDecor(id)'));
const room=new Function('const save={}; const officeWelcomeStep=()=>"return";const officeVisitor=()=>"";const festivalUnlocked=()=>false;const errandCount=()=>0;const officeErrandSeals=()=>"";const officeArchiveArt=()=>"";const esc=x=>x;'+roomCode+';return officeRoom')();
const empty=room([]);assert(empty.includes(rooms['room-day']));assert(empty.includes(rooms['room-night']));assert(!empty.includes('data-decor-art='));
for(const id of Object.keys(decor)){const html=room([{id,name:id}]);assert(html.includes('Examinar '+id));assert(html.includes(id==='window'?'rain-glass':'data-decor-art="'+id+'"'));if(id!=='window')assert(html.includes(decor[id]));assert(html.includes('1/6 objetos'))}
const html=room([{id:'rug',name:'Alfombra'}]);assert(html.indexOf('data-decor-art="rug"')<html.indexOf(rooms['chair-day']));
for(const label of ['Tablón: abrir archivo','Archivador de la Gaceta','Salir al pueblo','Abrir un expediente nuevo'])assert(empty.includes(label));
console.log('PASS office 3D: four image layers, ten distinct props, purchases, rain, rug/chair layering and unchanged navigation');
