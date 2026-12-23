import assert from 'node:assert/strict';
import {generateCase,generateStoryCase,defaultSave,normalizeSave,normalizeComparison,comparisonView,selectComparisonPerson,selectComparisonClue,setBoardLink,setBoardNote,verifyCase} from './engine.js';
for(const c of [generateCase(42,'quick'),generateCase(123,'long'),generateStoryCase('recipe'),generateStoryCase('railmap')]){
 const s=defaultSave(),ac={caseData:c,board:{links:[],notes:[]},revealed:[],interviewed:[],marks:{},solved:false};s.activeCase=ac;const orig=JSON.stringify(c);
 let view=comparisonView(ac);assert.equal(view.people.length,2);assert.equal(view.clues.length,0);assert.equal(view.selection.clue,null);
 assert(!view.people[0].statement);assert(!view.people[0].relation);assert(!view.people[0].motiveStrength);assert(!JSON.stringify(view).includes('matchedIds'));assert(!JSON.stringify(view).includes('culpritId'));
 assert(!selectComparisonClue(ac,c.clues[0].id));assert(!selectComparisonPerson(ac,2,c.suspects[0].id));assert(!selectComparisonPerson(ac,0,'bogus'));
 const [p,q]=view.selection.people;assert(selectComparisonPerson(ac,0,q));assert.deepEqual(ac.comparison.people,[q,p]);assert(selectComparisonPerson(ac,1,c.suspects[2].id));assert.equal(ac.comparison.people[1],c.suspects[2].id);
 ac.revealed.push(c.clues[0].id);ac.interviewed.push(q);assert(selectComparisonClue(ac,c.clues[0].id));assert(setBoardLink(ac,q,c.clues[0].id,'conflicts'));assert(setBoardNote(ac,q,'duda personal'));
 view=comparisonView(ac);assert.equal(view.clues.length,1);if(c.storyId){assert.equal(view.people[0].statement,c.statements.find(x=>x.suspectId===q).text);assert.equal(view.people[0].statementLabel,'Declaración');assert(view.people[0].statementQuoted);}else{assert.match(view.people[0].statement,/A las/);assert.equal(view.people[0].statementLabel,'Registro contrastado');assert.equal(view.people[0].statementQuoted,false);}assert(!view.people[1].statement);assert.equal(view.people[0].links[0].stance,'conflicts');assert.equal(view.people[0].note,'duda personal');
 assert.deepEqual(comparisonView(normalizeSave(JSON.parse(JSON.stringify(s))).activeCase),view);
 assert.deepEqual(normalizeComparison(ac,{people:[q,q,'bogus'],clue:c.clues[1].id}),{people:[q,c.suspects.find(x=>x.id!==q).id],clue:null});
 assert(selectComparisonClue(ac,null));assert.equal(ac.comparison.clue,null);assert.equal(JSON.stringify(c),orig);assert(verifyCase(c).ok);
 assert.equal(s.coins,100);assert.equal(s.solved,0);
}
console.log('PASS: independent comparison selections, swap, save migration, only opened clues and interviewed statements, manual marks shared, no case/currency changes.');
