import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const g=readFileSync('game.js','utf8');
const helpers=g.slice(g.indexOf('function museumOrigin391'),g.indexOf('function museumVisitState387'));
const reopen=g.slice(g.indexOf('function openMuseumVisit387'),g.indexOf('function museumKeepAction389'));
const action=g.slice(g.indexOf("else if(a==='museum-return')"),g.indexOf("else if(a==='museum-collect')")).replace(/^else if/,'if');
const back=g.slice(g.indexOf("else if(a==='village-back')"),g.indexOf("else if(a==='village-errand')")).replace(/^else if/,'if');
let logs=[],c=vm.createContext({VILLAGE_FOOT_390:{museum:[37,87],archive:[37,39],cafe:[13,39]},document:{querySelector:s=>({focus:()=>logs.push(s)})},$:s=>({focus:()=>logs.push(s)}),setRoute:r=>{c.route=r;if(r==='village')c.villagePlace='';logs.push('route:'+r)},cancelVillageWalk:()=>logs.push('cancel'),render:()=>logs.push('render'),renderVillage:()=>logs.push('renderVillage'),window:{scrollTo:()=>{}},museumSelected387:'',museumReturn387:'',villagePlace:'',villageLast:'',route:'',a:''});
vm.runInContext(helpers+'\n'+reopen+'\nthis.origin=museumOrigin391;this.label=museumBackLabel391;this.enter=openMuseumVisit387;this.exit=()=>{'+action+'};this.back=()=>{'+back+'}',c);
for(const [route,place,origin,label,after,last,focus] of [
 ['village','museum','streets','Calles de Bramblewick','village','museum','data-id="museum"'],
 ['village','','streets','Calles de Bramblewick','village','museum','data-id="museum"'],
 ['village','archive','archive','Archivo Municipal','village','archive','museum-village-link'],
 ['museum','','museum','Capítulos','museum','museum','museum-visit']
]) {
 logs=[];c.route=route;c.villagePlace=place;c.villageLast='cafe';c.enter();
 assert.equal(c.museumReturn387,origin);assert.equal(c.label(origin),label);assert.equal(c.villageLast,'museum');assert.equal(c.route,'museum-visit');assert(logs.includes('.village-title h1'));
 logs=[];c.a='museum-return';c.exit();assert.equal(c.route,after);assert.equal(c.villageLast,last);assert(logs.some(x=>x.includes(focus)));
}
logs=[];c.route='village';c.villagePlace='cafe';c.villageLast='archive';c.a='village-back';c.back();assert.equal(c.villageLast,'cafe');assert.equal(c.villagePlace,'');assert(logs.some(x=>x.includes('data-id="cafe"')));
assert(g.includes("if(next==='office'||(next==='village'&&route==='office'))villageLast='office'"));
assert(g.includes("x.id===villageLast?'aria-current=\"location\" "));assert(g.includes('tabindex="-1"'));
console.log('PASS 4 museum entry/return contexts, map focus on exits, current location, no save mutation');
