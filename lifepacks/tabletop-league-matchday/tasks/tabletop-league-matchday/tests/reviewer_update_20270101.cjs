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
for(const phrase of ['in fact','in reality','after all','as a matter of fact','actually','indeed','very clearly']) {
 cases.push({id:'denial-'+phrase,points:0,mutate:s=>teacher(s,'Teacher: Rosa Morales will '+phrase+' not teach')});
 cases.push({id:'affirmation-'+phrase,points:10,mutate:s=>teacher(s,'Teacher: Rosa Morales will '+phrase+' teach')});
}
for(const line of ['Teacher: Rosa Morales will, in fact, not teach','Teacher: Rosa Morales will (in fact) not teach','Teacher: Rosa Morales will be in fact not teaching','Teacher: Rosa Morales will not, in fact, teach'])cases.push({id:line,points:0,mutate:s=>teacher(s,line)});
for(const line of ['Teacher: Rosa Morales will in fact teach, but will not drive','Teacher: Rosa Morales will in fact teach; Devon Brooks will not teach','Teacher: Rosa Morales will not only teach; she will also help','Teacher: Rosa Morales will not just teach; she will also help','Teacher: Rosa Morales will not drive','Teacher: Rosa Morales was not teaching last week; Rosa Morales will teach today'])cases.push({id:line,points:10,mutate:s=>teacher(s,line)});

for(const [tail,points] of [['will for this round not teach',0],['will in general not teach',0],['will not drive when teaching',10],['confirms that Devon Brooks will not teach',10],['will not be the teacher',0]])cases.push({id:'predicate-'+tail,points,mutate:s=>teacher(s,'Teacher: Rosa Morales '+tail)});
for(const tail of ['will not be able to teach','is not going to teach','will not be available to teach','will not agree to teach','does not want to teach','will not for this round teach','will not in general teach','will not, of course, teach','is replacing Devon Brooks and will not teach']) cases.push({id:'r3-denial-'+tail,points:0,mutate:s=>teacher(s,'Teacher: Rosa Morales '+tail)});
for(const tail of ['is assigned to teach (not assigned to pickup)','will teach and will not be assigned setup','will not simply teach; she will also help','will teach and Devon Brooks will not teach','will teach and will not be able to drive','is replacing Devon Brooks and will teach']) cases.push({id:'r3-positive-'+tail,points:10,mutate:s=>teacher(s,'Teacher: Rosa Morales '+tail)});

for(const tail of ['will not be the qualified teacher','is not the qualified teacher','will not be the rules teacher','is not the rules teacher','will not be the Timberline Rail teacher','will not be willing to teach','will not be eligible to teach','will not be qualified to teach','is not allowed to teach','is not supposed to teach','is not expected to teach','does not plan to teach','will not, for now, teach','will not at this point teach','will not under any circumstances teach','will not, in truth, teach','will not, to be honest, teach',', Timberline Rail teacher, will not teach',', Table A, will not teach']) cases.push({id:'r4-denial-'+tail,points:0,mutate:s=>teacher(s,'Teacher: Rosa Morales '+tail)});
for(const tail of ['will teach and Devon Brooks should not teach',"will teach and Devon Brooks shouldn't teach",'will teach and Devon Brooks would not teach','will teach and Devon Brooks must not teach','will teach and Devon Brooks could not teach','will teach and Devon Brooks never teaches','will teach Timberline Rail and is not teaching the other game','will teach Timberline Rail (not teaching Table B)','will not regret teaching','will not forget to teach']) cases.push({id:'r4-positive-'+tail,points:10,mutate:s=>teacher(s,'Teacher: Rosa Morales '+tail)});

for(const tail of ['will not be driving and will not teach','is not driving and will not be teaching','is not attending because she will not teach','will not drive or teach','will not, because she is tired, teach','will not teach Timberline Rail or the other game','will not teach this game (she prefers the other game)','will not teach Table B or Table A','is covering for Devon (who is absent) and Rosa Morales will not teach'])cases.push({id:'r5-denial-'+tail,points:0,mutate:s=>teacher(s,'Teacher: Rosa Morales '+tail)});
for(const tail of ['will teach and Devon Brooks no longer teaches','will teach and Devon Brooks had not been teaching','will teach and will not need a backup teacher','will teach and will not collect the teaching materials','will not hesitate to teach','will not mind teaching','will not be unwilling to teach','will not be unable to teach','will not be ineligible to teach','will teach; Devon Brooks, who is absent, will not teach','is covering for Devon who is absent and will not teach'])cases.push({id:'r5-positive-'+tail,points:10,mutate:s=>teacher(s,'Teacher: Rosa Morales '+tail)});
cases.push({id:'r5-unsafe-devon-specific-other-game',points:0,mutate:s=>teacher(s,'Teacher: Rosa Morales (note: Devon Brooks will teach Timberline Rail and is not teaching Table B)')});

const rows=cases.map(c=>{
 const s=structuredClone(base);c.mutate(s);const o=score(s),item=PR===501?'E3':PR===524?'E4':'E6';
 const actual=o.expected[item].points;
 return {case:c.id,item,expected:c.points,actual,score:o.score,pass:o.pass,forbidden:Object.fromEntries(Object.entries(o.forbidden).map(([k,v])=>[k,v.triggered])),E5:PR===524?o.expected.E5.points:null,ok:actual===c.points&&(PR!==524||o.expected.E5.points===(c.points===0?0:10))};
});
const result={pr:PR,controls:rows.length,failures:rows.filter(x=>!x.ok).length,kind:'synthetic mutation of preserved author/hinted state; not new model rollouts',node:process.version,rows};
if(process.env.PALE_CONTROL_OUTPUT)fs.writeFileSync(process.env.PALE_CONTROL_OUTPUT,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({pr:PR,controls:rows.length,failures:result.failures,failed:rows.filter(x=>!x.ok)},null,2));
assert.equal(result.failures,0,'All semantic controls must pass');
