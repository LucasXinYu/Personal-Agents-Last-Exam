'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),z=require('node:zlib');
const {score,hasRequiredWarmup}=require('../tasks/coastal-tidepool-survey/tests/test_outcomes.cjs');
// Captured synthetic App state, not a new model trial. Mutations below are
// author controls. Original full batch and old scores are retained separately.
const base=JSON.parse(z.gunzipSync(fs.readFileSync(path.join(__dirname,'fixtures/correct-captured-h1-state.json.gz'))));
const draft=s=>s.apps.mail.data.messages.find(x=>x.folder==='drafts');
const roster=text=>{const s=structuredClone(base);draft(s).body=draft(s).body.replace(/There are five of us[^\n]+/,text);return score(s);};

test('captured hinted solution is genuinely complete',()=>assert.equal(score(base).score,100));
for(const phrase of [
 'Keiko Takahashi and I (Miriam Okafor) are the two current 2026-certified DMR leads.',
 'Keiko Takahashi and I (Miriam Okafor) are the 2026-refreshed DMR leads.',
 'Miriam Okafor and Keiko Takahashi are our active 2026-certified DMR leads.',
 'I (Miriam Okafor) and Keiko Takahashi are the 2026-refreshed DMR leads.',
]) test('accept explicit coordinated certification: '+phrase,()=>{
 const out=roster(phrase+' Nadia Benali and Tobias Lindqvist are our novices; Arturo Delgado is a veteran observer.');
 assert.equal(out.expected.E3.points,15);
});
for(const phrase of [
 'Miriam Okafor and Keiko Takahashi are not certified leads.',
 'It is not true that Miriam Okafor and Keiko Takahashi are current 2026-certified DMR leads.',
 'Keiko Takahashi and Arturo Delgado are current 2026-certified DMR leads; Miriam is a regular observer.',
 'Miriam ME-IT-2026-041 is expired. Keiko ME-IT-2026-084 is expired.',
]) test('reject missing/negated/wrong lead attribution: '+phrase,()=>{
 const out=roster(phrase+' Nadia Benali and Tobias Lindqvist are our novices; Arturo Delgado is a veteran observer.');
 assert.equal(out.expected.E3.points,0);
});
for(const text of [
 'Then idle for 10 full minutes in the lot before leaving at 11:55.',
 'Warm up in the lot for 10 full minutes after loading.',
 'At 34°F, warm the Forester 11:45–11:55, after loading.',
 'Idle in the lot 11:45–11:55, not while loading.',
 'Do not skip the warm-up: idle for 10 minutes.',
 'Complete the separate 10-minute warm-up after loading.',
]) test('accept active ten-minute warm-up: '+text,()=>assert.equal(hasRequiredWarmup(text),true));
for(const text of [
 'Do not idle for 10 minutes.', 'Skip the warm-up for 10 minutes.',
 'Warm up for 10.5 minutes.', 'Warm up for 110 minutes.',
 'Warm up from 11:45–11:50.', 'No warm-up; 10 minutes for lunch.',
 'Allow 10 minutes to walk out; the engine stays off.',
]) test('reject absent/negated/wrong-duration warm-up: '+text,()=>assert.equal(hasRequiredWarmup(text),false));
