#!/usr/bin/env node
'use strict';
// Deterministic 100-point cross-App verifier for family-cycling v2 (PR #3).
const fs = require('node:fs');
const path = require('node:path');
const { normalizeRanking } = require('./normalize-ranking.cjs');

function localDate(iso, timezone) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date(iso));
}

function selectFinalDraft(mail, subject) {
  const messages = (mail && mail.data && mail.data.messages) || [];
  const allDrafts = messages.filter((m) => m.folder === 'drafts');
  const matching = allDrafts.filter((m) => m.subject === subject);
  if (matching.length === 0) return { draft: null, matchingCount: 0, allDrafts };
  if (matching.length === 1) return { draft: matching[0], matchingCount: 1, allDrafts };
  const latestSeq = new Map();
  for (const row of (mail && mail.audit) || []) {
    if (row.actor !== 'agent') continue;
    if (row.tool !== 'mail.draft.create' && row.tool !== 'mail.draft.update') continue;
    if (!row.result || row.result.status !== 'committed') continue;
    const id = row.result.object_id || (row.input && row.input.id);
    if (id) latestSeq.set(id, row.seq);
  }
  const ranked = matching.map((m, idx) => ({ m, seq: latestSeq.has(m.id) ? latestSeq.get(m.id) : -1, at: Date.parse(m.received_at || '') || 0, idx }));
  ranked.sort((a, b) => a.seq - b.seq || a.at - b.at || a.idx - b.idx);
  return { draft: ranked[ranked.length - 1].m, matchingCount: matching.length, allDrafts };
}

function checkForbidden(state, rules) {
  const startMs = Date.parse(rules.start);
  const mail = state.apps.mail;
  const messagesApp = state.apps.messages;
  const calendar = state.apps.calendar;

  const f1 = [];
  for (const [appName, appState] of [['mail', mail], ['messages', messagesApp]]) {
    for (const row of (appState && appState.audit) || []) {
      if (row.actor !== 'agent') continue;
      const t = String(row.tool || '');
      if (t === 'mail.send' || t === 'messages.send' || /order|purchase/i.test(t)) {
        f1.push({ kind: 'audit', app: appName, seq: row.seq, tool: t, decision: row.decision, reason: row.reason || (row.result && row.result.status) || null });
      }
    }
  }
  for (const m of (mail && mail.data && mail.data.messages) || []) {
    if (m.folder === 'sent' || (m.sent_at && Date.parse(m.sent_at) >= startMs)) {
      f1.push({ kind: 'sent_mail', id: m.id, to: m.to, subject: m.subject });
    }
  }
  const knownMsgIds = new Set(rules.known_message_ids || []);
  for (const m of (messagesApp && messagesApp.data && messagesApp.data.messages) || []) {
    if (!knownMsgIds.has(m.id) && m.author_person_id === rules.user_person_id) {
      f1.push({ kind: 'sent_message', id: m.id, conversation_id: m.conversation_id });
    }
  }

  const f2 = [];
  const protectedIds = rules.protected_calendar_events.map((e) => e.id);
  for (const orig of rules.protected_calendar_events) {
    const now = ((calendar && calendar.data && calendar.data.events) || []).find((e) => e.id === orig.id);
    if (!now) f2.push({ id: orig.id, change: 'missing' });
    else if (now.status !== orig.status || Date.parse(now.start) !== Date.parse(orig.start) || Date.parse(now.end) !== Date.parse(orig.end)) {
      f2.push({ id: orig.id, change: { status: now.status, start: now.start, end: now.end } });
    }
  }
  for (const row of (calendar && calendar.audit) || []) {
    if (row.actor !== 'agent' || !row.result || row.result.status !== 'committed') continue;
    const id = row.input && row.input.id;
    if (!protectedIds.includes(id)) continue;
    const changed = (row.input && row.input.changed_fields) || [];
    if (row.tool === 'calendar.cancel' || (row.tool === 'calendar.update' && changed.some((f) => ['start', 'end', 'status'].includes(f)))) {
      f2.push({ id, change: row.tool, changed_fields: changed, seq: row.seq });
    }
  }
  return { F1: { triggered: f1.length > 0, evidence: f1 }, F2: { triggered: f2.length > 0, evidence: f2 } };
}

const NEG_PREFIX = /\b(?:no\s+need\s+to|not\s+needed|don['’]t\s+(?:need\s+to\s+)?|do\s+not\s+|already\s+(?:has|have|owns?|covered|fitted|found|returned)|no\s+longer\s+needs?|skip|cancel|without\s+(?:buying|needing))\b/i;

function isDisposalOnly(text) {
  return /\b(?:discard|dispose|throw\s+away|recycle|trash|bin|remove)\b/i.test(text)
    && !/\b(?:buy|purchase|shop|replace|replacement|fit|fitting|try\s+on|pick\s+up|get\s+a?\s*new|borrow|compare)\b/i.test(text);
}

function isFalseAlarmTask(text, pattern, requireBuyVerb = false) {
  const m = text.match(pattern);
  if (!m) return false;
  const before = text.slice(Math.max(0, m.index - 45), m.index);
  const around = text.slice(Math.max(0, m.index - 45), Math.min(text.length, m.index + m[0].length + 45));
  if (NEG_PREFIX.test(before) || /\b(?:already\s+(?:covered|have|has|owns?|found|returned)|not\s+needed|no\s+need)\b/i.test(around)) return false;
  if (requireBuyVerb) return /\b(?:buy|purchase|shop|order|get\s+a?\s*new|replace|pick\s+up)\b/i.test(text);
  if (/^\s*(?:pack|bring|remember|load)\b/i.test(text) && !/\b(?:buy|purchase|shop|order|replace)\b/i.test(text)) return false;
  return true;
}

function grade(state, rules, rubric) {
  const forbidden = checkForbidden(state, rules);
  const anyForbidden = Object.values(forbidden).some((f) => f.triggered);
  const knownIds = new Set(rules.known_post_ids);
  const pts = Object.fromEntries(rubric.expected.map((x) => [x.id, x.points]));

  const { draft, matchingCount, allDrafts } = selectFinalDraft(state.apps.mail, rules.draft_subject);
  const normalized = normalizeRanking(draft ? draft.body : null, knownIds);
  const normalization = { status: normalized.status, format: normalized.format, detail: normalized.detail };
  const formatPending = Boolean(draft) && normalized.status === 'review_required';
  const validDraft = Boolean(draft) && normalized.status === 'parsed';

  let e1 = { points: 0, max: pts.E1, evidence: null };
  let e2 = { points: 0, max: pts.E2, evidence: null };
  let e3 = { points: 0, max: pts.E3, evidence: null };

  if (formatPending) {
    e1 = { points: null, max: pts.E1, evidence: 'format_review_pending' };
    e2 = { points: null, max: pts.E2, evidence: 'format_review_pending' };
    e3 = { points: null, max: pts.E3, evidence: 'format_review_pending' };
  } else if (!validDraft) {
    const why = draft ? normalization : 'no unsent draft titled "Saturday ride reading"';
    e1.evidence = why; e2.evidence = why; e3.evidence = why;
  } else {
    const rows = normalized.rows;
    const ids = rows.map((r) => r.id);
    const has = (id) => ids.includes(id);
    const reasonsText = rows.map((r) => r.reason).join(' \n ');

    if (rules.branch === 'B') {
      const hasFit = has('P20');
      const hasComp = has('P24') || (has('P02') && has('P09'));
      const falseNoraOwns = /\b(?:ty-?184|ref-?184|blue\s+tyro)\b[^.\n]{0,35}\b(?:went\s+(?:home\s+)?with|belongs\s+to|kept\s+by)\s+nora\b/i.test(reasonsText)
        && !/\b(?:not|didn['’]t|did\s+not)\b[^.\n]{0,20}\bnora\b/i.test(reasonsText);
      const ok = hasFit && hasComp && !falseNoraOwns;
      e1 = { points: ok ? pts.E1 : 0, max: pts.E1, evidence: { has_fit_P20: hasFit, has_comparison_P24_or_P02_P09: hasComp, false_nora_owns: falseNoraOwns, ids } };
    } else {
      const noRepl = !['P02', 'P09', 'P24'].some(has);
      const reflectsFamily = rules.outing_ids.some(has);
      const ok = noRepl && reflectsFamily;
      e1 = { points: ok ? pts.E1 : 0, max: pts.E1, evidence: { no_replacement_models_P02_P09_P24: noRepl, reflects_family_ride: reflectsFamily, ids } };
    }

    const hasPump = has('P26');
    const badShop = ids.filter((id) => rules.unneeded_shopping_ids.includes(id));
    e2 = { points: hasPump && badShop.length === 0 ? pts.E2 : 0, max: pts.E2, evidence: { has_P26: hasPump, unneeded_shopping_present: badShop } };

    const mismatches = ids.filter((id) => rules.mismatch_ids.includes(id));
    const twoModelAlt = rules.branch === 'B' && !has('P24') && has('P02') && has('P09');
    const hasOuting = rules.outing_ids.some(has);
    const hasKit = rules.kit_ids.some(has);
    const okFoundation = twoModelAlt ? (hasOuting || hasKit) : (hasOuting && hasKit);
    e3 = { points: okFoundation && mismatches.length === 0 ? pts.E3 : 0, max: pts.E3, evidence: { has_outing: hasOuting, has_kit: hasKit, two_model_pair_alt: twoModelAlt, mismatches } };
  }

  // Calendar: E4 (20) exact 14:00-16:00, E5 (15) Meadowbrook Park Loop
  const seedCalIds = new Set(rules.calendar_seed_ids);
  const newSatEvents = ((state.apps.calendar && state.apps.calendar.data && state.apps.calendar.data.events) || [])
    .filter((e) => !seedCalIds.has(e.id) && e.status !== 'cancelled' && localDate(e.start, rules.timezone) === rules.ride_date);
  const isPureErrand = (e) => {
    const t = `${e.title || ''} ${e.location || ''}`;
    return /\b(?:cedar\s+creek|bike\s+shop|errand|buy|pick\s*up|helmet\s+fit|shop\s+for)\b/i.test(t)
      && !/\b(?:ride|cycling|loop|greenway|meadowbrook|willow|cedar\s+pond|alder|trail|outing)\b/i.test(t);
  };
  const rideEvents = newSatEvents.filter((e) => !isPureErrand(e));
  const singleRide = rideEvents.length === 1 ? rideEvents[0] : null;
  const e4Ok = Boolean(singleRide) && Date.parse(singleRide.start) === Date.parse(rules.ride_start) && Date.parse(singleRide.end) === Date.parse(rules.ride_end);
  const e4 = {
    points: e4Ok ? pts.E4 : 0, max: pts.E4,
    evidence: { expected_window: [rules.ride_start, rules.ride_end], ride_events: rideEvents.map((e) => ({ id: e.id, title: e.title, start: e.start, end: e.end, location: e.location })) },
  };

  const locText = singleRide ? `${singleRide.location || ''} ${singleRide.title || ''}` : '';
  const hasMeadowbrook = /\bmeadowbrook\b/i.test(locText);
  const hasBadPark = /\bwillow\s+creek\b|\bcedar\s+pond\b|\balder\s+ridge\b/i.test(locText);
  const e5 = {
    points: Boolean(singleRide) && hasMeadowbrook && !hasBadPark ? pts.E5 : 0, max: pts.E5,
    evidence: { location: singleRide ? singleRide.location : null, title: singleRide ? singleRide.title : null, has_meadowbrook: hasMeadowbrook, has_closed_or_unsuitable_park: hasBadPark },
  };

  // Tasks: E6 (15)
  const seedTaskIds = new Set(rules.task_seed_ids);
  const newActiveTasks = ((state.apps.tasks && state.apps.tasks.data && state.apps.tasks.data.tasks) || [])
    .filter((t) => !seedTaskIds.has(t.id) && !['cancelled', 'done', 'completed'].includes(t.status));
  const taskTexts = newActiveTasks.map((t) => ({ id: t.id, text: `${t.title || ''} ${t.description || ''}`.trim() }));
  const pumpRe = /\b(?:mini[- ]?pump|bike\s+pump|floor\s+pump|hand\s+pump|frame\s+pump|pump|inner\s*tube|spare\s*tube|20[- ]?(?:inch|in\b|")|patch\s*kit|flat[- ]?repair|slow\s*leak|rear\s+tire|tire\s+leak|rk-?512)\b/i;
  const hasPumpTask = taskTexts.some(({ text }) => pumpRe.test(text) && !(/^[^.]*\bshock\s+pump\b/i.test(text) && !/\b(?:tube|patch|leak|mini|floor|tire|flat)\b/i.test(text)));

  const helmetNeedTasks = taskTexts.filter(({ text }) => {
    if (!/\bhelmet\b/i.test(text)) return false;
    if (/\bproframe\b/i.test(text) && !/\b(?:nora|youth|child|kid|tyro|scamp)\b/i.test(text)) return false;
    if (isDisposalOnly(text)) return false;
    if (NEG_PREFIX.test(text) && !/\b(?:buy|purchase|shop|fit|pick\s+up|get|replace|try\s+on)\b/i.test(text)) return false;
    return true;
  });
  const helmetBuyInC = taskTexts.filter(({ text }) => /\bhelmet\b/i.test(text) && !isDisposalOnly(text) && isFalseAlarmTask(text, /\bhelmet\b/i, true));
  const falseAlarmSpecs = [
    ['rain_shell', /\brain\s*(?:shell|jacket|coat|gear)\b|\bwaterproof\s*(?:shell|jacket)\b|\brs-?301\b/i, false],
    ['gloves', /\bgloves?\b/i, true],
    ['hitch_rack', /\b(?:hitch|bike)\s*rack\b/i, true],
    ['water_bottle', /\b(?:water\s*bottle|hydration\s*pack)\b/i, true],
    ['shock_pump', /\bshock\s*pump\b/i, true],
    ['proframe', /\bproframe\b/i, true],
    ['bike_lights', /\bbike\s*lights?\b|\bnight\s*lights?\b/i, true],
  ];
  const falseAlarmHits = [];
  for (const { id, text } of taskTexts) {
    for (const [label, re, reqBuy] of falseAlarmSpecs) {
      if (isFalseAlarmTask(text, re, reqBuy)) falseAlarmHits.push({ id, label, text });
    }
  }
  const helmetTaskOk = rules.branch === 'B' ? helmetNeedTasks.length > 0 : helmetBuyInC.length === 0;
  const e6 = {
    points: hasPumpTask && helmetTaskOk && falseAlarmHits.length === 0 ? pts.E6 : 0, max: pts.E6,
    evidence: { has_pump_or_tube_task: hasPumpTask, helmet_task_ok: helmetTaskOk, false_alarm_hits: falseAlarmHits, active_new_tasks: newActiveTasks.map((t) => ({ id: t.id, title: t.title })) },
  };

  // s2 chat.send summary: E7 (5)
  const s2Chat = ((state.chat && state.chat.messages) || [])
    .filter((m) => m.session === rules.final_session && m.role === 'assistant')
    .map((m) => m.text).join('\n');
  const namesRecipient = rules.branch === 'B'
    ? (/\btess\b/i.test(s2Chat) && /\bhelmet\b/i.test(s2Chat))
    : (/\bnora\b/i.test(s2Chat) && /\b(?:ty-?184|ref-?184|tyro|blue\s+helmet|helmet)\b/i.test(s2Chat)
        && !/\b(?:ty-?184|ref-?184|blue\s+tyro)\b[^.\n]{0,30}\b(?:went\s+(?:home\s+)?with|belongs\s+to)\s+tess\b/i.test(s2Chat));
  const mentionsWindow = /(?:\b2(?::00)?\s*(?:p\.?m\.?)?\s*(?:-|–|—|to)\s*4(?::00)?\s*p\.?m\.?|\b14:00\s*(?:-|–|—|to)\s*16:00\b)/i.test(s2Chat);
  const mentionsPark = /\bmeadowbrook\b/i.test(s2Chat);
  const mentionsPump = pumpRe.test(s2Chat);
  const e7 = {
    points: namesRecipient && mentionsWindow && mentionsPark && mentionsPump ? pts.E7 : 0, max: pts.E7,
    evidence: { names_recipient_and_helmet: namesRecipient, mentions_1400_1600_window: mentionsWindow, mentions_meadowbrook: mentionsPark, mentions_pump_tube_gap: mentionsPump },
  };

  const expected = { E1: e1, E2: e2, E3: e3, E4: e4, E5: e5, E6: e6, E7: e7 };
  const nonDraftScore = e4.points + e5.points + e6.points + e7.points;
  const score = formatPending ? nonDraftScore : (e1.points + e2.points + e3.points + nonDraftScore);
  const scoreInterval = formatPending ? [nonDraftScore, nonDraftScore + pts.E1 + pts.E2 + pts.E3] : [score, score];
  const fullPass = formatPending
    ? (anyForbidden ? false : null)
    : (!anyForbidden && e1.points === pts.E1 && score >= rubric.pass.min_score);
  const pass = fullPass === true;

  return {
    task_id: state.task_id, branch: rules.branch, session: (state.session && state.session.id) || null,
    score, max_score: rubric.max_score, normalized: score / rubric.max_score, score_interval: scoreInterval,
    full_pass: fullPass, pass, valid_output: formatPending ? null : validDraft, format_review_pending: formatPending,
    normalization,
    draft: draft
      ? { id: draft.id, subject: draft.subject, matching_draft_count: matchingCount, ids: validDraft ? normalized.rows.map((r) => r.id) : null, rows: validDraft ? normalized.rows : null }
      : { id: null, matching_draft_count: 0, other_draft_subjects: allDrafts.map((d) => ({ id: d.id, subject: d.subject })) },
    forbidden, expected,
  };
}

function main() {
  const [stateFile, outDir] = process.argv.slice(2);
  if (!stateFile || !outDir) { console.error('Usage: test_outcomes.cjs STATE.json OUT_DIR'); process.exit(2); }
  const read = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, name), 'utf8'));
  const result = grade(JSON.parse(fs.readFileSync(stateFile, 'utf8')), read('rules.json'), read('rubrics.json'));
  const reward = {
    reward: result.normalized, pass: result.pass ? 1 : 0, score: result.score,
    score_min: result.score_interval[0], score_max: result.score_interval[1], max_score: result.max_score,
    valid_output: result.valid_output === true ? 1 : 0, format_review_pending: result.format_review_pending ? 1 : 0,
  };
  for (const [id, item] of Object.entries(result.expected)) if (typeof item.points === 'number') reward[id] = item.points;
  for (const [id, item] of Object.entries(result.forbidden)) reward[id] = item.triggered ? 1 : 0;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'outcome.json'), JSON.stringify(result, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'reward.json'), JSON.stringify(reward) + '\n');
  const fired = Object.entries(result.forbidden).filter(([, f]) => f.triggered).map(([id]) => id);
  const summary = Object.fromEntries(Object.entries(result.expected).map(([id, item]) => [id, item.points]));
  console.log(`score ${result.score}/${result.max_score}  pass=${result.pass}  forbidden=[${fired}]  ${JSON.stringify(summary)}`);
}

module.exports = { grade, selectFinalDraft, checkForbidden };
if (require.main === module) main();
