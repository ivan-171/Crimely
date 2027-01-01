import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {VILLAGE_FOOT,VILLAGE_STREETS_372,villageWalkPath,defaultSave,villageState} from './engine.js';
const src=readFileSync('game.js','utf8'),py=readFileSync('render_village_372.py','utf8'),css=readFileSync('styles.css','utf8');
const terrain=JSON.parse(src.match(/const VILLAGE_TERRAIN_372=(\{[^\n]*\});/)[1]);assert.equal(Object.keys(terrain).length,2);assert.notEqual(terrain.day,terrain.night);for(const uri of Object.values(terrain))assert.equal(Buffer.from(uri.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const seg=JSON.parse(py.match(/segments=(\[[^\n]*\])/)[1].replaceAll('(','[').replaceAll(')',']')),paved=(x,y)=>seg.some(([a,b,c,d])=>Math.min(a,c)-2.5<=x&&x<=Math.max(a,c)+2.5&&Math.min(b,d)-3.4<=y&&y<=Math.max(b,d)+3.4);
const blocked=[[10,64,28,84],[40,64,60,84],[72,64,90,84],[4,12,22,34],[28,12,46,34],[54,12,72,34],[78,12,96,34]];
const ids=Object.keys(VILLAGE_FOOT),s=defaultSave(),before=JSON.stringify(s);
let count=0,maxSegments=0;
function len(p){return p.slice(1).reduce((sum,v,i)=>sum+Math.abs(v[0]-p[i][0])+Math.abs(v[1]-p[i][1]),0);}
for(const a of ids)for(const b of ids){const path=villageWalkPath(a,b);assert.deepEqual(path[0],VILLAGE_FOOT[a]);assert.deepEqual(path.at(-1),VILLAGE_FOOT[b]);assert.equal(len(path),len(villageWalkPath(b,a)));maxSegments=Math.max(maxSegments,path.length-1);for(let i=1;i<path.length;i++){
 const [x,y]=path[i-1],[u,v]=path[i];assert(x===u||y===v);const n=Math.ceil(Math.hypot(u-x,v-y)*4);
 for(let j=0;j<=n;j++){const px=x+(u-x)*j/n,py=y+(v-y)*j/n;assert(paved(px,py));assert(!blocked.some(([a,b,c,d])=>px>a&&px<c&&py>b&&py<d));assert(Math.hypot((px-50)*.16,(py-49.5)*.11)>.48);count++;}
}}
for(const id of ['garden','office','clock'])assert.equal(VILLAGE_FOOT[id][1],87);
for(let h=0;h<24;h++)assert.equal(villageState(s,h).places.length,6);assert.equal(JSON.stringify(s),before);
assert.match(src,/villageMapArt372\(state.phase\)/);assert.match(css,/terrain-372\{filter:none\}/);
console.log('PASS '+count+' route samples, 49 connections, '+maxSegments+' longest turn count, building footprint avoidance, no state changes, 2 original renders and front doors');
