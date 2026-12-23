import assert from 'node:assert/strict';
import {generateCase,generateStoryCase,defaultSave,normalizeSave,normalizeRouteBoard,routeBoardView,routeBoardPerson,routeBoardTime,toggleRoutePin,routePinNote} from './engine.js';
let cells=0;
function check(c){
 const ac={caseData:c,revealed:[],solved:false},before=JSON.stringify(c);
 assert.equal(routeBoardView(ac).people.length,2);
 for(const p of routeBoardView(ac).roster)for(const t of c.times){assert.equal(p.route[t],c.suspects.find(s=>s.id===p.id).route[t]);cells++;}
 const [a,b]=normalizeRouteBoard(ac).people;assert(routeBoardPerson(ac,0,b));assert.deepEqual(normalizeRouteBoard(ac).people,[b,a]);assert(!routeBoardPerson(ac,0,'fake'));
 const t=c.times.find(t=>t!==c.crimeTime);assert(routeBoardTime(ac,t));assert(!routeBoardTime(ac,'99:99'));assert(toggleRoutePin(ac,a,t));assert(!toggleRoutePin(ac,'fake',t));assert(routePinNote(ac,a,t,'Mi hipótesis'));assert.equal(routeBoardView(ac).pins[0].place,c.suspects.find(s=>s.id===a).route[t]);assert.equal(routeBoardView(ac).pins[0].note,'Mi hipótesis');
 const s=defaultSave();s.activeCase=ac;assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(s))).activeCase.routeBoard,ac.routeBoard);
 assert(toggleRoutePin(ac,a,t));assert.equal(routeBoardView(ac).pins.length,0);assert(!routePinNote(ac,a,t,'x'));
 assert.equal(JSON.stringify(c),before);assert.equal(ac.revealed.length,0);
}
for(let i=1;i<=200;i++)for(const mode of ['quick','standard','long'])check(generateCase(i,mode));
for(const id of ['recipe','parcel','ribbon','railmap','railticket'])check(generateStoryCase(id));
let ac={caseData:generateCase(23,'quick'),routeBoard:{people:['fake'],time:'99:99',pins:[{person:'fake',time:'99:99'}]}};assert.equal(normalizeRouteBoard(ac).people.length,2);assert.equal(normalizeRouteBoard(ac).pins.length,0);ac.solved=true;assert(!toggleRoutePin(ac,ac.caseData.suspects[0].id,ac.caseData.times[0]));
console.log('PASS: '+cells+' verified time/location cells, selection/swapping, unique pins, notes, save migration and no case changes.');
