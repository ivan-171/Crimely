import assert from 'node:assert/strict';import {defaultSave,agendaFocus,generateCase,dailySeed,storyCatalog} from './engine.js';
const date='2027-01-01',tomorrow='2027-01-02',d=generateCase(dailySeed(date),'standard',{isDaily:true,dateKey:date});let n=0;
for(let f=0;f<=3;f++)for(let r=0;r<=2;r++)for(let solved of [false,true])for(let active of ['none','open','closed-rail','closed-festival']){
 let s=defaultSave();for(let x of storyCatalog().slice(0,f).concat(storyCatalog('rail').slice(0,r)))s.storySolved[x.id]=true;
 if(solved)s.dailySolved[date]={reward:85};
 if(active==='open')s.activeCase={caseData:d,solved:false,revealed:['a','b']};
 else if(active.startsWith('closed'))s.activeCase={caseData:{storyId:'test',storyCampaign:active==='closed-rail'?'rail':'festival'},solved:true};
 const before=JSON.stringify(s),a=agendaFocus(s,date,d);assert.equal(JSON.stringify(s),before);
 if(active==='open'){assert.equal(a.kind,'resume');assert.equal(a.route,'case');assert.match(a.detail,/^2\//);}
 else if(!solved)assert.equal(a.kind,'daily');
 else if(f===3&&r===2)assert.equal(a.kind,'walk');
 else {assert.equal(a.kind,'story');const episode=storyCatalog(a.route==='rail'?'rail':'festival')[a.route==='rail'?r:f];assert.equal(a.title,episode.title);assert.equal(a.storyId,episode.id);}
 if(active!=='open')assert.equal(agendaFocus(s,tomorrow,d).kind,'daily');n++;
}
console.log('PASS '+n+' agenda focus states, current/next day, unlocked story and save unchanged');
