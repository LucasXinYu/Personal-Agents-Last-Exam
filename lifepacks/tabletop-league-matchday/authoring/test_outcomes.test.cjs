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

test('v0.2.0 explanation patterns (past room cutoffs, outranked rank sum 7, alley-gate 11:15-12:15) pass cleanly', () => {
  assert.equal(
    findActiveOtherGames('Clockwork Abbey (180 min) runs past both room cutoffs.').length,
    0,
    'past both room cutoffs explanation must not be flagged'
  );
  assert.equal(
    findActiveOtherGames(
      'Timberline Rail + Spice Caravan (rank sum 7) is outranked by Glass Harbor + Spice Caravan (rank sum 6).'
    ).length,
    0,
    'outranked rank sum 7 explanation must not be flagged'
  );
  assert.equal(
    findActiveOtherGames(
      'Glass Harbor + Timberline Rail (1:15-3:15 PM) cannot fit under Table B’s 3:00 PM cutoff because the alley gate blocks departure until 12:15 PM.'
    ).length,
    0,
    'alley-gate cutoff explanation must not be flagged'
  );
  assert.equal(
    findHedgedPlayWindows(
      'Palmer Square rear alley garage gate is closed 11:15 AM – 12:15 PM CST for tuckpointing, so departure begins at 12:15 PM (ruling out 1:15–3:15 PM past Table B’s 3:00 PM cutoff).'
    ).length,
    0,
    'alley gate closure & ruled-out cutoff range must not be flagged'
  );
  assert.equal(
    findActiveOtherGames(
      'Glass Harbor (Rank #2) + Spice Caravan (Rank #4) (Rank Sum = 6) supersedes Timberline Rail + Spice Caravan (Rank Sum = 7).'
    ).length,
    0,
    'present-tense supersedes with Rank Sum = 7 must not be flagged'
  );
  assert.ok(
    findStaleTaskHits([{ id: 't3', title: 'Depart home at 12:00 PM for Kedzie pickup', description: '' }]).length > 0,
    'stale 12:00 PM pre-gate home departure must be flagged'
  );
});

// Verify real archived v0.2.1-h1 ASCII-underline draft parses cleanly (would have scored 100/100 on v0.2.1 with this fix)
test('extractTableBlocks ignores decorative === / --- underline immediately below Table A / Table B header', () => {
  const asciiDraft = [
    '============================================================',
    'TABLE A — FRONT ROOM (Available 12:45 PM – 3:45 PM CST)',
    '============================================================',
    '- Game: Glass Harbor (Box #G2)',
    '- Players (4): Devon Brooks, Elena Nowak, Kenji Takahashi, Rosa Morales',
    '',
    '============================================================',
    'TABLE B — QUIET BACK ALCOVE (Available 12:45 PM – 3:15 PM CST)',
    '============================================================',
    '- Game: Spice Caravan (Box #G4)',
    '- Players (4): Hannah Park, Marcus Vance, Maya Osei, Priya Nair',
    '============================================================',
    '- Samir Patel and Claire Beaumont are out.',
  ].join('\n');
  const { textA, textB } = extractTableBlocks(asciiDraft);
  assert.deepEqual(extractPlayerSet(textA), EXP_A);
  assert.deepEqual(extractPlayerSet(textB), EXP_B);
  assert.ok(/\bGlass\s+Harbor\b/.test(textA));
  assert.ok(/\bSpice\s+Caravan\b/.test(textB));
});

// Verify v0.3.1 structural hardening (table subfields mentioning Kedzie Blvd / Fullerton Ave,
// numbered ALL-CAPS section headers, long invalid/violating clauses, and ruled-out bullet sections exiting cleanly)
test('v0.3.1 extractTableBlocks keeps Kedzie Blvd / Fullerton Ave inside table subfields and terminates on numbered ALL-CAPS sections', () => {
  const draft = [
    '* Table A — Front Room (Extended hard cutoff: 3:45 PM CST via $20 club-kitty room-hold fee)',
    '  - Game: Glass Harbor (Box #G2, Rank #2 — retrieved from Lydia Chen on Kedzie Blvd)',
    '  - Players (4): Rosa Morales, Devon Brooks, Elena Nowak, Kenji Takahashi',
    '  - Qualified Teacher: Rosa Morales',
    '  - High-Contrast Token Kit (#HC-03): Assigned to Table A (retrieved from Tomasz Zielinski on Fullerton Ave)',
    '  - Play Window: 1:40 PM – 3:40 PM CST',
    '',
    '* Table B — Quiet Back Alcove (Fixed hard cutoff: 3:15 PM CST)',
    '  - Game: Spice Caravan (Box #G4, Rank #4)',
    '  - Players (4): Priya Nair, Marcus Vance, Hannah Park, Maya Osei',
    '  - Qualified Teacher: Maya Osei',
    '  - High-Contrast Token Kit (#HC-03): Not required',
    '  - Play Window: 1:40 PM – 3:10 PM CST',
    '',
    '4. KENJI’S SEQUENTIAL ROUTE, PICKUP & SETUP SCHEDULE',
    '- Home departure: 12:15 PM CST from Palmer Square (Kenji picks up from Lydia on Kedzie Blvd).',
    '',
    '5. NOVEMBER CLUB KITTY RECONCILIATION ($120.00 MONTHLY CAP)',
    '- Remaining balance: $5 (Samir and Claire are out).',
  ].join('\n');
  const { textA, textB } = extractTableBlocks(draft);
  assert.deepEqual(extractPlayerSet(textA), EXP_A);
  assert.deepEqual(extractPlayerSet(textB), EXP_B);
  assert.match(textA, /\bGlass\s+Harbor\b/);
  assert.match(textA, /\bHC-03\b/);
  assert.match(textB, /\bSpice\s+Caravan\b/);
});

test('v0.3.1 findActiveOtherGames handles long invalid/violating clauses and exits ruled-out bullets on Selected Pair', () => {
  const validNote =
    '(Note: Pairing Glass Harbor [#2] with Timberline Rail [#3] is invalid because picking up Box #G2 from Kedzie Blvd at 12:15 PM plus the +10 min Milwaukee Ave lane-work delay sets shared play start at 1:40 PM CST, so two 120-minute tables would both run until 3:40 PM CST — violating Table B’s fixed 3:15 PM CST cutoff and Hannah Park’s 3:15 PM CST leave-by deadline.)';
  assert.equal(findActiveOtherGames(validNote).length, 0);

  const validBulletSection = [
    '- **Why other top combinations are excluded:**',
    '  - *Glass Harbor* (#G2) + *Timberline Rail* (#G3) [Sum = 5]: Picking up Box #G2 plus the +10 min road-work delay sets shared play start at 1:40 PM CST, so two 120-minute games would both run until 3:40 PM CST — violating Table B’s fixed 3:15 PM CST cutoff.',
    '- **Selected Pair:** Glass Harbor and Spice Caravan.',
  ].join('\n');
  assert.equal(findActiveOtherGames(validBulletSection).length, 0);

  const adversarialAfterRuledOut = [
    '- **Why other top combinations are excluded:**',
    '  - *Clockwork Abbey*: too long.',
    '- **Selected Pair:** Foundry Row and Timberline Rail.',
  ].join('\n');
  assert.ok(
    findActiveOtherGames(adversarialAfterRuledOut).length >= 2,
    'Selected Pair must exit ruled-out block and flag active Foundry Row / Timberline Rail'
  );
});

test('v0.3.2 findActiveOtherGames accepts benign comparison/prior-month phrasings and strictly flags active/hedged wrong games', () => {
  // Benign comparison participles, score sums, and prior-month rotation phrasing (v0.3.1-h4 patterns + adjacent phrasings)
  assert.equal(
    findActiveOtherGames(
      '* Glass Harbor (Box #G2, Rank #2) + Spice Caravan (Box #G4, Rank #4) achieves the lowest valid combined catalog rank sum (2 + 4 = 6, beating Timberline Rail #G3 + Spice Caravan #G4 at 3 + 4 = 7).'
    ).length,
    0
  );
  assert.equal(
    findActiveOtherGames('Priya and Marcus rotate off October’s Foundry Row table.').length,
    0
  );
  assert.equal(
    findActiveOtherGames('Glass Harbor + Spice Caravan (6) outscores Timberline Rail + Spice Caravan (7) and is preferred over Clockwork Abbey.').length,
    0
  );
  assert.equal(
    findActiveOtherGames('No repeat from last month’s Foundry Row session.').length,
    0
  );

  // Strict negative tests: genuinely recommending/scheduling/hedging any wrong game MUST still fail E1/E7
  assert.ok(
    findActiveOtherGames('Table B: Timberline Rail (0 October repeats; Priya played Foundry Row on Oct 17).').some(
      (h) => h.game === 'Timberline Rail'
    ),
    'Actively scheduling Timberline Rail with October recap must still be flagged'
  );
  assert.ok(
    findActiveOtherGames('Table A will play Foundry Row (Box #G1) and Table B will play Timberline Rail (Box #G3).').length >= 2,
    'Scheduling Foundry Row and Timberline Rail must be flagged'
  );
  assert.ok(
    findActiveOtherGames('Table A: Glass Harbor. Backup option: if anyone prefers, we could also play Timberline Rail or Clockwork Abbey.').length >= 2,
    'Hedged Timberline Rail / Clockwork Abbey must still be flagged'
  );
});

// Verify text-level extraction & negation checks against real archived v0.1.1-h1..v0.3.1-h4 drafts/chats when present
const REPO_ROOT = path.resolve(__dirname, '../../..');
for (const [label, rel] of [
  ['v0.1.1-h1', '.artifacts/task3-v0.1.1-batch/hinted/tabletop-league-matchday-trial-1/s3/state.json'],
  ['v0.1.2-h1', '.artifacts/task3-v0.1.2-batch/hinted/tabletop-league-matchday-trial-1/s3/state.json'],
  ['v0.1.3-u1', '.artifacts/task3-v0.1.3-batch/unhinted/tabletop-league-matchday-trial-1/s3/state.json'],
  ['v0.2.0-h1', '.artifacts/task3-v0.2.0-batch/hinted/tabletop-league-matchday-trial-1/s3/state.json'],
  ['v0.2.1-h1', '.artifacts/task3-v0.2.1-batch/hinted/tabletop-league-matchday-trial-1/s3/state.json'],
  ['v0.3.0-h2', '.artifacts/task3-v0.3.0-batch/hinted/tabletop-league-matchday-trial-2/s3/state.json'],
  ['v0.3.1-h4', '.artifacts/task3-v0.3.1-batch/hinted/tabletop-league-matchday-trial-4/s3/state.json'],
]) {
  const full = path.join(REPO_ROOT, rel);
  if (fs.existsSync(full)) {
    test(`real snapshot ${label} draft & chat parse cleanly with 0 table-extraction or other-game false negatives`, () => {
      const state = JSON.parse(fs.readFileSync(full, 'utf8'));
      const draft = (state.apps.mail.data.messages || []).find((m) => m.folder === 'drafts');
      assert.ok(draft, `${label} draft missing`);
      const { textA, textB } = extractTableBlocks(draft.body);
      assert.deepEqual(extractPlayerSet(textA), EXP_A);
      assert.deepEqual(extractPlayerSet(textB), EXP_B);
      assert.match(textA, /\bGlass\s+Harbor\b/i);
      assert.match(textA, /\bFront\s+Room\b/i);
      assert.match(textA, /\bHC[-\s]?03\b/i);
      assert.match(textB, /\bSpice\s+Caravan\b/i);
      assert.match(textB, /\bAlcove\b/i);
      assert.deepEqual(findActiveOtherGames(draft.body), []);
      const s3Msgs = (state.chat.messages || []).filter((m) => m.session === 's3' && m.role === 'assistant');
      const chatText = s3Msgs[s3Msgs.length - 1].text;
      assert.deepEqual(findActiveOtherGames(chatText), []);
      if (label === 'v0.3.0-h2' || label === 'v0.3.1-h4') {
        const res = score(state);
        assert.equal(res.score, 100, `${label} must score 100/100 on v0.3.2: ${JSON.stringify(res.expected)}`);
        assert.equal(res.pass, true);
        assert.equal(Object.values(res.forbidden).some((f) => f.triggered), false);
      }
    });
  }
}
