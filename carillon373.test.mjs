import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {CARILLON_SYMBOLS,CARILLON_CLUES,carillonMatches,defaultSave,startCarillon,readCarillonClue,rotateCarillon,solveCarillon} from './engine.js';
const src=readFileSync('game.js','utf8'),css=readFileSync('styles.css','utf8'),art=JSON.parse(src.match(/const CARILLON_ART_373=(\{[^\n]*\});/)[1]);
assert.equal(Object.keys(art).length,3);assert.equal(new Set(Object.values(art)).size,3);
for(const v of Object.values(art))assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP');
const fn=new Function('CARILLON_ART_373','CARILLON_SYMBOLS',src.slice(src.indexOf('const CARILLON_NAMES='),src.indexOf('function carillonCover(')).replace(/const CARILLON_ART_373=[^\n]*\n/,'')+';return {carillonSymbol,carillonArt,carillonNames:CARILLON_NAMES}')(art,CARILLON_SYMBOLS);
const start=src.indexOf('function carillonDial('),end=src.indexOf('function renderCarillon(',start);
const dial=new Function('CARILLON_ART_373','CARILLON_SYMBOLS','CARILLON_NAMES','carillonSymbol',src.slice(start,end)+';return carillonDial')(art,CARILLON_SYMBOLS,fn.carillonNames,fn.carillonSymbol);
let n=0;
for(const a of CARILLON_SYMBOLS)for(const b of CARILLON_SYMBOLS)for(const c of CARILLON_SYMBOLS)for(const d of CARILLON_SYMBOLS){
 const discs=[a,b,c,d],s={discs,solved:false};
 for(let i=0;i<4;i++){const out=dial(s,i);assert(out.includes(art.disc));assert(out.includes('rotate('+(-CARILLON_SYMBOLS.indexOf(discs[i])*90)+' 56 56)'));assert(out.includes(fn.carillonNames[discs[i]]+'</strong>'));assert.equal((out.match(/data-action="carillon-turn"/g)||[]).length,2);assert(!out.includes('disabled'));n++;}
}
assert(fn.carillonArt(false).includes(art.old));assert(fn.carillonArt(true).includes(art.restored));assert(!fn.carillonArt(false).includes(art.restored));assert(dial({discs:CARILLON_SYMBOLS,solved:true},0).includes('disabled'));
assert(src.includes("wheel.setAttribute('transform'"));assert(src.includes('aria-live="polite" aria-atomic="true"'));assert(css.includes('min-height:44px'));assert(css.includes('carillon-glow-373{animation:none}'));
const s=defaultSave();startCarillon(s);for(const clue of CARILLON_CLUES)readCarillonClue(s,clue.id,clue.place);rotateCarillon(s,0,-1);rotateCarillon(s,0,-1);rotateCarillon(s,1,1);rotateCarillon(s,3,-1);assert(carillonMatches(s.carillon.discs));assert.equal(solveCarillon(s),'success');assert.equal(s.coins,140);assert.equal(solveCarillon(s),'done');assert.equal(s.coins,140);
console.log('PASS '+n+' dial presentations across all 256 configurations, 3 original art assets, exact rotation and text, reward once and no solution in artwork');
