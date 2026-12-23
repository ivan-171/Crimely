import {generateCase,endlessSeed} from './engine.js';
import fs from 'node:fs';
const stats={},templates=new Set();
for(const mode of ['quick','standard','long']){
 const row={n:0,people:0,clues:0,identity:0,context:0,theory:0,minimum:{},essential:0,alternativeSubsets:0,firstPrefix:{},allUnique:0,sceneAlone:0};
 for(let i=1;i<=2000;i++){
  const c=generateCase(endlessSeed(i,mode),mode);templates.add(c.templateId);const people=c.suspects.map(s=>s.id);
  const identity=c.clues.filter(x=>!x.supportOnly&&!x.theoryType&&x.matchedIds.length<people.length);
  const candidates=list=>people.filter(id=>list.every(x=>x.matchedIds.includes(id)));
  let min=Infinity,ways=0,essential=0;
  for(let mask=1;mask<(1<<identity.length);mask++){
   const subset=identity.filter((_,i)=>mask&(1<<i));
   if(candidates(subset).length===1){const size=subset.length;if(size<min){min=size;ways=1;}else if(size===min)ways++;}
  }
  for(const x of identity)if(candidates(identity.filter(y=>y!==x)).length>1)essential++;
  const first=c.clues.findIndex((_,i)=>candidates(c.clues.slice(0,i+1)).length===1)+1;
  row.n++;row.people+=people.length;row.clues+=c.clues.length;row.identity+=identity.length;row.context+=c.clues.filter(x=>x.supportOnly).length;row.theory+=c.clues.filter(x=>x.theoryType).length;row.minimum[min]=(row.minimum[min]||0)+1;row.essential+=essential;row.alternativeSubsets+=ways;row.firstPrefix[first]=(row.firstPrefix[first]||0)+1;
  if(candidates(identity).join()===c.culpritId)row.allUnique++;
  if(people.filter(id=>c.suspects.find(s=>s.id===id).route[c.crimeTime]===c.scene).length===1)row.sceneAlone++;
 }
 stats[mode]=row;
}
const out={templates:templates.size,stats};fs.writeFileSync(process.argv[2]||'deduction-audit.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));
