import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync('game.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const rooms=readConst('INTERIOR_3D_353'),stations=readConst('STATION_3D_353');
assert.equal(Object.keys(rooms).length,10);assert.equal(Object.keys(stations).length,3);assert.equal(new Set([...Object.values(rooms),...Object.values(stations)]).size,13);
for(const v of [...Object.values(rooms),...Object.values(stations)])assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const roomCode=src.slice(src.indexOf('const INTERIOR_3D_353='),src.indexOf('function discoveryArt(')),stationCode=src.slice(src.indexOf('function stationInterior(stage)'),src.indexOf('\n}',src.indexOf('function stationInterior(stage)'))+2);
const {villageInterior,stationInterior}=new Function('const esc=s=>s;'+roomCode+stationCode+';return {villageInterior,stationInterior}')();
for(const id of ['cafe','post','archive','garden','clock']){
 const a=villageInterior({id,name:id,restored:false}),b=villageInterior({id,name:id,restored:true});assert(a.includes(rooms[id]));assert(b.includes(rooms[id+'-restored']));assert.notEqual(a,b);assert(a.includes('viewBox="0 0 640 315"'));assert(b.includes('village-night-shade'));
}
for(const id of ['archive','post']){assert.notEqual(villageInterior({id,name:id,restored:true,railRestored:true}),villageInterior({id,name:id,restored:true,railRestored:false}));}
for(let i=0;i<3;i++){let html=stationInterior(i);assert(html.includes(stations[i]));assert.equal(html.includes('station-steam-353'),i===2);assert.equal(html.includes('con tren histórico'),i===2)}
assert.equal(stationInterior(-1),stationInterior(0));console.log('PASS 13 original 3D images, five restored local states, three rail stages and unchanged map dimensions');
