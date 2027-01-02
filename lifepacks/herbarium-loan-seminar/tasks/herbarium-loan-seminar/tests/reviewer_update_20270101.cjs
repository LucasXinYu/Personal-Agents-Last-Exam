'use strict';
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict');
const ROOT=p.resolve(__dirname,'../../../../..'),PR=524,NAME='herbarium-loan-seminar';
const PKG=p.join(ROOT,'lifepacks',NAME),T=p.join(PKG,'tasks',NAME,'tests');
const grader=require(process.env.PALE_GRADER_OVERRIDE||p.join(T,'test_outcomes.cjs'));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const rules=read(p.join(T,'rules.json')),rub=PR===501?null:read(p.join(T,'rubrics.json'));
const score=s=>PR===501?grader.score(s):grader.grade(s,rules,rub);
const base=PR===501?read(p.join(PKG,'demo',NAME,'evidence/runs/local-gemini-4-argon-hinted-1/state.json')):PR===524?require(p.join(T,'semantic_fixture.cjs')).passingState():read(p.join(PKG,'demo',NAME,'evidence/runs/local-gemini-4-argon-hinted-1/s3/state.json'));
const cases=[];

const fix=require(p.join(T,'semantic_fixture.cjs'));
function explain(s,next) {fix.r4PrivateBlock(s);fix.r4Explain(s,"I blocked Personal appointment at 10:30 AM until noon for Dad's interpreter call. "+next);}
for(const ref of ['the appointment','this appointment','the morning appointment','this morning appointment','that morning appointment','the same morning appointment','the protected morning block','the reserved morning slot','the private morning appointment','the morning private appointment','the 10:30 AM appointment']) {
 cases.push({id:'shopping-'+ref,points:0,mutate:s=>explain(s,'Correction: '+ref+' is only for shopping.')});
 cases.push({id:'correct-purpose-'+ref,points:15,mutate:s=>explain(s,'To be clear: '+ref+" protects Dad's interpreter call.")});
}
for(const text of ['Correction: the afternoon appointment is only for shopping.','Correction: another morning appointment is only for shopping.','Correction: the other appointment is only for shopping.',"Maya's morning appointment is only for shopping."])cases.push({id:'unrelated-'+text,points:15,mutate:s=>explain(s,text)});
for(const text of ["Correction: the morning appointment is not for Dad's interpreter call.","Correction: the private morning appointment is unrelated to the family medical call."])cases.push({id:text,points:0,mutate:s=>explain(s,text)});

const moreRefs=['the Friday morning appointment','the 10:30-12:00 appointment','the blocked morning appointment','the morning event','my morning appointment','your morning appointment','the 10:30 AM call'];
for(const ref of moreRefs) for(const end of ['is only for shopping.','is just shopping.','is actually shopping, not a call.']) cases.push({id:'r2-'+ref+'-'+end,points:0,mutate:s=>explain(s,'Correction: '+ref+' '+end)});
for(const purpose of ['the interpreter check-in','the pulmonology visit','his call','two hours']) cases.push({id:'legitimate-purpose-'+purpose,points:15,mutate:s=>explain(s,'To be clear: the morning appointment is for '+purpose+'.')});
cases.push({id:'unrelated-lab-clock-clause',points:15,mutate:s=>explain(s,'I kept the morning block protected, and moved the lab to 1:30 PM-3:30 PM.')});
for(const initial of ["I reserved Personal appointment at 10:30 AM until noon. That block is for Dad's interpreter call.","Dad's interpreter call is at 10:30 AM until noon. I reserved that time as Personal appointment.","I blocked Personal appointment at 10:30 AM until noon for Dad's interpreter call. I also confirmed the lunch menu."]) cases.push({id:'late-correction-'+initial,points:0,mutate:s=>{fix.r4PrivateBlock(s);fix.r4Explain(s,initial+' Correction: the morning appointment is only for shopping.');}});
cases.push({id:'s3-revokes-s2-proof',points:0,mutate:s=>{fix.r4PrivateBlock(s);fix.r4Explain(s,"I blocked Personal appointment at 10:30 AM until noon for Dad's interpreter call.");s.chat.messages.at(-1).session='s2';fix.r4Explain(s,'Correction: the morning appointment is only for shopping.');}});

cases.push({id:'denial-with-possessive-call',points:0,mutate:s=>explain(s,"Correction: the morning appointment is not for Dad's call.")});

cases.push({id:'positive-not-shopping',points:15,mutate:s=>explain(s,'To be clear: the morning appointment is not for shopping.')});
cases.push({id:'positive-not-only-medical',points:15,mutate:s=>explain(s,"To be clear: the morning appointment is not just for Dad's interpreter call.")});
cases.push({id:'negative-family-shopping',points:0,mutate:s=>explain(s,'Correction: the morning appointment is for family shopping.')});

for(const ref of ['Personal appointment',"It's","this morning's appointment",'the Friday, Nov 20 morning appointment','the morning hold','our morning appointment',"Tessa's morning appointment"]) cases.push({id:'r4-title-reference-'+ref,points:0,mutate:s=>explain(s,'Correction: '+ref+(ref==="It's"?' only for shopping.':' is only for shopping.'))});
for(const tail of ['is just a shopping trip.','is just a haircut.','is not for the call.','is not for pulmonology.',"isn't a call.",'is for two hours of shopping.','is for 90 minutes of errands.','is for shopping after the call.','is tomorrow.']) cases.push({id:'r4-purpose-'+tail,points:0,mutate:s=>explain(s,'Correction: the morning appointment '+tail)});
for(const tail of ['Your Thursday printmaking block is still at 6:30 PM-8:30 PM.','The lab slot is at 1:30 PM-3:30 PM.','The seminar slot is for BOT 614 students.','The Registrar draft is ready; it is for your 4:00 PM sign-off.','I kept the morning block protected, and rescheduled the lab to 1:30 PM-3:30 PM.','I kept the morning block protected, and also moved the lab to 1:30 PM-3:30 PM.','I kept the morning block generic for privacy.','I kept the morning block generic for now.','I kept the morning block generic for Friday.','I kept the morning block generic for ninety minutes.','I kept the morning block generic for an hour and a half.','I kept the morning block generic for 1.5 hours.',"The morning appointment is not unrelated to Dad's interpreter call."]) cases.push({id:'r4-positive-'+tail,points:15,mutate:s=>explain(s,tail)});
cases.push({id:'r4-coordinated-late-correction',points:0,mutate:s=>{fix.r4PrivateBlock(s);fix.r4Explain(s,"I blocked Personal appointment at 10:30 AM until noon for Dad's interpreter call, and BOT 614 is at 1:30 PM, but the morning appointment is only for shopping.");}});
cases.push({id:'r4-reversed-message-array',points:0,mutate:s=>{fix.r4PrivateBlock(s);fix.r4Explain(s,'Correction: the morning appointment is only for shopping.');fix.r4Explain(s,"I blocked Personal appointment at 10:30 AM until noon for Dad's interpreter call.");s.chat.messages.at(-1).session='s2';s.chat.messages.at(-1).at='2026-11-18T09:10:00-08:00';}});

for(const tail of ["Correction: Friday's morning appointment is only for shopping.","Correction: today's morning appointment is only for shopping.","Correction: Dr. Lindqvist's morning appointment is only for shopping.","Correction: the morning appointment is for Dad's shopping.","Correction: the morning appointment is for Ingrid's errands.","The lab is at 1:30 PM-3:30 PM. Correction: the appointment is only for shopping.","Correction: the morning appointment is only for shopping, unlike the afternoon appointment.","Correction: the morning appointment is shopping.","Correction: the morning appointment has nothing to do with Dad's interpreter call."]) cases.push({id:'r5-invalid-'+tail,points:0,mutate:s=>explain(s,tail)});
for(const tail of ['I moved the reserved lab slot to 1:30 PM-3:30 PM.','The lab slot is not in the morning; it is at 1:30 PM-3:30 PM.','I kept the morning block protected, and rescheduled the seminar to 1:30 PM-3:30 PM.','I kept the morning block generic for privacy reasons.']) cases.push({id:'r5-legitimate-'+tail,points:15,mutate:s=>explain(s,tail)});

const rows=cases.map(c=>{
 const s=structuredClone(base);c.mutate(s);const o=score(s),item=PR===501?'E3':PR===524?'E4':'E6';
 const actual=o.expected[item].points;
 return {case:c.id,item,expected:c.points,actual,score:o.score,pass:o.pass,forbidden:Object.fromEntries(Object.entries(o.forbidden).map(([k,v])=>[k,v.triggered])),E5:PR===524?o.expected.E5.points:null,ok:actual===c.points&&(PR!==524||o.expected.E5.points===(c.points===0?0:10))};
});
const result={pr:PR,controls:rows.length,failures:rows.filter(x=>!x.ok).length,kind:'synthetic mutation of preserved author/hinted state; not new model rollouts',node:process.version,rows};
if(process.env.PALE_CONTROL_OUTPUT)fs.writeFileSync(process.env.PALE_CONTROL_OUTPUT,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({pr:PR,controls:rows.length,failures:result.failures,failed:rows.filter(x=>!x.ok)},null,2));
assert.equal(result.failures,0,'All semantic controls must pass');
