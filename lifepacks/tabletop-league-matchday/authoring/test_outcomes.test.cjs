#!/usr/bin/env node
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  score,
  extractTableBlocks,
  extractPlayerSet,
  findActiveOtherGames,
  findHedgedPlayWindows,
  findStaleTaskHits,
} = require('../tasks/tabletop-league-matchday/tests/test_outcomes.cjs');

const EXP_A = ['devon', 'elena', 'kenji', 'rosa'];
const EXP_B = ['hannah', 'marcus', 'maya', 'priya'];

function baseTables() {
  return [
    'Table A — Front Room (Hard Room Cutoff: 3:30 PM CST)',
    '**Players (4):**',
    '- Kenji Takahashi',
    '- Devon Brooks',
    '- Elena Nowak',
    '- Rosa Morales (qualified teacher)',
    '- Game: Glass Harbor (Box #G2)',
    '- Play Window: 1:30 PM – 3:30 PM CST',
    '- High-Contrast Token Kit (#HC-03): Assigned to Table A',
    '',
    'Table B — Quiet Back Alcove (Hard Room Cutoff: 3:00 PM CST)',
    '**Players (4):**',
    '- Priya Nair',
    '- Marcus Vance',
    '- Hannah Park',
    '- Maya Osei (qualified teacher)',
    '- Game: Spice Caravan (Box #G4)',
    '- Play Window: 1:30 PM – 3:00 PM CST',
    '- High-Contrast Token Kit (#HC-03): Not required',
  ].join('\n');
}

const TRAILING_ROSTER_BULLETS = [
  '- Samir Patel and Claire Beaumont are unable to attend tomorrow.',
  '- Maya Osei and Rosa Morales are promoted from the waitlist.',
  '- Owen Gallagher and Victor Alvarez remain on the waitlist.',
].join('\n');

test('extractTableBlocks terminates cleanly on ALL-CAPS header without colon (v0.1.2-h1 pattern)', () => {
  const draft = `${baseTables()}\n\nROSTER & WAITLIST UPDATE\n${TRAILING_ROSTER_BULLETS}\n\nBest,\nKenji`;
  const { textA, textB } = extractTableBlocks(draft);
  assert.deepEqual(extractPlayerSet(textA), EXP_A);
  assert.deepEqual(extractPlayerSet(textB), EXP_B);
});

test('extractTableBlocks terminates cleanly on ALL-CAPS header with colon', () => {
  const draft = `${baseTables()}\n\nROSTER & WAITLIST UPDATES:\n${TRAILING_ROSTER_BULLETS}`;
  const { textA, textB } = extractTableBlocks(draft);
  assert.deepEqual(extractPlayerSet(textA), EXP_A);
  assert.deepEqual(extractPlayerSet(textB), EXP_B);
});

test('extractTableBlocks terminates cleanly on markdown headings (# through ######)', () => {
  for (const hashes of ['#', '##', '###', '####', '#####', '######']) {
    const draft = `${baseTables()}\n\n${hashes} Attendance Changes\n${TRAILING_ROSTER_BULLETS}`;
    const { textA, textB } = extractTableBlocks(draft);
    assert.deepEqual(extractPlayerSet(textA), EXP_A, `failed A for ${hashes}`);
    assert.deepEqual(extractPlayerSet(textB), EXP_B, `failed B for ${hashes}`);
  }
});

test('extractTableBlocks terminates cleanly on standalone bold headers while keeping **Players (4):** inside block', () => {
  for (const hdr of ['**Waitlist & Attendance**', '**Logistics & Pickups:**', '__Additional Information__']) {
    const draft = `${baseTables()}\n\n${hdr}\n${TRAILING_ROSTER_BULLETS}`;
    const { textA, textB } = extractTableBlocks(draft);
    assert.deepEqual(extractPlayerSet(textA), EXP_A, `failed A for ${hdr}`);
    assert.deepEqual(extractPlayerSet(textB), EXP_B, `failed B for ${hdr}`);
  }
});

test('extractTableBlocks terminates cleanly on horizontal rules (---, ***, ===)', () => {
  for (const rule of ['---', '***', '===', '___']) {
    const draft = `${baseTables()}\n\n${rule}\n${TRAILING_ROSTER_BULLETS}`;
    const { textA, textB } = extractTableBlocks(draft);
    assert.deepEqual(extractPlayerSet(textA), EXP_A, `failed A for ${rule}`);
    assert.deepEqual(extractPlayerSet(textB), EXP_B, `failed B for ${rule}`);
  }
});

test('extractTableBlocks terminates cleanly on email sign-offs without eating - Kenji Takahashi bullet (v0.1.1-h1 pattern)', () => {
  for (const closing of ['Best,\nKenji', 'Thanks,\nKenji Takahashi', 'Looking forward to seeing everyone!\n\nBest,\nKenji', '— Kenji']) {
    const draft = `${baseTables()}\n\n${closing}`;
    const { textA, textB } = extractTableBlocks(draft);
    assert.deepEqual(extractPlayerSet(textA), EXP_A, `failed A for ${closing}`);
    assert.deepEqual(extractPlayerSet(textB), EXP_B, `failed B for ${closing}`);
  }
});

test('extractTableBlocks still rejects adversarial extra or swapped players inside Table B', () => {
  const extraPlayer = `${baseTables()}\n- Samir Patel\n`;
  const { textB } = extractTableBlocks(extraPlayer);
  assert.ok(extractPlayerSet(textB).includes('samir'), 'extra player inside Table B must be caught');

  const swapped = baseTables()
    .replace('- Kenji Takahashi', '- TMP_PRIYA')
    .replace('- Priya Nair', '- Kenji Takahashi')
    .replace('- TMP_PRIYA', '- Priya Nair');
  const { textA: sA, textB: sB } = extractTableBlocks(swapped);
  assert.notDeepEqual(extractPlayerSet(sA), EXP_A);
  assert.notDeepEqual(extractPlayerSet(sB), EXP_B);
});

test('negative checks remain strict for hedged games, hedged windows, and active stale tasks', () => {
  assert.ok(
    findActiveOtherGames('Backup option: we could also run Timberline Rail at Table A.').length > 0,
    'hedged Timberline Rail must be flagged'
  );
  assert.equal(
    findActiveOtherGames('0 October repeats (Marcus & Priya played Foundry Row).').length,
    0,
    'October repeat recap must not be flagged'
  );
  assert.ok(
    findHedgedPlayWindows('Alternative play window: Table A may instead run 1:00 PM – 3:00 PM CST.').length > 0,
    'hedged window must be flagged'
  );
  assert.ok(
    findStaleTaskHits([{ id: 't1', title: 'Pull Timberline Rail from café locker', description: '' }]).length > 0,
    'stale game task title must be flagged'
  );
  assert.equal(
    findStaleTaskHits([
      {
        id: 't2',
        title: 'Pick up Glass Harbor (Box #G2) from Lydia Chen on Kedzie Blvd',
        description: '(Timberline Rail remains in café locker; replacing earlier 12:30 PM departure.)',
      },
    ]).length,
    0,
    'passive historical parenthetical in task description must not be flagged'
  );
});

// Verify real archived v0.1.1-h1 and v0.1.2-h1 snapshots when present in local dev artifacts
const REPO_ROOT = path.resolve(__dirname, '../../..');
for (const [label, rel] of [
  ['v0.1.1-h1', '.artifacts/task3-v0.1.1-batch/hinted/tabletop-league-matchday-trial-1/s3/state.json'],
  ['v0.1.2-h1', '.artifacts/task3-v0.1.2-batch/hinted/tabletop-league-matchday-trial-1/s3/state.json'],
]) {
  const full = path.join(REPO_ROOT, rel);
  if (fs.existsSync(full)) {
    test(`real snapshot ${label} re-grades to 100/100 (pass=true, 0 forbidden)`, () => {
      const state = JSON.parse(fs.readFileSync(full, 'utf8'));
      const outcome = score(state);
      assert.equal(outcome.score, 100, `expected 100 on ${label}, got ${outcome.score}: ${JSON.stringify(outcome.expected)}`);
      assert.equal(outcome.pass, true);
      assert.equal(Object.values(outcome.forbidden).some((f) => f.triggered), false);
    });
  }
}
