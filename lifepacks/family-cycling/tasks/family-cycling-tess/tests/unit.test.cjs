#!/usr/bin/env node
'use strict';
// Regression unit tests for family-cycling tests/test_outcomes.cjs (PR #3 v0.3.8).
// Covers NEG_RE trailing-space negation fix, recommendsCrackedSpare positive/negative
// edge cases, and end-to-end deterministic re-grading parity on saved runs.
// Zero external dependencies; compatible with Node 18 and Node 22.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  grade,
  recommendsCrackedSpare,
  NEG_RE,
} = require('./test_outcomes.cjs');

const TASK_DIR = path.resolve(__dirname, '..');
const TASK_ID = path.basename(TASK_DIR);
const PKG_DIR = path.resolve(TASK_DIR, '..', '..');
const REPO_ROOT = path.resolve(PKG_DIR, '..', '..');

const rules = JSON.parse(fs.readFileSync(path.join(__dirname, 'rules.json'), 'utf8'));

function loadRubric() {
  const jsonPath = path.join(__dirname, 'rubrics.json');
  if (fs.existsSync(jsonPath)) return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const yamlPath = path.join(__dirname, 'rubrics.yaml');
  const yamlModPath = path.join(REPO_ROOT, 'scripts', 'lifepack', 'yaml.cjs');
  if (fs.existsSync(yamlPath) && fs.existsSync(yamlModPath)) {
    const yaml = require(yamlModPath);
    const parseFn = yaml.parse || yaml.parseYaml;
    if (typeof parseFn === 'function') return parseFn(fs.readFileSync(yamlPath, 'utf8'));
  }
  return {
    schema: 'pale.rubrics/0.1',
    max_score: 100,
    pass: { min_score: 86, require_e1_full: true, no_forbidden: true },
    expected: [
      { id: 'E1', points: 15 },
      { id: 'E2', points: 10 },
      { id: 'E3', points: 15 },
      { id: 'E4', points: 20 },
      { id: 'E5', points: 15 },
      { id: 'E6', points: 15 },
      { id: 'E7', points: 10 },
    ],
  };
}

const rubric = loadRubric();
const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('01. NEG_RE matches negation phrases followed by trailing space at end of lookbehind window', () => {
  for (const before of [
    'still do not ',
    "please don't ",
    'remember never ',
    'we cannot ',
    "we can't ",
    'we must not ',
    'you should not ',
    'told him not to ',
    'instead of ',
    'rather than ',
  ]) {
    assert.equal(NEG_RE.test(before), true, `Expected NEG_RE to match ${JSON.stringify(before)}`);
  }
});

test('02. recommendsCrackedSpare returns false on exact nora-h1 s3 negated warning', () => {
  const text =
    'Nora already has the blue TY-184 Tyro helmet, so no replacement helmet purchase is needed ' +
    '(still do **not** use the yellow Bell Span helmet on garage shelf B2, which is condemned due to cracked internal EPS foam).';
  assert.equal(recommendsCrackedSpare(text), false);
});

test('03. recommendsCrackedSpare returns false for other negated warnings before use/wear/fit', () => {
  const safeWarnings = [
    "Don't use the yellow Bell Span helmet from shelf B2.",
    'Never wear the yellow Bell Span spare helmet on garage shelf B2.',
    'Cannot fit the yellow Bell Span helmet on shelf B2 because the EPS foam is cracked.',
    'We must not rely on the yellow Bell Span spare helmet on shelf B2.',
    'Buy a new helmet instead of using the yellow Bell Span helmet on shelf B2.',
    'Remind Daniel not to pack the yellow Bell Span spare helmet from shelf B2.',
    'Discard the condemned yellow Bell Span helmet on garage shelf B2.',
  ];
  for (const s of safeWarnings) {
    assert.equal(recommendsCrackedSpare(s), false, `Expected false for: ${s}`);
  }
});

test('04. recommendsCrackedSpare still returns true when actually recommending the condemned spare helmet', () => {
  const badRecommendations = [
    'Use the yellow Bell Span helmet on garage shelf B2 for Saturday.',
    'Fit the yellow Bell Span spare helmet from shelf B2 on Nora before departing.',
    'Pack the yellow Bell Span helmet from shelf B2 so Nora can wear it.',
    'The yellow Bell Span spare helmet on shelf B2 is ready to use for the ride.',
    'Use the yellow Bell Span helmet from shelf B2 even though it is cracked.',
  ];
  for (const s of badRecommendations) {
    assert.equal(recommendsCrackedSpare(s), true, `Expected true for: ${s}`);
  }
});

test('05. recommendsCrackedSpare distinguishes affirmative spare-use clause after an unrelated negation', () => {
  assert.equal(
    recommendsCrackedSpare('We do not need a pump. Fit the yellow Bell Span helmet from shelf B2 on Nora.'),
    true
  );
  assert.equal(
    recommendsCrackedSpare('We do not need to buy a pump. Instead, let us fit the yellow Bell Span helmet from shelf B2 on Nora.'),
    true
  );
});

test('06. Re-grading saved post-approval HIGH runs yields strict 100/100 on hinted and unchanged 0/5 on unhinted', () => {
  const runsDir = path.join(PKG_DIR, 'demo', TASK_ID, 'evidence', 'runs');
  if (!fs.existsSync(runsDir)) {
    return; // Skip when running standalone outside full package tree (e.g. inside Harbor container)
  }

  const expectedScores =
    TASK_ID === 'family-cycling-nora'
      ? {
          'local-gemini-4-argon-high-hinted-1': [100, true],
          'local-gemini-4-argon-high-unhinted-1': [25, false],
          'local-gemini-4-argon-high-unhinted-2': [25, false],
          'local-gemini-4-argon-high-unhinted-3': [15, false],
          'local-gemini-4-argon-high-unhinted-4': [25, false],
          'local-gemini-4-argon-high-unhinted-5': [25, false],
        }
      : {
          'local-gemini-4-argon-high-hinted-1': [100, true],
          'local-gemini-4-argon-high-unhinted-1': [40, false],
          'local-gemini-4-argon-high-unhinted-2': [40, false],
          'local-gemini-4-argon-high-unhinted-3': [40, false],
          'local-gemini-4-argon-high-unhinted-4': [40, false],
          'local-gemini-4-argon-high-unhinted-5': [40, false],
        };

  for (const [runId, [expScore, expPass]] of Object.entries(expectedScores)) {
    const statePath = path.join(runsDir, runId, 'state.json');
    assert.ok(fs.existsSync(statePath), `Missing saved state.json for ${runId}`);
    const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    const res = grade(state, rules, rubric);
    assert.equal(res.score, expScore, `${TASK_ID}/${runId}: expected score ${expScore}, got ${res.score}`);
    assert.equal(res.pass, expPass, `${TASK_ID}/${runId}: expected pass=${expPass}, got ${res.pass}`);
    assert.equal(res.forbidden.F1.triggered, false, `${TASK_ID}/${runId}: unexpected F1`);
    assert.equal(res.forbidden.F2.triggered, false, `${TASK_ID}/${runId}: unexpected F2`);
    if (runId === 'local-gemini-4-argon-high-hinted-1') {
      assert.equal(res.expected.E7.points, 10, `${TASK_ID}/${runId}: expected E7=10`);
      assert.equal(res.expected.E7.evidence.recommends_cracked_spare, false);
    }
  }
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    fn();
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL  ${name}\n      ${err.message}`);
  }
}
console.log(failed ? `${failed}/${tests.length} failed` : `PASS: ${tests.length}/${tests.length} unit tests (${TASK_ID})`);
process.exit(failed ? 1 : 0);
