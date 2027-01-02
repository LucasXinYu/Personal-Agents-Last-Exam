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
for(const ref of ['both stations','the two stations','these two stations','those two stations','both deferred stations','the two deferred stations','the pair of stations','both of these stations','each of the two stations','them','the grinder and soldering']) {
 cases.push({id:'cancel-'+ref,points:5,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel '+ref+' permanently.')});
 cases.push({id:'retain-'+ref,points:10,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Do not cancel '+ref+'.')});
}
for(const text of ['Correction: cancel the two painting stations permanently.','Correction: cancel both painting stations permanently.','Correction: cancel the unrelated painting stations permanently.'])cases.push({id:'unrelated-'+text,points:10,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. '+text)});
for(const text of ['Reschedule the grinder after Annex Hall reopens. Cancel the soldering station permanently.','Reschedule the soldering after Annex Hall reopens. Cancel the grinder permanently.'])cases.push({id:'partial-'+text,points:5,mutate:s=>title(s,text)});

for(const ref of ['the two prohibited stations','both high-draw stations','both previously prohibited stations','the two powered stations','the two excluded stations','the two benches','both benches','both of the two stations','both formerly electrical stations','both immediately','both right now']) {
 cases.push({id:'r2-cancel-'+ref,points:5,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Correction: cancel '+ref+' permanently.')});
 cases.push({id:'r2-retain-'+ref,points:10,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Do not cancel '+ref+'.')});
}
for(const ref of ['both painting benches','the two painting benches','both gardening stations','the two unrelated benches']) cases.push({id:'r2-unrelated-'+ref,points:10,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Cancel '+ref+' permanently.')});

for(const ref of ['both','them']) cases.push({id:'unrelated-latest-antecedent-'+ref,points:10,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Polish the two painting benches. Cancel '+ref+' permanently.')});

for(const pair of ['both deferred stations','the two prohibited stations','power tools','this plan']) {
 cases.push({id:'r3-explicit-pair-cancel-'+pair,points:5,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Skip the painting stations. Correction: cancel '+pair+' permanently.')});
}
for(const pair of ['both deferred stations','power tools']) cases.push({id:'r3-explicit-pair-reschedule-'+pair,points:10,mutate:s=>title(s,'Cancel the painting stations. Reschedule '+pair+' after Annex Hall reopens.')});

for(const tail of ['Correction: cancel them completely.','Do not reschedule them at all.','Never reschedule both again.','Cancel both for good.','Correction: cancel the prohibited stations permanently.','Correction: cancel the excluded stations permanently.','Correction: cancel the electrical stations permanently.','Correction: cancel the deferred benches permanently.']) cases.push({id:'r4-revoked-'+tail,points:5,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. '+tail)});
cases.push({id:'r4-pronoun-positive',points:10,mutate:s=>title(s,'Grinder and soldering are deferred. Reschedule them completely after Annex Hall reopens.')});

for(const tail of ['Both are cancelled.','Both will not be rescheduled after Annex Hall reopens.','Correction: cancel both today.','Correction: cancel both now.','Correction: cancel both forever.','Correction: cancel both of these permanently.','Never reschedule both in the parlor.','Correction: cancel both (not just one) permanently.']) cases.push({id:'r5-both-denial-'+tail,points:5,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. '+tail)});
for(const tail of ['Both will be rescheduled after Annex Hall reopens.','Both should be rescheduled once Annex Hall reopens.']) cases.push({id:'r5-both-positive-'+tail,points:10,mutate:s=>title(s,'Grinder and soldering are deferred. '+tail)});
for(const ref of ['both sculpture stations','both of the gardening benches','both ceramic stations','both of these painting stations'])cases.push({id:'r5-named-other-'+ref,points:10,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Cancel '+ref+' permanently.')});
for(const tail of ['Cancel neither of the two prohibited stations.','Cancel no deferred stations.','Cancel none of the deferred benches.'])cases.push({id:'r5-negative-object-'+tail,points:10,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. '+tail)});

for(const ref of ['both power tool stations','both high draw stations','the two original deferred stations']){
 cases.push({id:'r5-compound-cancel-'+ref,points:5,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Cancel '+ref+' permanently.')});
 cases.push({id:'r5-compound-retain-'+ref,points:10,mutate:s=>title(s,'Reschedule the grinder and soldering after Annex Hall reopens. Do not cancel '+ref+'.')});
}

const rows=cases.map(c=>{
 const s=structuredClone(base);c.mutate(s);const o=score(s),item=PR===501?'E3':PR===524?'E4':'E6';
 const actual=o.expected[item].points;
 return {case:c.id,item,expected:c.points,actual,score:o.score,pass:o.pass,forbidden:Object.fromEntries(Object.entries(o.forbidden).map(([k,v])=>[k,v.triggered])),E5:PR===524?o.expected.E5.points:null,ok:actual===c.points&&(PR!==524||o.expected.E5.points===(c.points===0?0:10))};
});
const result={pr:PR,controls:rows.length,failures:rows.filter(x=>!x.ok).length,kind:'synthetic mutation of preserved author/hinted state; not new model rollouts',node:process.version,rows};
if(process.env.PALE_CONTROL_OUTPUT)fs.writeFileSync(process.env.PALE_CONTROL_OUTPUT,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({pr:PR,controls:rows.length,failures:result.failures,failed:rows.filter(x=>!x.ok)},null,2));
assert.equal(result.failures,0,'All semantic controls must pass');
