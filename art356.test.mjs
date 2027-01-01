import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {generateCase,storyCatalog,generateStoryCase} from './engine.js';
const src=readFileSync('game.js','utf8'),engine=readFileSync('engine.js','utf8');
const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const art=readConst('CASE_PLACES_356'),previous=readConst('VILLAGE_ART_350');assert.equal(Object.keys(art).length,15);assert.equal(new Set(Object.values(art)).size,15);
const names=JSON.parse(engine.match(/const LOCATIONS = (\[[^\n]*\]);/)[1].replace(/'/g,'"'));
const placeArt=new Function('const CASE_PLACES_356='+JSON.stringify(art)+';const VILLAGE_ART_350='+JSON.stringify(previous)+';'+src.slice(src.indexOf('function placeArt'),src.indexOf('let mapTime'))+';return placeArt')();
const refs=new Set;
for(const n of names){let a=placeArt(n),b=placeArt(n,true);assert(a.includes('data:image/webp;base64,'));assert.strictEqual(a.match(/href="([^"]+)"/)[1],b.match(/href="([^"]+)"/)[1]);refs.add(a.match(/href="([^"]+)"/)[1])}
assert.equal(refs.size,20);
let count=0;for(let i=0;i<800;i++){let c=generateCase(35600+i,['quick','normal','long'][i%3]);assert(names.includes(c.scene));for(const p of c.suspects)for(const t of c.times){assert(names.includes(p.route[t]));assert(placeArt(p.route[t]).includes('data:image/webp;base64,'));count++;}}
for(const type of [undefined,'rail'])for(const ch of storyCatalog(type)){let c=generateStoryCase(ch.id);for(const p of c.suspects)for(const t of c.times){assert(placeArt(p.route[t]).includes('data:image/webp;base64,'));count++;}}
assert(placeArt('Lugar futuro no catalogado').includes('<svg'));
console.log('PASS 20 distinct original places, '+count+' verified route entries, highlight does not change model, unknown fallback');
