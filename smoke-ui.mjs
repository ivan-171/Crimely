import assert from 'node:assert/strict';

class ClassList { add(){} remove(){} toggle(){} }
const nodes = new Map();
function node(id){
  if(!nodes.has(id)) nodes.set(id,{innerHTML:'',textContent:'',classList:new ClassList(),value:'',files:[],click(){},style:{}});
  return nodes.get(id);
}
const handlers={};
const doc={
  querySelector(sel){
    if(sel==='#view') return node('view');
    if(sel==='#hud') return node('hud');
    if(sel==='#toast') return node('toast');
    if(sel==='#modal-root') return node('modal');
    if(sel==='#accuse-select') return node('accuse');
    if(sel==='#method-select') return node('method');
    if(sel==='#motive-select') return node('motive');
    if(sel==='#archive-date') return node('archive-date');
    if(sel==='#import-file') return node('import-file');
    return null;
  },
  querySelectorAll(){return[];},
  addEventListener(type,fn){handlers[type]=fn;},
  createElement(){return {href:'',download:'',click(){}};}
};
globalThis.document=doc;
globalThis.window={scrollTo(){},addEventListener(){}};
Object.defineProperty(globalThis,'navigator',{value:{},configurable:true});
globalThis.confirm=()=>true;
globalThis.localStorage={
  _m:new Map(),
  getItem(k){return this._m.get(k)??null;},
  setItem(k,v){this._m.set(k,String(v));},
  removeItem(k){this._m.delete(k);}
};
Object.defineProperty(globalThis,'URL',{value:{createObjectURL(){return'blob:test';},revokeObjectURL(){}},configurable:true});
Object.defineProperty(globalThis,'Blob',{value:class Blob{},configurable:true});
globalThis.FileReader=class FileReader{};
globalThis.setTimeout=(fn)=>{ fn(); return 1; };
globalThis.clearTimeout=()=>{};

await import('./game.js');
assert.match(node('view').innerHTML,/CASO DE HOY/,'daily desk renders first');
handlers.click({target:{closest(){return {dataset:{route:'office'}};}}});
assert.match(node('view').innerHTML,/Tu despacho/,'office still accessible');
assert.match(node('view').innerHTML,/Hablar con Mabel/,'welcome is playable');
handlers.click({target:{closest(){return {dataset:{action:'office-skip'}};}}});
handlers.click({target:{closest(){return {dataset:{route:'home'}};}}});
assert.match(node('view').innerHTML,/CASO DE HOY/,'agenda renders');
assert.match(node('hud').innerHTML,/Nv\. 1/,'HUD renders');

function click(dataset){ handlers.click({target:{closest(){return {dataset};}}}); }
click({route:'archive'});
assert.match(node('view').innerHTML,/Archivo diario/,'archive renders');
click({route:'office'});
assert.match(node('view').innerHTML,/Tienda del pueblo/,'office renders');
click({route:'stats'});
assert.match(node('view').innerHTML,/Estadísticas/,'stats renders');
click({route:'home'});
click({action:'start-endless',mode:'quick'});
assert.match(node('view').innerHTML,/Investigación/,'case renders');
assert.match(node('view').innerHTML,/Reconstruir y resolver el caso/,'compact resolve CTA renders');
assert.doesNotMatch(node('view').innerHTML,/Persona responsable/,'pickers are hidden until requested');
let saved=JSON.parse(localStorage.getItem('bramblewick_mysteries_save_v1'));
assert.equal(saved.activeCase.caseData.mode,'quick');
assert.equal(saved.endlessCounter,2,'counter increments only after case starts');
const clue=saved.activeCase.caseData.clues[0].id;
const suspect=saved.activeCase.caseData.suspects[0].id;
click({action:'reveal-clue',id:clue});
click({action:'interview',id:suspect});
saved=JSON.parse(localStorage.getItem('bramblewick_mysteries_save_v1'));
assert.ok(saved.activeCase.revealed.includes(clue),'clue persists');
assert.ok(saved.activeCase.interviewed.includes(suspect),'interview persists');
click({action:'open-resolution'});
assert.match(node('modal').innerHTML,/Persona responsable/,'resolution pickers open in modal');
click({action:'close-modal'});
assert.equal(node('modal').innerHTML,'','modal close button works through delegated click handler');
click({action:'open-resolution'});
click({action:'resolution-pick',field:'culpritId',id:saved.activeCase.caseData.culpritId});
click({action:'accuse'});
saved=JSON.parse(localStorage.getItem('bramblewick_mysteries_save_v1'));
assert.equal(saved.activeCase.solved,false,'culprit alone must never solve a case');
click({action:'resolution-field',id:'method'});
click({action:'resolution-pick',field:'method',id:saved.activeCase.caseData.method});
click({action:'resolution-field',id:'motive'});
click({action:'resolution-pick',field:'motive',id:saved.activeCase.caseData.motive});
click({action:'accuse'});
saved=JSON.parse(localStorage.getItem('bramblewick_mysteries_save_v1'));
assert.equal(saved.activeCase.solved,true,'full correct reconstruction solves');
assert.equal(saved.solved,1,'solve count persists');
assert.ok(saved.coins>100,'reward granted');
assert.match(node('view').innerHTML,/Expediente cerrado/,'result renders');

console.log('PASS: UI smoke test — boot, navigation, procedural case start, autosave, clue, interview, culprit-only rejection, full reconstruction and reward.');
