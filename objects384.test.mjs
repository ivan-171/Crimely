import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
import {generateCase,generateStoryCase,storyCatalog} from './engine.js';
const g=readFileSync('game.js','utf8'),engine=readFileSync('engine.js','utf8'),source=g.slice(g.indexOf('const CASE_OBJECT_ART_384='),g.indexOf('function renderCase()'));
const assets={};for(const key of ['EVIDENCE_ART_355','MOSAIC_ART_374','ERRAND_ART_377']) assets[key]=JSON.parse(g.match(new RegExp('const '+key+'=(.*?);\\n'))[1]);
const context=vm.createContext(assets);vm.runInContext(source+'\nthis.art=caseObjectArt384;this.figure=caseObjectFigure384;',context);
const publicLabels=[...engine.matchAll(/object:'([^']+)'/g)].slice(0,50).map(x=>x[1]);assert.equal(publicLabels.length,50);assert.equal(new Set(publicLabels).size,50);
for(const label of publicLabels){const a=context.art(label);assert(a.startsWith('data:image/webp;base64,'),label);assert.equal(Buffer.from(a.slice(a.indexOf(',')+1),'base64').subarray(8,12).toString(),'WEBP');let f=context.figure(label);assert(f.includes('no añade pistas'));assert(f.includes('alt=""'));}
for(const unknown of ['__proto__','constructor','<img onerror=alert(1)>','Paquete','','una etiqueta inventada'])assert.equal(context.figure(unknown),'');
let visited=new Set(),n=0;
for(let i=0;i<2000;i++){const c=generateCase((i*2654435761)>>>0,['quick','standard','long'][i%3]);visited.add(c.object);const copy={...c,culpritId:'fake',method:'fake',motive:'fake',clues:[],solution:null,scene:'fake'};assert.equal(context.figure(c.object),context.figure(copy.object));n++;}
for(const campaign of ['festival','rail'])for(const story of storyCatalog(campaign)){const c=generateStoryCase(story.id);visited.add(c.object);assert(context.figure(c.object));n++;}
assert.equal(visited.size,50);
assert(g.includes('caseObjectFigure384(c.object)'));
console.log('PASS 50 public objects, '+n+' generated/story cases and independent hidden-data mutations');
