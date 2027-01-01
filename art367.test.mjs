import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {generateCase,storyCatalog,generateStoryCase} from './engine.js';
const src=readFileSync('game.js','utf8');const readConst=k=>JSON.parse(src.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
const full=readConst('CASE_CAST_367'),portraits=readConst('PORTRAIT_3D_352'),residents=readConst('RESIDENT_3D_352');
assert.equal(Object.keys(full).length,12);assert.equal(new Set(Object.values(full)).size,12);
for(const [k,v] of Object.entries(full)){assert(portraits[k]);assert(v.startsWith('data:image/webp;base64,'));assert.equal(Buffer.from(v.split(',')[1],'base64').subarray(8,12).toString(),'WEBP')}
const fn=src.slice(src.indexOf('function residentPortraitKey'),src.indexOf('function resident3D'))+src.slice(src.indexOf('function castVisitor'),src.indexOf('function caseInterior(name)'));
const {residentPortraitKey,castVisitor}=new Function('const PORTRAIT_3D_352='+JSON.stringify(portraits)+';const CASE_CAST_367='+JSON.stringify(full)+';const RESIDENT_3D_352='+JSON.stringify(residents)+';const esc=s=>String(s).replace(/[&<>"\']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;", "\'":"&#39;"}[c]));'+fn+';return {residentPortraitKey,castVisitor}')();
let count=0;
for(const c of [...Array.from({length:500},(_,i)=>generateCase(36700+i,['quick','standard','long'][i%3])),...storyCatalog().map(e=>generateStoryCase(e.id)),...storyCatalog('rail').map(e=>generateStoryCase(e.id))]){
 const names=c.suspects.map(s=>s.name);assert.equal(new Set(names.map(n=>residentPortraitKey(n,names))).size,names.length);
 for(const s of c.suspects){const key=residentPortraitKey(s.name,names),img=full[key]||residents[key];assert(img);const a=castVisitor(s,{caseData:c,interviewed:[],solved:false});assert(a.includes(img));assert(a.includes('Hablar con '+s.name));assert(a.includes('data-id="'+s.id+'"'));assert.equal((a.match(/<button\b/g)||[]).length,1);const b=castVisitor({...s,item:'changed',trace:'changed',access:'changed'},{caseData:c,interviewed:[],solved:false});assert.equal(a,b);assert(castVisitor(s,{caseData:c,interviewed:[s.id],solved:false}).includes('✓ Entrevista'));count++}
}
assert.match(src, /visitors\.map\(s=>castVisitor\(s,ac\)\)/);assert.match(src,/Ninguna de las personas investigadas figura aquí/);console.log('PASS '+count+' verified suspect identities with original 3D figures, no answer, item or route dependence; accessible single button per person');
