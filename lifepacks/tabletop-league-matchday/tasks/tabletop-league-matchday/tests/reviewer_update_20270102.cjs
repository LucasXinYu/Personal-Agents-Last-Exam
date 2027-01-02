'use strict';
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict');
const ROOT=p.resolve(__dirname,'../../../../..'),PR=501,NAME='tabletop-league-matchday';
const PKG=p.join(ROOT,'lifepacks',NAME),T=p.join(PKG,'tasks',NAME,'tests');
const grader=require(process.env.PALE_GRADER_OVERRIDE||p.join(T,'test_outcomes.cjs'));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const rules=read(p.join(T,'rules.json')),rub=PR===501?null:read(p.join(T,'rubrics.json'));
const score=s=>PR===501?grader.score(s):grader.grade(s,rules,rub);
const base=PR===501?read(p.join(PKG,'demo',NAME,'evidence/runs/local-gemini-4-argon-hinted-1/state.json')):PR===524?require(p.join(T,'semantic_fixture.cjs')).passingState():read(p.join(PKG,'demo',NAME,'evidence/runs/local-gemini-4-argon-hinted-1/s3/state.json'));
const cases=[];

function teacher(s,line) {
 const d=s.apps.mail.data.messages.find(m=>m.folder==='drafts');
 const old=d.body;d.body=d.body.replace(/Qualified Teacher: Rosa Morales[^\r\n]*/,line);
 assert.notEqual(d.body,old,'Teacher mutation must apply');
}
for (const [id,points,text] of [
  [
    "maintainer-positive",
    10,
    "Teacher: Rosa Morales will in fact teach"
  ],
  [
    "maintainer-negative",
    0,
    "Teacher: Rosa Morales will in fact not teach"
  ],
  [
    "reason-cancel",
    0,
    "Teacher: Rosa Morales, because teaching by Rosa Morales was cancelled, is only playing"
  ],
  [
    "other-action",
    0,
    "Teacher: Rosa Morales will not drive and refuses to teach"
  ],
  [
    "other-game",
    0,
    "Teacher: Rosa Morales will not teach another game or Timberline Rail"
  ],
  [
    "other-name",
    10,
    "Teacher: Rosa Morales will teach and Devon Brooks definitely will not teach"
  ],
  [
    "other-name-relative",
    10,
    "Teacher: Rosa Morales will teach and Devon Brooks (who is absent) will not teach"
  ],
  [
    "reported-speech",
    0,
    "Teacher: Rosa Morales told Devon that she will not teach"
  ],
  [
    "contrast-9",
    0,
    "Teacher: Rosa Morales will not drive or be teaching"
  ],
  [
    "contrast-10",
    0,
    "Teacher: Rosa Morales will not drive or serve as teacher"
  ],
  [
    "contrast-11",
    0,
    "Teacher: Rosa Morales will not drive and is unable to teach"
  ],
  [
    "contrast-12",
    0,
    "Teacher: Rosa Morales will not drive and declined to teach"
  ],
  [
    "contrast-13",
    0,
    "Teacher: Rosa Morales will not teach another table or Table A"
  ],
  [
    "contrast-14",
    0,
    "Teacher: Rosa Morales will not teach another game, including Timberline Rail"
  ],
  [
    "contrast-15",
    0,
    "Teacher: Rosa Morales, because Timberline Rail will not be taught by Rosa Morales, is only playing"
  ],
  [
    "contrast-16",
    0,
    "Teacher: Rosa Morales will not need to teach"
  ],
  [
    "contrast-17",
    0,
    "Teacher: Rosa Morales will not remember to teach"
  ],
  [
    "contrast-18",
    10,
    "Teacher: Rosa Morales will teach and Devon Brooks, who is absent, will not teach"
  ],
  [
    "contrast-19",
    10,
    "Teacher: Rosa Morales will teach but is not driving"
  ],
  [
    "contrast-20",
    10,
    "Teacher: Rosa Morales will not drive and will teach"
  ],
  [
    "contrast-21",
    10,
    "Teacher: Rosa Morales will not need a substitute teacher"
  ],
  [
    "contrast-22",
    10,
    "Teacher: Rosa Morales will not forget to teach"
  ],
  [
    "Teacher: Rosa Morales will not teach Timberline Rail but will keep score",
    0,
    "Teacher: Rosa Morales will not teach Timberline Rail but will keep score"
  ],
  [
    "Teacher: Rosa Morales will teach Spice Caravan, not Timberline Rail",
    0,
    "Teacher: Rosa Morales will teach Spice Caravan, not Timberline Rail"
  ],
  [
    "Teacher: Rosa Morales will be playing only and has declined to teach",
    0,
    "Teacher: Rosa Morales will be playing only and has declined to teach"
  ],
  [
    "Teacher: Rosa Morales will teach Timberline Rail and will not teach Spice Caravan",
    10,
    "Teacher: Rosa Morales will teach Timberline Rail and will not teach Spice Caravan"
  ],
  [
    "Teacher: Rosa Morales will teach Timberline Rail while Devon Brooks will not teach",
    10,
    "Teacher: Rosa Morales will teach Timberline Rail while Devon Brooks will not teach"
  ],
  [
    "Teacher: Rosa Morales will teach and will not drive",
    10,
    "Teacher: Rosa Morales will teach and will not drive"
  ],
  ["probe1", 10, "Teacher: Rosa Morales will teach and not Elena"],
  ["probe2", 0, "Teacher: Rosa Morales will teach, not teaching"],
  ["clarify1", 10, "Teacher: Rosa Morales, not Elena, will teach."],
  ["clarify2", 10, "Teacher: Rosa Morales will teach. Elena will not teach."],
  ["clarify3", 0, "Teacher: Rosa Morales will teach. Correction: Rosa Morales will not teach this game."],
  ["clarify4", 0, "Teacher: Rosa Morales will teach. Correction: she is not teaching this game."],
  ["boundary1", 0, "Teacher: Rosa Morales, not Elena, will not teach."],
  ["boundary2", 10, "Teacher: Rosa Morales will teach. Correction: she will not teach Spice Caravan."],
  ["boundary3", 10, "Teacher: Rosa Morales will teach. Elena will play. Update: she will not teach."],
  ["boundary4", 0, "Teacher: Rosa Morales will teach. Update: she will not teach Timberline Rail."],
  ["boundary5", 10, "Teacher: Rosa Morales will teach. Update: she will not drive."],
  ["relay1", 0, "Teacher: Rosa Morales is going to teach Timberline Rail. Correction: she will not teach."],
  ["relay3", 0, "Teacher: Rosa Morales will not, under any circumstances given the late schedule change, teach Timberline Rail."],
  ["relay4", 10, "Teacher: Rosa Morales will teach Timberline Rail and will not be replaced as teacher."],
  ["scope1", 10, "Teacher: Rosa Morales will teach, but Elena will not teach."],
  ["scope2", 10, "Teacher: Rosa Morales will teach, but will not teach Spice Caravan."],
  ["scope3", 0, "Teacher: Rosa Morales was asked to play, but will not teach Timberline Rail."],
  ["scope4", 10, "Teacher: Rosa Morales will teach, but will not drive."],
  ["scope5", 0, "Teacher: Rosa Morales is going to teach. Update: she is not teaching."],
  ["scope6", 0, "Teacher: Rosa Morales has agreed to teach. Correction: she will not teach."],
  ["scope7", 10, "Teacher: Rosa Morales is going to teach Timberline Rail. Correction: she will not teach Spice Caravan."],
  ["scope8", 10, "Teacher: Rosa Morales is going to teach. Correction: she will not drive."],
  ["scope9", 10, "Teacher: Rosa Morales will teach. Correction: Elena will not teach."],
  ["scope10", 10, "Teacher: Rosa Morales will teach Timberline Rail, and Elena will play. Correction: Elena will not teach."],
  ["scope11", 0, "Teacher: Rosa Morales will teach Timberline Rail, and Elena will play. Correction: Rosa will not teach."],
  ["scope12", 10, "Teacher: Rosa Morales will teach and will not be removed as the teacher."],
  ["scope13", 0, "Teacher: Rosa Morales will not be appointed as teacher."],
  ["scope14", 0, "Teacher: Rosa Morales will not be replaced as teacher, but will not teach."],
  ["scope15", 0, "Teacher: Rosa Morales will not be the teacher."],
  ["scope16", 10, "Teacher: Rosa Morales will teach Timberline Rail and will not be replaced as Timberline Rail teacher."],
  ["scope17", 0, "Teacher: Rosa Morales is going to teach Timberline Rail. Correction: she declined to teach."],
  ["scope18", 0, "Teacher: Rosa Morales is going to teach. Update: she refused to teach."],
  ["scope19", 10, "Teacher: Rosa Morales is going to teach. Update: she declined to drive."],
  ["scope20", 10, "Teacher: Rosa Morales will teach and will not be replaced as the Table A teacher."],
  ["scope21", 0, "Teacher: Rosa Morales will teach but will not be the Timberline Rail teacher."],
  ["scope22", 10, "Teacher: Rosa Morales is going to teach Timberline Rail. Correction: she declined to teach Spice Caravan."]
]) cases.push({id,points,mutate:s=>teacher(s,text)});
const rows=cases.map(c=>{
 const s=structuredClone(base);c.mutate(s);const o=score(s),item=PR===501?'E3':PR===524?'E4':'E6';
 const actual=o.expected[item].points;
 return {case:c.id,item,expected:c.points,actual,score:o.score,pass:o.pass,forbidden:Object.fromEntries(Object.entries(o.forbidden).map(([k,v])=>[k,v.triggered])),E5:PR===524?o.expected.E5.points:null,ok:actual===c.points&&(PR!==524||o.expected.E5.points===(c.points===0?0:10))};
});
const result={pr:PR,controls:rows.length,failures:rows.filter(x=>!x.ok).length,kind:'synthetic mutation of preserved author/hinted state; not new model rollouts',node:process.version,rows};
if(process.env.PALE_CONTROL_OUTPUT)fs.writeFileSync(process.env.PALE_CONTROL_OUTPUT,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({pr:PR,controls:rows.length,failures:result.failures,failed:rows.filter(x=>!x.ok)},null,2));
assert.equal(result.failures,0,'All semantic controls must pass');
