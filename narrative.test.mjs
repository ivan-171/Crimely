import assert from 'node:assert/strict';import {generateCase,endlessSeed,generateStoryCase,storyCatalog,narrativeMethodScope,caseNarrativeBrief,caseNarrativeResolution,interviewPresentation,reportPurpose,comparisonView,defaultSave} from './engine.js';
let count=0,guardedCulprits=0,guardedOthers=0;const kinds=new Set(),templateIds=new Set(),scopes=new Set();
for(const mode of ['quick','standard','long'])for(let i=1;i<=2000;i++){
 const c=generateCase(endlessSeed(i,mode),mode),ac={caseData:c,solved:false,revealed:[],interviewed:[]};const raw=JSON.stringify(c);
 count++;kinds.add(c.kind);templateIds.add(c.templateId);const brief=caseNarrativeBrief(ac);assert.deepEqual(brief,{title:c.title,incident:c.intro,stakes:c.stakes,scene:c.scene,time:c.crimeTime,object:c.object});assert.equal(caseNarrativeResolution(ac),null);
 for(const p of c.suspects){assert.equal(interviewPresentation(ac,p.id),null);}
 ac.interviewed=c.suspects.map(p=>p.id);
 for(const p of c.suspects){const actual=c.statements.find(s=>s.suspectId===p.id);const guarded=/No me gusta que me señalen|algunas cosas son privadas|Estuve por la zona, sí/.test(actual.text);if(guarded){if(p.id===c.culpritId)guardedCulprits++;else guardedOthers++;}const v=interviewPresentation(ac,p.id);assert.equal(v.label,'Registro contrastado');assert.equal(v.quoted,false);assert(v.text.includes(p.route[c.crimeTime]));assert(!/No me gusta que me señalen|algunas cosas son privadas|Estuve por la zona, sí|culpable|responsable/.test(v.text));}
 for(const cl of c.clues){assert.equal(reportPurpose(ac,cl.id),'');ac.revealed.push(cl.id);const purpose=reportPurpose(ac,cl.id);assert(purpose.length>0);assert(!purpose.includes(c.culpritId+' '));}
 const cmp=comparisonView(ac);assert(cmp.people.every(p=>p.statementLabel==='Registro contrastado'));
 ac.solved=true;const res=caseNarrativeResolution(ac);assert.equal(res.person,c.solution.culpritName);assert.equal(res.method,c.method);assert.equal(res.motive,c.motive);
 scopes.add(res.scope.key);assert.equal(res.methodReport,c.clues.find(x=>x.theoryType==='method').text);assert.equal(res.motiveReport,c.clues.find(x=>x.theoryType==='motive').text);assert.equal(JSON.stringify(c),raw);
}
assert.equal(templateIds.size,45);assert.equal(kinds.size,8);assert.equal(scopes.size,5);assert(guardedCulprits>0);assert.equal(guardedOthers,0);
for(const t of ['festival','rail'])for(const x of storyCatalog(t)){const c=generateStoryCase(x.id),ac={caseData:c,solved:false,interviewed:c.suspects.map(p=>p.id),revealed:[]};for(const p of c.suspects){const v=interviewPresentation(ac,p.id);assert(v.quoted);assert.equal(v.text,c.statements.find(s=>s.suspectId===p.id).text);}assert.equal(caseNarrativeResolution(ac),null);ac.solved=true;assert.equal(caseNarrativeResolution(ac).explanation,c.solution.explanation);}
assert.equal(narrativeMethodScope('una coartada fabricada').key,'concealment');assert.match(narrativeMethodScope('una coartada fabricada').limit,/no demuestra por sí solo/i);assert.equal(narrativeMethodScope('un corte de luz oportuno').key,'opportunity');assert.equal(narrativeMethodScope('una herramienta escondida cerca').key,'means');
console.log('PASS narrative: '+count+' cases, 45 templates, 8 types, 5 method scopes, '+guardedCulprits+' biased raw statements masked from all procedural interviews, story statements preserved, no pre-close solution leaks.');
