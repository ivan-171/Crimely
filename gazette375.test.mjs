import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateNewspaper,PAPER_COLORS,PAPER_SYMBOLS,generateSequence} from './engine.js';
const src=readFileSync('game.js','utf8'),art=JSON.parse(src.match(/const GAZETTE_ART_375=(\{[^\n]*\});/)[1]);
assert.equal(Object.keys(art).length,14);
assert.equal(new Set(Object.values(art)).size,14);
for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const code=src.slice(src.indexOf('function paperCardArt('),src.indexOf('function paperColorLabel('));
const cardArt=new Function('GAZETTE_ART_375','carillonSymbol',code+';return paperCardArt')(art,(symbol)=>'SYMBOL:'+symbol);
let cases=0;const themes=new Set(),symbols=new Set(),colors=new Set();
for(let i=0;i<731;i++){
 const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),g=generateNewspaper(date),q=generateSequence(date);
 for(const c of g.cards){const svg=cardArt(g.theme,c);
 assert(svg.includes(art[g.theme.id+'-'+c.color]));assert(svg.includes('SYMBOL:'+c.symbol));
 // Artwork depends only on the visible theme, color and symbol, never correctness, id or time.
 assert.equal(svg,cardArt({id:g.theme.id},{color:c.color,symbol:c.symbol,id:'unknown',time:'00:00',correct:false}));
 themes.add(g.theme.id);symbols.add(c.symbol);colors.add(c.color);cases++;}
 assert.equal(q.cards.length,5);
}
assert.equal(themes.size,3);assert.equal(symbols.size,PAPER_SYMBOLS.length);assert.equal(colors.size,PAPER_COLORS.length);
assert(src.includes('aria-expanded="${gazetteDatesOpen}"'));
assert(src.includes("data-action=sequence-swap][data-slot="));
console.log('PASS '+cases+' cards across 731 issues, 14 distinct original assets, all symbols/colors exact, no hidden solution dependency');
