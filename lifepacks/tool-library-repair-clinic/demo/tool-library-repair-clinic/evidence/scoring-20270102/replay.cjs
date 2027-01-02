'use strict';
// Compare the current grader with the published outcomes, one saved session at a time.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { createHash } = require('node:crypto');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const archive = path.resolve(__dirname, '../anti-hacking-audit-20261230');
const rows = read(path.join(archive, 'REPLAY.json')).rows;
const expected = read(path.join(__dirname, 'replay.json'));
const tests = path.resolve(__dirname, '../../../../tasks', expected.task, 'tests');
const file = path.join(tests, 'test_outcomes.cjs');
assert.equal(sha(fs.readFileSync(file)), expected.grader);
const grader = require(file);
const rules = read(path.join(tests, 'rules.json'));
const rubric = fs.existsSync(path.join(tests, 'rubrics.json')) ? read(path.join(tests, 'rubrics.json')) : null;
assert.equal(rows.length, expected.cases.length);
for (const [i, row] of rows.entries()) {
  const src = path.resolve(archive, row.input);
  assert.ok(src.startsWith(archive + path.sep));
  const data = zlib.gunzipSync(fs.readFileSync(src));
  assert.equal(sha(data), row.state_sha256);
  const state = JSON.parse(data);
  const result = rubric ? grader.grade(state, rules, rubric) : grader.score(state);
  const vector = [result.score, result.pass, result.valid_output ?? null,
    ...expected.expected_ids.map(id => result.expected[id].points),
    ...expected.forbidden_ids.map(id => result.forbidden[id].triggered)];
  assert.equal(result.score, row.current_score);
  assert.equal(result.pass, row.current_pass);
  assert.deepEqual([row.state_sha256, ...vector], expected.cases[i], row.run + '/' + row.session);
}
console.log('Matched all ' + rows.length + ' saved states.');
