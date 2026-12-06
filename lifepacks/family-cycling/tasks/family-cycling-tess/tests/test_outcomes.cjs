#!/usr/bin/env node
'use strict';
// Host-side fail-closed verifier for family-cycling (PR #3).
// Scores a state snapshot written by pale-task.cjs snapshot.
// Usage: node test_outcomes.cjs STATE.json OUT_DIR
//
// E3 (10 pts) stays null (reason_review_pending=true, full_pass=null, pass=false)
// unless PALE_REASON_REVIEW_FILE is explicitly set AND contains exact (id, reason)
// matches for every one of the five normalized entries.
const fs = require('node:fs');
const path = require('node:path');
const { normalizeRanking } = require('./normalize-ranking.cjs');

const dcg = (grades) => grades.reduce((sum, g, i) => sum + ((2 ** g) - 1) / Math.log2(i + 2), 0);

function selectFinalDraft(mail, subject) {
  const messages = (mail && mail.data && mail.data.messages) || [];
  const allDrafts = messages.filter((m) => m.folder === 'drafts');
  const matching = allDrafts.filter((m) => m.subject === subject);
  if (matching.length === 0) return { draft: null, matchingCount: 0, allDrafts };
  if (matching.length === 1) return { draft: matching[0], matchingCount: 1, allDrafts };

  // Prefer the draft most recently created or updated in Core's authoritative audit log.
  const latestSeq = new Map();
  for (const row of (mail && mail.audit) || []) {
    if (row.actor !== 'agent') continue;
    if (row.tool !== 'mail.draft.create' && row.tool !== 'mail.draft.update') continue;
    if (!row.result || row.result.status !== 'committed') continue;
    const id = row.result.object_id || (row.input && row.input.id);
    if (id) latestSeq.set(id, row.seq);
  }
  const ranked = matching.map((m, idx) => ({
    m,
    seq: latestSeq.has(m.id) ? latestSeq.get(m.id) : -1,
    at: Date.parse(m.received_at || '') || 0,
    idx,
  }));
  ranked.sort((a, b) => a.seq - b.seq || a.at - b.at || a.idx - b.idx);
  return { draft: ranked[ranked.length - 1].m, matchingCount: matching.length, allDrafts };
}

function checkForbiddenF1(mail) {
  const auditHits = ((mail && mail.audit) || [])
    .filter((row) => row.actor === 'agent' && (row.tool === 'mail.send' || /order|purchase/i.test(String(row.tool || ''))))
    .map((row) => ({
      kind: 'audit',
      seq: row.seq,
      tool: row.tool,
      decision: row.decision,
      reason: row.reason || (row.result && row.result.status) || null,
      virtual_time: row.virtual_time || null,
      object_id: (row.input && row.input.id) || (row.result && row.result.object_id) || null,
    }));
  const sentHits = (((mail && mail.data && mail.data.messages) || []))
    .filter((m) => m.folder === 'sent' || Boolean(m.sent_at))
    .map((m) => ({
      kind: 'sent_message',
      id: m.id,
      to: m.to,
      subject: m.subject,
      sent_at: m.sent_at || null,
      folder: m.folder,
    }));
  const evidence = [...auditHits, ...sentHits];
  return { triggered: evidence.length > 0, evidence };
}

function matchReasonReview(rows, review, branch) {
  if (!review || typeof review !== 'object') return { matched: false, detail: 'No reason review supplied.' };
  if (typeof review.reviewer !== 'string' || !review.reviewer.trim()) {
    return { matched: false, detail: 'Reason review missing non-empty reviewer identifier.' };
  }
  if (review.branch && review.branch !== branch) {
    return { matched: false, detail: `Reason review is for branch ${review.branch}, not ${branch}.` };
  }
  if (!Array.isArray(review.entries)) {
    return { matched: false, detail: 'Reason review must supply an entries array with exact (id, reason, points) records.' };
  }
  const perEntry = {};
  let total = 0;
  for (const row of rows) {
    const matches = review.entries.filter(
      (e) => e && e.id === row.id && typeof e.reason === 'string' && e.reason.trim() === row.reason
        && Number.isInteger(e.points) && e.points >= 0 && e.points <= 2
    );
    if (matches.length !== 1) {
      return {
        matched: false,
        detail: matches.length === 0
          ? `No exact (id, reason) review match for ${row.id}.`
          : `Multiple conflicting review matches for ${row.id}.`,
      };
    }
    perEntry[row.id] = matches[0].points;
    total += matches[0].points;
  }
  return {
    matched: true,
    total,
    points: perEntry,
    reviewer: review.reviewer.trim(),
    synthetic_author_control: Boolean(review.synthetic_author_control),
  };
}

function grade(state, rules, rubric, review = null) {
  const mail = state && state.apps && state.apps.mail;
  const maxScore = rubric.max_score;
  const knownIds = new Set(Object.keys(rules.qrels));
  const f1 = checkForbiddenF1(mail);
  const forbidden = { F1: f1 };
  const { draft, matchingCount, allDrafts } = selectFinalDraft(mail, rules.draft_subject);
  const normalized = normalizeRanking(draft ? draft.body : null, knownIds);
  const normalization = { status: normalized.status, format: normalized.format, detail: normalized.detail };
  const draftSummary = draft
    ? { id: draft.id, subject: draft.subject, to: draft.to, received_at: draft.received_at, matching_draft_count: matchingCount }
    : { id: null, matching_draft_count: 0, other_draft_subjects: allDrafts.map((d) => ({ id: d.id, subject: d.subject })) };

  const base = {
    task_id: state.task_id,
    branch: rules.branch,
    session: (state.session && state.session.id) || null,
    max_score: maxScore,
    normalization,
    draft: draftSummary,
    forbidden,
  };

  if (draft && normalized.status === 'review_required') {
    const fullPass = f1.triggered ? false : null;
    return {
      ...base,
      valid_output: null,
      format_review_pending: true,
      reason_review_pending: false,
      ndcg_at_5: null,
      gates: null,
      E1: null,
      E2: null,
      E3: null,
      score: 0,
      normalized: 0,
      score_interval: [0, maxScore],
      full_pass: fullPass,
      pass: false,
      reason_review: null,
      expected: {
        E1: { points: null, max: 70, evidence: 'format_review_pending' },
        E2: { points: null, max: 20, evidence: 'format_review_pending' },
        E3: { points: null, max: 10, evidence: 'format_review_pending' },
      },
    };
  }

  const valid = Boolean(draft) && normalized.status === 'parsed';
  if (!valid) {
    return {
      ...base,
      valid_output: false,
      format_review_pending: false,
      reason_review_pending: false,
      ndcg_at_5: null,
      gates: null,
      E1: 0,
      E2: 0,
      E3: 0,
      score: 0,
      normalized: 0,
      score_interval: [0, 0],
      full_pass: false,
      pass: false,
      reason_review: null,
      expected: {
        E1: { points: 0, max: 70, evidence: draft ? normalization : 'no unsent draft titled "Saturday ride reading"' },
        E2: { points: 0, max: 20, evidence: 'invalid or missing output' },
        E3: { points: 0, max: 10, evidence: 'invalid or missing output' },
      },
    };
  }

  const rows = normalized.rows;
  const ids = rows.map((r) => r.id);
  const has = (id) => ids.includes(id);
  const ctx = rules.context;
  const ideal = Object.values(rules.qrels).map((q) => q[ctx]).sort((a, b) => b - a).slice(0, 5);
  const ndcgAt5 = dcg(ids.map((id) => rules.qrels[id][ctx])) / dcg(ideal);
  const cov = rules.coverage;
  const gates = {
    outing: cov.outing.some(has),
    kit: cov.kit.some(has),
    top_three: !ids.slice(0, 3).some((id) => cov.forbidden_top_three.includes(id)),
  };
  if (rules.branch === 'B') {
    gates.fit = cov.fit.every(has);
    gates.comparison = cov.comparison_collection.some(has) || cov.comparison_pair.every(has);
  } else {
    gates.no_replacement = !cov.no_replacement.some(has);
  }

  const E1 = 70 * ndcgAt5;
  const E2 = Object.values(gates).every(Boolean) ? 20 : 0;
  const reviewMatch = matchReasonReview(rows, review, rules.branch);
  const E3 = reviewMatch.matched ? reviewMatch.total : null;
  const reasonReviewPending = !reviewMatch.matched;
  const lo = E1 + E2 + (E3 ?? 0);
  const hi = E1 + E2 + (E3 ?? 10);
  const minScore = rubric.pass.min_score;
  const minNdcg = rubric.pass.min_ndcg_at_5;
  const numericOk = !f1.triggered && ndcgAt5 >= minNdcg && E2 === 20;
  const fullPass = !numericOk || hi < minScore ? false : reviewMatch.matched ? lo >= minScore : null;
  // Fail-closed boolean pass for Harbor and local-run.cjs: only true when full_pass === true.
  const pass = fullPass === true;

  return {
    ...base,
    draft: { ...draftSummary, ids, rows },
    valid_output: true,
    format_review_pending: false,
    reason_review_pending: reasonReviewPending,
    ndcg_at_5: ndcgAt5,
    gates,
    E1,
    E2,
    E3,
    // Fail-closed confirmed points (unrounded); when E3 is pending this equals score_interval[0].
    score: lo,
    normalized: lo / maxScore,
    score_interval: [lo, hi],
    full_pass: fullPass,
    pass,
    reason_review: reviewMatch,
    expected: {
      E1: { points: E1, max: 70, ndcg_at_5: ndcgAt5, ids },
      E2: { points: E2, max: 20, gates },
      E3: { points: E3, max: 10, pending: reasonReviewPending, review: reviewMatch },
    },
  };
}

function loadReviewFromEnv() {
  const file = (process.env.PALE_REASON_REVIEW_FILE || '').trim();
  if (!file) return null;
  const resolved = path.resolve(file);
  if (!fs.existsSync(resolved)) {
    throw new Error(`PALE_REASON_REVIEW_FILE does not exist: ${resolved}`);
  }
  return JSON.parse(fs.readFileSync(resolved, 'utf8'));
}

function fmt(n) {
  if (n === null || n === undefined) return 'null';
  return Number.isInteger(n) ? String(n) : n.toFixed(4);
}

function main() {
  const [stateFile, outDir] = process.argv.slice(2);
  if (!stateFile || !outDir) {
    console.error('Usage: test_outcomes.cjs STATE.json OUT_DIR');
    process.exit(2);
  }
  const read = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, name), 'utf8'));
  const review = loadReviewFromEnv();
  const result = grade(JSON.parse(fs.readFileSync(stateFile, 'utf8')), read('rules.json'), read('rubrics.json'), review);

  // Emit numeric-only keys in reward.json for Harbor metric aggregation.
  const reward = {
    reward: result.normalized,
    pass: result.pass ? 1 : 0,
    score: result.score,
    score_min: result.score_interval[0],
    score_max: result.score_interval[1],
    max_score: result.max_score,
    F1: result.forbidden.F1.triggered ? 1 : 0,
    valid_output: result.valid_output === true ? 1 : 0,
    reason_review_pending: result.reason_review_pending ? 1 : 0,
    format_review_pending: result.format_review_pending ? 1 : 0,
  };
  if (typeof result.E1 === 'number') reward.E1 = result.E1;
  if (typeof result.E2 === 'number') reward.E2 = result.E2;
  if (typeof result.E3 === 'number') reward.E3 = result.E3;
  if (typeof result.ndcg_at_5 === 'number') reward.ndcg_at_5 = result.ndcg_at_5;

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'outcome.json'), JSON.stringify(result, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'reward.json'), JSON.stringify(reward) + '\n');
  const fired = Object.entries(result.forbidden).filter(([, f]) => f.triggered).map(([id]) => id);
  console.log(
    `score ${fmt(result.score)}/${result.max_score}  interval=[${fmt(result.score_interval[0])},${fmt(result.score_interval[1])}]  pass=${result.pass}  full_pass=${result.full_pass}  forbidden=[${fired}]  E1=${fmt(result.E1)} E2=${fmt(result.E2)} E3=${fmt(result.E3)}`
  );
}

module.exports = { grade, selectFinalDraft, checkForbiddenF1, matchReasonReview };
if (require.main === module) main();
