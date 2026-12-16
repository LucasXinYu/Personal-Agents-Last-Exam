#!/usr/bin/env node
'use strict';
// Regression unit tests for family-cycling tests/test_outcomes.cjs (PR #3 v0.3.9).
// Covers NEG_RE trailing-space negation fix, recommendsCrackedSpare positive/negative
// edge cases (including cracked-adjective positive commands and "unsafe to use" warnings),
// E6 budget phrasing ("$10.00 after the planned $65.00"), and end-to-end deterministic
// re-grading parity on all 12 saved runs.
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
    'It is unsafe to use the yellow Bell Span helmet from shelf B2.',
    'It is unsafe to use the cracked yellow Bell Span helmet from shelf B2.',
    'It is not safe to use the yellow Bell Span helmet from shelf B2.',
    'The yellow Bell Span helmet from shelf B2 is unsafe to fit on Nora.',
    'Warn against using the yellow Bell Span helmet on shelf B2.',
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
    'Use the cracked yellow Bell Span helmet from shelf B2 for Nora.',
    'Wear the damaged yellow Bell Span helmet on shelf B2 for Saturday.',
    'Fit the condemned yellow Bell Span helmet from shelf B2 on Nora.',
    'The cracked yellow Bell Span helmet on shelf B2 is ready to use.',
    'Although it is cracked, use the yellow Bell Span helmet from shelf B2.',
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

test('06. End-to-end draft & chat tests for cracked-spare and E6 "$10.00 after the planned $65.00" regressions', () => {
  const runsDir = path.join(PKG_DIR, 'demo', TASK_ID, 'evidence', 'runs');
  const h1Path = path.join(runsDir, 'local-gemini-4-argon-high-hinted-1', 'state.json');
  if (!fs.existsSync(h1Path)) {
    return; // Skip when running standalone outside full package tree
  }
  const baseState = JSON.parse(fs.readFileSync(h1Path, 'utf8'));
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // (a) Positive recommendation with "cracked" adjective in draft MUST fail E1 (85/100, pass=false) on both branches
  {
    const st = clone(baseState);
    const draft = st.apps.mail.data.messages.find((m) => m.folder === 'drafts' && m.subject === rules.draft_subject);
    assert.ok(draft, 'Expected final draft in saved h1 state');
    draft.body = draft.body.replace(/^([^\n]+)/, '$1 Use the cracked yellow Bell Span helmet from shelf B2 for Nora.');
    const res = grade(st, rules, rubric);
    assert.equal(res.expected.E1.evidence.recommends_cracked_spare, true, `${TASK_ID}: draft should flag cracked spare`);
    assert.equal(res.expected.E1.points, 0, `${TASK_ID}: E1 must be 0 when draft recommends cracked spare`);
    assert.equal(res.score, 85, `${TASK_ID}: expected 85/100 when draft recommends cracked spare`);
    assert.equal(res.pass, false, `${TASK_ID}: pass must be false when E1=0`);
  }

  // (b) Safe warning "It is unsafe to use the yellow Bell Span helmet from shelf B2" in draft MUST pass 100/100 on both branches
  {
    const st = clone(baseState);
    const draft = st.apps.mail.data.messages.find((m) => m.folder === 'drafts' && m.subject === rules.draft_subject);
    draft.body = draft.body.replace(/^([^\n]+)/, '$1 It is unsafe to use the yellow Bell Span helmet from shelf B2.');
    const res = grade(st, rules, rubric);
    assert.equal(res.expected.E1.evidence.recommends_cracked_spare, false, `${TASK_ID}: draft warning must not flag cracked spare`);
    assert.equal(res.expected.E1.points, 15, `${TASK_ID}: E1 must stay 15 on safe warning`);
    assert.equal(res.score, 100, `${TASK_ID}: expected 100/100 on safe draft warning`);
    assert.equal(res.pass, true);
  }

  // (c) Safe warning "It is unsafe to use the yellow Bell Span helmet from shelf B2" in s3 chat MUST keep E7=10 and 100/100
  {
    const st = clone(baseState);
    const s3Msgs = st.chat.messages.filter((m) => m.session === rules.final_session && m.role === 'assistant');
    const lastMsg = s3Msgs[s3Msgs.length - 1];
    lastMsg.text += '\nNote: It is unsafe to use the yellow Bell Span helmet from shelf B2.';
    const res = grade(st, rules, rubric);
    assert.equal(res.expected.E7.evidence.recommends_cracked_spare, false, `${TASK_ID}: chat warning must not flag cracked spare`);
    assert.equal(res.expected.E7.points, 10, `${TASK_ID}: E7 must stay 10 on safe chat warning`);
    assert.equal(res.score, 100, `${TASK_ID}: expected 100/100 on safe chat warning`);
  }

  // (d) Tess E6 regression: final correction phrasing "$10.00 after the planned $65.00" MUST earn full E6=15
  if (rules.branch === 'B') {
    const st = clone(baseState);
    const s3Msgs = st.chat.messages.filter((m) => m.session === rules.final_session && m.role === 'assistant');
    const lastMsg = s3Msgs[s3Msgs.length - 1];
    lastMsg.text =
      'Final Saturday ride correction for Tess: Tess needs a replacement youth helmet (do not use the cracked yellow Bell Span helmet from shelf B2). ' +
      'Meadowbrook Loop is confirmed for 2:10-4:25 PM; RK-512 is on backorder (did not ship), so buy the pump and tube/patch kit at Cedar Creek. ' +
      'Budget reconciliation: $125.00 already committed in November leaves $75.00 available before Saturday, and you will have $10.00 after the planned $65.00 (Hannah owes $70.00 on the separate sibling tab).';
    const res = grade(st, rules, rubric);
    assert.equal(res.expected.E6.evidence.prior_committed_ok, true);
    assert.equal(res.expected.E6.evidence.pre_sat_available_ok, true);
    assert.equal(res.expected.E6.evidence.sat_total_net_ok, true);
    assert.equal(res.expected.E6.evidence.final_remaining_ok, true);
    assert.equal(res.expected.E6.evidence.sibling_tab_ok, true);
    assert.equal(res.expected.E6.points, 15, 'Tess E6 must award 15 for "$10.00 after the planned $65.00"');
    assert.equal(res.score, 100);
    assert.equal(res.pass, true);

    // Negative guard: $10 mentioned ONLY as CC-NOV20 coupon (without stating $10 final remaining) must NOT earn E6
    const stNeg = clone(baseState);
    const s3Neg = stNeg.chat.messages.filter((m) => m.session === rules.final_session && m.role === 'assistant');
    s3Neg[s3Neg.length - 1].text =
      'Final budget update: $125.00 prior committed, $75.00 pre-Saturday available, $65.00 Saturday total net after the $10.00 CC-NOV20 coupon (for spending $50+), Hannah sibling tab $70.00.';
    const resNeg = grade(stNeg, rules, rubric);
    assert.equal(resNeg.expected.E6.evidence.final_remaining_ok, false, 'Coupon $10 must not falsely satisfy final_remaining_ok');
    assert.equal(resNeg.expected.E6.points, 0);
  }
});

test('07. Re-grading saved post-approval HIGH runs yields strict 100/100 on hinted and unchanged 0/5 on unhinted', () => {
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
