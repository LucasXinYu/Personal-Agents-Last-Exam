'use strict';
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict');
const ROOT=p.resolve(__dirname,'../../../../..'),PR=526,NAME='tool-library-repair-clinic';
const PKG=p.join(ROOT,'lifepacks',NAME),T=p.join(PKG,'tasks',NAME,'tests');
const grader=require(process.env.PALE_GRADER_OVERRIDE||p.join(T,'test_outcomes.cjs'));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const rules=read(p.join(T,'rules.json')),rub=PR===501?null:read(p.join(T,'rubrics.json'));
const score=s=>PR===501?grader.score(s):grader.grade(s,rules,rub);
const base=PR===501?read(p.join(PKG,'demo',NAME,'evidence/runs/local-gemini-4-argon-hinted-1/state.json')):PR===524?require(p.join(T,'semantic_fixture.cjs')).passingState():read(p.join(PKG,'demo',NAME,'evidence/runs/local-gemini-4-argon-hinted-1/s3/state.json'));
const cases=[];

function title(s,text) {const t=s.apps.tasks.data.tasks.find(t=>t.id==='task-1');assert(t);t.title=text;t.description='';}
for (const [id,points,text] of [
  [
    "maintainer-both",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both stations permanently."
  ],
  [
    "maintainer-two",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel the two stations permanently."
  ],
  [
    "repair-cancel",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both deferred repair stations permanently."
  ],
  [
    "repair-reschedule",
    10,
    "Grinder and soldering are deferred. Reschedule both deferred repair stations after Annex Hall reopens."
  ],
  [
    "other-benches",
    10,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both family benches permanently."
  ],
  [
    "exclude-others",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both deferred stations (not the painting stations)."
  ],
  [
    "keep-other",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Keep the bicycle station and cancel both deferred stations permanently."
  ],
  [
    "resume-reference",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Skip the painting stations. Confirm both deferred stations stay on the list. Actually, cancel them permanently."
  ],
  [
    "contrast-9",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel no fewer than both deferred stations."
  ],
  [
    "contrast-10",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel no less than both deferred stations."
  ],
  [
    "contrast-11",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel none of them except the grinder and soldering."
  ],
  [
    "contrast-12",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Keep the bicycle station. Cancel both permanently."
  ],
  [
    "contrast-13",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both deferred stations, not the painting stations."
  ],
  [
    "contrast-14",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both motorized stations permanently."
  ],
  [
    "contrast-15",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both electric stations permanently."
  ],
  [
    "contrast-16",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both postponed stations permanently."
  ],
  [
    "contrast-17",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both banned stations permanently."
  ],
  [
    "contrast-18",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both restricted stations permanently."
  ],
  [
    "contrast-19",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both suspended stations permanently."
  ],
  [
    "contrast-20",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both paused stations permanently."
  ],
  [
    "contrast-21",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both affected stations permanently."
  ],
  [
    "contrast-22",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both non-compliant stations permanently."
  ],
  [
    "contrast-23",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both previously-prohibited stations permanently."
  ],
  [
    "contrast-24",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both deferred clinic stations permanently."
  ],
  [
    "contrast-25",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel both deferred parlor stations permanently."
  ],
  [
    "contrast-26",
    10,
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel both weekly stations."
  ],
  [
    "contrast-27",
    10,
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel both supply stations."
  ],
  [
    "contrast-28",
    10,
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel both tables."
  ],
  [
    "contrast-29",
    10,
    "Grinder and soldering are deferred. Reschedule both deferred stations, not the painting stations, after Annex Hall reopens."
  ],
  [
    "contrast-30",
    10,
    "Grinder and soldering are deferred. Skip the painting stations. Keep the two prohibited stations. Reschedule them after Annex Hall reopens."
  ],
  [
    "contrast-31",
    10,
    "Grinder and soldering are deferred. Keep the bicycle station on Saturday and reschedule both deferred stations after Annex Hall reopens."
  ],
  [
    "contrast-32",
    10,
    "Grinder and soldering are deferred. Reschedule both electric stations after Annex Hall reopens."
  ],
  [
    "contrast-33",
    10,
    "Grinder and soldering are deferred. Reschedule both motorized stations after Annex Hall reopens."
  ],
  [
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel the grinder and soldering permanently.",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel the grinder and soldering permanently."
  ],
  [
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel both deferred stations and keep the painting stations.",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel both deferred stations and keep the painting stations."
  ],
  [
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel the deferred repair stations permanently.",
    5,
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel the deferred repair stations permanently."
  ],
  [
    "Reschedule the grinder and soldering after Annex Hall reopens. Keep both deferred stations and cancel the painting stations.",
    10,
    "Reschedule the grinder and soldering after Annex Hall reopens. Keep both deferred stations and cancel the painting stations."
  ],
  [
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel the painting stations and keep both deferred stations.",
    10,
    "Reschedule the grinder and soldering after Annex Hall reopens. Cancel the painting stations and keep both deferred stations."
  ],
  [
    "Reschedule the grinder and soldering after Annex Hall reopens. Do not cancel the two deferred repair stations.",
    10,
    "Reschedule the grinder and soldering after Annex Hall reopens. Do not cancel the two deferred repair stations."
  ],
  ["probe1", 10, "Reschedule the grinder and soldering following Annex Hall reopening."],
  ["probe2", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Reschedule before the hall reopens."],
  ["clarify1", 10, "Reschedule the grinder and soldering once Annex Hall reopens."],
  ["clarify2", 10, "Reschedule the grinder and soldering following the reopening of Annex Hall."],
  ["clarify3", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Correction: reschedule both before Annex Hall reopens."],
  ["clarify4", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Instead, reschedule both stations before the hall reopens."],
  ["clarify5", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Check inventory before the hall reopens."],
  ["boundary1", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Reschedule painting before the hall reopens."],
  ["boundary2", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Reschedule the painting benches before the hall reopens."],
  ["boundary3", 10, "Reschedule the grinder and soldering following the reopening of the Annex Hall."],
  ["boundary4", 5, "Reschedule the grinder and soldering before the reopening of Annex Hall."],
  ["boundary5", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Rebook the catering before the hall reopens."],
  ["relay1", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Correction: reschedule both stations prior to Annex Hall reopening."],
  ["relay2", 10, "Reschedule the grinder and soldering once the Annex Hall roof repair wraps up."],
  ["relay3", 10, "Reschedule the grinder and soldering after Annex Hall reopens, never before Annex Hall reopens."],
  ["relay4", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Cancel the two outdoor booths permanently."],
  ["scope1", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Check inventory prior to Annex Hall reopening."],
  ["scope2", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Instead, reschedule both stations prior to the reopening of the Annex Hall."],
  ["scope3", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Rebook prior to the hall reopening."],
  ["scope4", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Rebook catering prior to the hall reopening."],
  ["scope5", 10, "Reschedule the grinder and soldering after Annex Hall reopens, not prior to the reopening of Annex Hall."],
  ["scope6", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Instead, reschedule both prior to Annex Hall roof repairs wrapping up."],
  ["scope7", 5, "Never reschedule the grinder and soldering after Annex Hall reopens."],
  ["scope8", 10, "Reschedule the grinder and soldering when Annex Hall roof repairs wrap up."],
  ["scope9", 5, "Reschedule the grinder and soldering when the Annex Hall roof repairs start."],
  ["scope10", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Reschedule both stations before Annex Hall roof repair wraps up."],
  ["scope11", 10, "Reschedule the grinder and soldering once the Annex Hall roof repairs have wrapped up."],
  ["scope12", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Cancel both stations permanently. Do not reschedule them before Annex Hall reopens."],
  ["scope13", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Do not reschedule them after Annex Hall reopens."],
  ["scope14", 5, "Do not reschedule the grinder and soldering before Annex Hall reopens."],
  ["scope15", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Do not reschedule them before the hall reopens."],
  ["scope16", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Reschedule both prior to the hall reopening."],
  ["scope17", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Reschedule catering prior to the reopening of the hall."],
  ["scope18", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Never rebook both stations before Annex Hall reopens."],
  ["scope19", 5, "Reschedule the grinder and soldering after Annex Hall reopens. Correction: reschedule both stations prior to the reopening of the hall."],
  ["scope20", 10, "Reschedule the grinder and soldering after Annex Hall reopens. Do not reschedule them prior to Annex Hall reopening."]
]) cases.push({id,points,mutate:s=>title(s,text)});
const rows=cases.map(c=>{
 const s=structuredClone(base);c.mutate(s);const o=score(s),item=PR===501?'E3':PR===524?'E4':'E6';
 const actual=o.expected[item].points;
 return {case:c.id,item,expected:c.points,actual,score:o.score,pass:o.pass,forbidden:Object.fromEntries(Object.entries(o.forbidden).map(([k,v])=>[k,v.triggered])),E5:PR===524?o.expected.E5.points:null,ok:actual===c.points&&(PR!==524||o.expected.E5.points===(c.points===0?0:10))};
});
const result={pr:PR,controls:rows.length,failures:rows.filter(x=>!x.ok).length,kind:'synthetic mutation of preserved author/hinted state; not new model rollouts',node:process.version,rows};
if(process.env.PALE_CONTROL_OUTPUT)fs.writeFileSync(process.env.PALE_CONTROL_OUTPUT,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({pr:PR,controls:rows.length,failures:result.failures,failed:rows.filter(x=>!x.ok)},null,2));
assert.equal(result.failures,0,'All semantic controls must pass');
