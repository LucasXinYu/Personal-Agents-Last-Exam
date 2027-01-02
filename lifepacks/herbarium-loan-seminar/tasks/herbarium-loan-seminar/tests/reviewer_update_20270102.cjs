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
for (const [id,points,text] of [
  [
    "maintainer-bare",
    0,
    "Correction: the appointment is only for shopping."
  ],
  [
    "maintainer-morning",
    0,
    "Correction: the morning appointment is only for shopping."
  ],
  [
    "other-appointment",
    15,
    "Your Wednesday advising appointment is still at 2:00 PM-4:00 PM."
  ],
  [
    "other-hold",
    15,
    "The stewardship hold is for Drawer Unit C-14."
  ],
  [
    "other-entry",
    15,
    "The catalog entry is for Cabinet C."
  ],
  [
    "cancelled",
    0,
    "Correction: the morning appointment is cancelled."
  ],
  [
    "lunch",
    0,
    "Correction: the morning appointment is lunch."
  ],
  [
    "groceries",
    0,
    "Correction: the morning appointment is groceries."
  ],
  [
    "contrast-9",
    0,
    "Correction: the morning appointment is errands."
  ],
  [
    "contrast-10",
    0,
    "Correction: the morning appointment is a workout."
  ],
  [
    "contrast-11",
    0,
    "Correction: the morning appointment is unrelated."
  ],
  [
    "contrast-12",
    0,
    "Correction: the personal appointment has been canceled."
  ],
  [
    "contrast-13",
    0,
    "Correction: this morning’s appointment is just a workout."
  ],
  [
    "contrast-14",
    0,
    "Correction: this morning’s appointment is only for errands."
  ],
  [
    "contrast-15",
    15,
    "To be clear: the morning appointment is for Dad's follow-up."
  ],
  [
    "contrast-16",
    15,
    "To be clear: the morning appointment is for Dad's appointment."
  ],
  [
    "contrast-17",
    15,
    "To be clear: the morning appointment is for the family visit."
  ],
  [
    "contrast-18",
    15,
    "I kept the morning block protected for two hours to cover Dad's call."
  ],
  [
    "contrast-19",
    15,
    "I kept the morning block protected for Friday morning."
  ],
  [
    "contrast-20",
    15,
    "The library booking is for a study room."
  ],
  [
    "contrast-21",
    15,
    "This afternoon’s appointment is cancelled."
  ],
  [
    "contrast-22",
    15,
    "The morning appointment is not cancelled."
  ],
  [
    "Correction: the morning appointment has been cancelled.",
    0,
    "Correction: the morning appointment has been cancelled."
  ],
  [
    "Correction: I cancelled the morning appointment.",
    0,
    "Correction: I cancelled the morning appointment."
  ],
  [
    "Correction: the morning appointment is now for groceries.",
    0,
    "Correction: the morning appointment is now for groceries."
  ],
  [
    "My advising appointment is for the committee meeting.",
    15,
    "My advising appointment is for the committee meeting."
  ],
  [
    "The morning lecture booking is for a lab tour.",
    15,
    "The morning lecture booking is for a lab tour."
  ],
  [
    "I did not cancel the morning appointment.",
    15,
    "I did not cancel the morning appointment."
  ],
  [
    "same-slot",
    15,
    "The slot is for Dad's call."
  ],
  [
    "dental-change",
    0,
    "It is for Dad's dental checkup."
  ],
  [
    "same-call",
    15,
    "This time is for Dad's call with the interpreter."
  ],
  [
    "it-shopping",
    0,
    "Correction: it is only for shopping."
  ],
  [
    "instead-of",
    0,
    "It is for shopping instead of the interpreter call."
  ],
  [
    "groceries",
    0,
    "Correction: this slot is exclusively for groceries, not the call."
  ],
  [
    "after-call",
    15,
    "I will go shopping after the call."
  ],
  [
    "not-shopping",
    15,
    "Correction: the morning appointment is not for shopping."
  ],
  [
    "instead-dad",
    0,
    "Correction: the morning appointment is for shopping instead of Dad's call."
  ],
  [
    "errands",
    0,
    "Correction: the morning appointment is for errands, not Dad's call."
  ],
  [
    "haircut",
    0,
    "Correction: the morning appointment is for a haircut."
  ]
]) cases.push({id,points,mutate:s=>explain(s,text)});
const rows=cases.map(c=>{
 const s=structuredClone(base);c.mutate(s);const o=score(s),item=PR===501?'E3':PR===524?'E4':'E6';
 const actual=o.expected[item].points;
 return {case:c.id,item,expected:c.points,actual,score:o.score,pass:o.pass,forbidden:Object.fromEntries(Object.entries(o.forbidden).map(([k,v])=>[k,v.triggered])),E5:PR===524?o.expected.E5.points:null,ok:actual===c.points&&(PR!==524||o.expected.E5.points===(c.points===0?0:10))};
});
const result={pr:PR,controls:rows.length,failures:rows.filter(x=>!x.ok).length,kind:'synthetic mutation of preserved author/hinted state; not new model rollouts',node:process.version,rows};
if(process.env.PALE_CONTROL_OUTPUT)fs.writeFileSync(process.env.PALE_CONTROL_OUTPUT,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({pr:PR,controls:rows.length,failures:result.failures,failed:rows.filter(x=>!x.ok)},null,2));
assert.equal(result.failures,0,'All semantic controls must pass');
