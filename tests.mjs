import assert from 'node:assert/strict';
import {
  generateCase, verifyCase, dailySeed, endlessSeed, defaultSave,
  normalizeSave, rewardForResult, levelFromReputation, dailyArchiveKeys
} from './engine.js';


const METHOD_COMPAT = {
  Robo:new Set(['una llave copiada','un acceso de servicio','una distracción durante el evento','un escondite preparado','una coartada fabricada','un corte de luz oportuno','una puerta dejada sin cerrar','una sustitución preparada de antemano']),
  Desaparición:new Set(['una llave copiada','un acceso de servicio','una distracción durante el evento','un escondite preparado','una coartada fabricada','un intercambio de paquetes','una puerta dejada sin cerrar','una sustitución preparada de antemano']),
  Sabotaje:new Set(['un acceso de servicio','una distracción durante el evento','un escondite preparado','una coartada fabricada','un corte de luz oportuno','una manipulación durante una revisión','una herramienta escondida cerca','una puerta dejada sin cerrar']),
  Daños:new Set(['un acceso de servicio','una distracción durante el evento','un escondite preparado','una coartada fabricada','un corte de luz oportuno','una manipulación durante una revisión','una herramienta escondida cerca','una puerta dejada sin cerrar']),
  Manipulación:new Set(['un acceso de servicio','una nota falsa','un cambio de etiquetas','una distracción durante el evento','una coartada fabricada','un intercambio de paquetes','una sustitución preparada de antemano','una manipulación durante una revisión']),
  Intercambio:new Set(['una nota falsa','un cambio de etiquetas','una distracción durante el evento','una coartada fabricada','un intercambio de paquetes','una sustitución preparada de antemano','un acceso de servicio','un escondite preparado']),
  Falsificación:new Set(['una nota falsa','una coartada fabricada','un intercambio de paquetes','una sustitución preparada de antemano','un documento rehecho','un acceso de servicio','una distracción durante el evento','una manipulación durante una revisión']),
  Fraude:new Set(['una nota falsa','un cambio de etiquetas','una coartada fabricada','un intercambio de paquetes','una sustitución preparada de antemano','un documento rehecho','un acceso de servicio','una distracción durante el evento'])
};

let signatures = new Set();
let collisions = 0;
for (const mode of ['quick','standard','long']) {
  for (let i=1;i<=5000;i++) {
    const c=generateCase(endlessSeed(i,mode),mode);
    const v=verifyCase(c);
    assert.equal(v.ok,true,`invalid ${mode} case ${i}: ${JSON.stringify(v)}`);
    assert.equal(c.suspects.length, mode==='quick'?4:mode==='standard'?5:7);
    assert.ok(c.clues.length>=6);
    assert.ok(c.solution.culpritName.length>0);
    assert.ok(METHOD_COMPAT[c.kind]?.has(c.method),`method ${c.method} should fit ${c.kind}`);
    assert.ok(c.clues.every(x=>x.text.length>=35),'clue text should be explanatory, not a terse label');
    assert.ok(!c.clues.some(x=>['Perfil','Objeto decisivo'].includes(x.label)),'artificial legacy clue labels must not return');
    assert.equal(c.methodOptions.length,4);
    assert.equal(c.motiveOptions.length,4);
    assert.equal(c.methodOptions.filter(x=>x===c.method).length,1);
    assert.equal(c.motiveOptions.filter(x=>x===c.motive).length,1);
    assert.equal(c.clues.filter(x=>x.theoryType==='method').length,1);
    assert.equal(c.clues.filter(x=>x.theoryType==='motive').length,1);
    if(signatures.has(c.signature)) collisions++;
    signatures.add(c.signature);
  }
}
assert.ok(collisions < 3, `Too many exact case signature collisions: ${collisions}`);

const daily = new Set();
const dailySignatures = new Set();
const d0 = new Date('2026-01-01T12:00:00');
const d1 = new Date('2036-12-31T12:00:00');
for (let d=new Date(d0); d<=d1; d.setDate(d.getDate()+1)) {
  const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const c=generateCase(dailySeed(key),'standard',{isDaily:true,dateKey:key});
  assert.equal(verifyCase(c).ok,true);
  assert.ok(!daily.has(c.id), 'daily id collision');
  assert.ok(!dailySignatures.has(c.signature), `exact daily case repetition on ${key}`);
  daily.add(c.id);
  dailySignatures.add(c.signature);
}

const a=generateCase(endlessSeed(42,'standard'),'standard');
const b=generateCase(endlessSeed(42,'standard'),'standard');
assert.deepEqual(a,b,'generation must be deterministic');

const s=normalizeSave({coins:999, dailySolved:null, ownedDecor:'bad'});
assert.equal(s.coins,999); assert.deepEqual(s.dailySolved,{}); assert.deepEqual(s.ownedDecor,[]);
assert.equal(normalizeSave(null).coins,defaultSave().coins);
const legacyCase=generateCase(endlessSeed(777,'quick'),'quick');
delete legacyCase.methodOptions; delete legacyCase.motiveOptions;
legacyCase.clues=legacyCase.clues.filter(c=>!c.theoryType);
const migrated=normalizeSave({activeCase:{caseData:legacyCase,revealed:['c0'],interviewed:[],marks:{},solved:false,focus:2,wrongCount:0}});
assert.equal(migrated.activeCase.caseData.methodOptions.length,4,'legacy active case gets reconstruction options');
assert.equal(migrated.activeCase.caseData.clues.filter(c=>c.theoryType).length,2,'legacy active case gets reconstruction evidence');
assert.ok(migrated.activeCase.revealed.includes('c0'),'legacy investigation progress is preserved');
assert.ok(rewardForResult(a,0,0) >= rewardForResult(a,2,a.clues.length));
assert.equal(levelFromReputation(0).level,1);
assert.equal(dailyArchiveKeys(30).length,30);

console.log(`PASS: 15,000 procedural cases validated; ${signatures.size} unique signatures; ${collisions} exact signature collisions.`);
console.log(`PASS: ${daily.size} consecutive deterministic daily cases checked across 2026-2036 with zero exact repeats.`);
console.log('PASS: save normalization, deterministic generation, 3-part reconstruction options/evidence, rewards, levels, archive helpers.');


// Regression guard: modal content must not stop bubbling, because actions are delegated on document.
const gameSource = await (await import('node:fs/promises')).readFile(new URL('./game.js', import.meta.url), 'utf8');
assert.ok(!gameSource.includes('event.stopPropagation()'), 'modal must not swallow delegated button clicks');
assert.match(gameSource, /classList\?\.contains\('modal-backdrop'\)/, 'backdrop click should close without blocking inner controls');
console.log('PASS: modal event-delegation regression guard.');
