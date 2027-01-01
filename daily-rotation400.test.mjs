import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {dailyRotationOrder400,dailyCaseForDate400,dailySeed,generateCase,defaultSave,verifyCase,normalizeSave} from './engine.js';
const order=dailyRotationOrder400();assert.equal(order.length,45);assert.equal(new Set(order).size,45);assert.deepEqual(order,dailyRotationOrder400());
const s=defaultSave(),recent=[],counts={},kinds=[];let d=new Date('2026-12-26T12:00:00Z'),n=0;
for(let i=0;i<737;i++){const key=d.toISOString().slice(0,10),c=dailyCaseForDate400(s,key);assert(verifyCase(c).ok);assert.deepEqual(c,dailyCaseForDate400(s,key));
 if(key<'2027-01-02')assert.deepEqual(c,generateCase(dailySeed(key),'standard',{isDaily:true,dateKey:key}));
 else {assert.equal(c.dailyRotation,1);assert(!recent.slice(-6).some(x=>x.templateId===c.templateId));if(n)assert.notEqual(kinds.at(-1),c.kind);counts[c.templateId]=(counts[c.templateId]||0)+1;kinds.push(c.kind);n++;}
 recent.push(c);d.setUTCDate(d.getUTCDate()+1);
}
assert.equal(Object.keys(counts).length,45);assert(Math.max(...Object.values(counts))-Math.min(...Object.values(counts))<=1);
const key='2027-05-01',legacy=generateCase(dailySeed(key),'standard',{isDaily:true,dateKey:key});s.dailySolved[key]={reward:61,solvedAt:1700000000000,title:legacy.title};assert.deepEqual(dailyCaseForDate400(s,key),legacy);s.dailySolved[key].dailyRotation=1;assert.equal(dailyCaseForDate400(normalizeSave(s),key).dailyRotation,1);delete s.dailySolved[key];s.activeCase={caseData:legacy,solved:false};assert.deepEqual(dailyCaseForDate400(s,key),legacy);
const g=readFileSync('game.js','utf8');assert.equal((g.match(/dailyCaseForDate400\(save,/g)||[]).length,4);assert(g.includes('dailyRotation:1'));console.log('PASS '+n+' rotated daily cases, all 45 mysteries balanced, no repeats in rolling seven days or consecutive category, legacy records and active cases preserved');
