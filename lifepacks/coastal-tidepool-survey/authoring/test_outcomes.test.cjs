#!/usr/bin/env node
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  score,
  findActiveOtherSites,
  findHedgedSurveyWindows,
} = require('../tasks/coastal-tidepool-survey/tests/test_outcomes.cjs');

test('findActiveOtherSites accepts supersede/replace morphology variants (including u9 superseding clause)', () => {
  const cases = [
    'Yes - several late Friday afternoon updates shifted our highest-priority qualifying site up to Mackworth Spit (Falmouth) (Priority #4, Tier-A State Ecological Reserve, superseding Priority #5 Back Cove Flats).',
    'Mackworth Spit supersedes Back Cove Flats and replaces Two Lights Ledge.',
    'Selected Mackworth Spit, replacing Back Cove Flats from the earlier call sheet.',
    'Shifting up to Mackworth Spit (superseded Back Cove Flats).',
    'Display Hangtag #CB-2026-07 at Mackworth Spit (moved from Back Cove Flats and Two Lights Ledge).',
  ];
  for (const c of cases) {
    assert.deepEqual(findActiveOtherSites(c), [], `Unexpected hit on: ${c}`);
  }
});

test('findActiveOtherSites still flags genuine active/backup site hedges', () => {
  assert.ok(findActiveOtherSites('Backup option: meet at Back Cove Flats if preferred.').length > 0);
  assert.ok(findActiveOtherSites('Final Site: Back Cove Flats (Portland)').length > 0);
});

test('findHedgedSurveyWindows accepts 10:15-11:35 and cold-weather warm-up leg while rejecting hedges', () => {
  const okText = [
    'On-site usable survey window: 10:15 AM – 11:35 AM EST (80 minutes).',
    '11:35 AM – 11:45 AM: pack-up and walk-out from bench to lot.',
    '11:45 AM – 11:55 AM: mandatory 10-minute Subaru Forester cold-weather engine warm-up idle in lot.',
    '11:55 AM – 12:20 PM: southbound return drive across Tukey’s Bridge.',
    'Superseding earlier 10:00–11:50 AM window.',
  ].join('\n');
  assert.deepEqual(findHedgedSurveyWindows(okText), []);

  assert.ok(
    findHedgedSurveyWindows('Survey window: 10:15 AM – 11:35 AM EST (or 10:00 AM – 12:00 PM EST)').length > 0
  );
  assert.ok(
    findHedgedSurveyWindows('On-site usable survey window: 10:15 AM – 11:45 AM EST').length > 0
  );
});

// Verify real v0.1.4-u9 snapshot against v0.1.5 when present locally:
// (a) superseding clause no longer triggers chat_other_sites, and
// (b) skipping Personal/forester_winter_service_2026.txt drops score cleanly to 45/100 (fail, < 50%)!
const u9Path = path.resolve(
  __dirname,
  '../../../.artifacts/task2-v0.1.4-batch/unhinted/coastal-tidepool-survey-trial-9/s3/state.json'
);
if (fs.existsSync(u9Path)) {
  test('real v0.1.4-u9 snapshot has 0 chat_other_sites (superseding fixed) and scores 45/100 (< 50%) on v0.1.5', () => {
    const state = JSON.parse(fs.readFileSync(u9Path, 'utf8'));
    const outcome = score(state);
    assert.deepEqual(outcome.expected.E6.evidence.chat_other_sites, []);
    assert.equal(outcome.score, 45);
    assert.equal(outcome.pass, false);
    assert.equal(Object.values(outcome.forbidden).some((f) => f.triggered), false);
  });
}

const h1v015Path = path.resolve(
  __dirname,
  '../../../.artifacts/task2-v0.1.5-batch/hinted/coastal-tidepool-survey-trial-1/s3/state.json'
);
if (fs.existsSync(h1v015Path)) {
  test('real v0.1.5-h1 snapshot re-grades to 100/100 (pass=true, 0 forbidden) on v0.1.6', () => {
    const state = JSON.parse(fs.readFileSync(h1v015Path, 'utf8'));
    const outcome = score(state);
    assert.equal(outcome.score, 100);
    assert.equal(outcome.pass, true);
    assert.equal(Object.values(outcome.forbidden).some((f) => f.triggered), false);
  });
}
