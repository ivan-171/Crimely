import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {VILLAGE_FOOT,villageWalkPath} from './engine.js';
const src=readFileSync('game.js','utf8'),css=readFileSync('styles.css','utf8');
const timing=new Function(src.slice(src.indexOf('function villageWalkTiming'),src.indexOf('function villageGo'))+';return villageWalkTiming')();
let checked=0;
for(const a of Object.keys(VILLAGE_FOOT))for(const b of Object.keys(VILLAGE_FOOT))for(const [w,h] of [[300,300],[302,194],[760,490]]){
 const pts=villageWalkPath(a,b),t=timing(pts,w,h);if(a===b||pts.length<2){assert(t.duration===0||t.frames.length>=2);continue}
 assert(t.duration>=520&&t.duration<=1350);
 assert.equal(t.frames[0].offset,0);assert(Math.abs(t.frames.at(-1).offset-1)<1e-10);
 assert(t.frames.every((f,i)=>!i||f.offset>t.frames[i-1].offset));assert.equal(t.frames[0].left,pts[0][0]+'%');assert.equal(t.frames.at(-1).top,pts.at(-1)[1]+'%');
 assert(t.segments.every((s,i)=>['up','down','left','right'].includes(s.direction)&&(!i||s.delay>=t.segments[i-1].delay)&&s.delay<t.duration));checked++;
}
assert.deepEqual(timing([[2,3],[2,3]]),{frames:[],segments:[],duration:0});
assert.deepEqual(timing([[0,0],[0,2],[3,2],[3,0],[0,0]]).segments.map(s=>s.direction),['down','right','up','left']);
const atlas=JSON.parse(src.match(/const WALK_ATLAS_357=("[^"]+");/)[1]);assert.equal(Buffer.from(atlas.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
assert(css.includes('background-size:400% 400%'));assert(css.includes('walker-frames-357'));assert(src.includes('save.settings.reducedMotion||window.matchMedia'));assert(src.includes('token===villageWalkToken&&route===\'village\'&&walker.isConnected'));
console.log('PASS '+checked+' routes at three viewports, cardinal direction, bounded travel time, reduced-motion bypass and stale-walk guard');
