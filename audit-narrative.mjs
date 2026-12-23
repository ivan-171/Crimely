import {generateCase,endlessSeed,storyCatalog,generateStoryCase} from './engine.js';
import fs from 'node:fs';
const modes=['quick','standard','long'],templates=new Map(),types={},methods={},motives={},sources={},guarded={culprit:0,other:0},samples=[],seenPairs=new Set();
const categories={
'una llave copiada':'access','un acceso de servicio':'access','una nota falsa':'opportunity','un cambio de etiquetas':'action','una distracción durante el evento':'opportunity','un escondite preparado':'concealment','una coartada fabricada':'concealment','un intercambio de paquetes':'action','un corte de luz oportuno':'opportunity','una puerta dejada sin cerrar':'access','una sustitución preparada de antemano':'action','una manipulación durante una revisión':'action','un documento rehecho':'action','una herramienta escondida cerca':'means'
};
let total=0,damage=0,damageNotSpecific=0;
for(const mode of modes)for(let i=1;i<=2000;i++){
 const c=generateCase(endlessSeed(i,mode),mode);total++;const k=c.templateId,t=templates.get(k)||{title:c.title,kind:c.kind,n:0,places:new Set(),methods:new Set(),motives:new Set(),guarded:0};t.n++;t.places.add(c.scene);t.methods.add(c.method);t.motives.add(c.motive);templates.set(k,t);
 const cat=categories[c.method];types[cat]=(types[cat]||0)+1;methods[c.method]=(methods[c.method]||0)+1;motives[c.motive]=(motives[c.motive]||0)+1;seenPairs.add(k+'|'+c.method+'|'+c.motive);
 if(['Daños','Sabotaje'].includes(c.kind)){damage++;if(cat!=='action')damageNotSpecific++;}
 for(const st of c.statements){const g=/No me gusta que me señalen|algunas cosas son privadas|Estuve por la zona, sí/.test(st.text);if(g){if(st.suspectId===c.culpritId){guarded.culprit++;t.guarded++;}else guarded.other++;}}
 for(const cl of c.clues){const k=cl.label+'|'+cl.source;sources[k]=(sources[k]||0)+1}
 if(samples.length<12&&!samples.some(x=>x.templateId===c.templateId)&&cat!=='action')samples.push({templateId:c.templateId,title:c.title,kind:c.kind,intro:c.intro,method:c.method,category:cat,methodReport:c.clues.find(x=>x.theoryType==='method')?.text,motive:c.motive});
}
const out={total,templates:[...templates].map(([id,t])=>({id,...t,places:[...t.places],methods:[...t.methods],motives:[...t.motives]})).sort((a,b)=>a.id.localeCompare(b.id)),types,methods,motives,distinctCombinations:seenPairs.size,damage,damageNotSpecific,guarded,samples,sourcePairs:Object.keys(sources).length,sourceExamples:Object.entries(sources).filter(([k])=>k.includes('Interés en el asunto')||k.includes('Llave o credencial')).sort((a,b)=>b[1]-a[1]).slice(0,8),stories:['festival','rail'].flatMap(t=>storyCatalog(t).map(e=>{const c=generateStoryCase(e.id);return {title:c.title,method:c.method,motive:c.motive,statementCount:c.statements.length};}))};
fs.writeFileSync(process.argv[2]||'narrative-audit.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({total,templates:out.templates.length,distinctCombinations:out.distinctCombinations,types,damage,damageNotSpecific,guarded,sourcePairs:out.sourcePairs,sourceExamples:out.sourceExamples,samples:samples.slice(0,6)},null,2));
