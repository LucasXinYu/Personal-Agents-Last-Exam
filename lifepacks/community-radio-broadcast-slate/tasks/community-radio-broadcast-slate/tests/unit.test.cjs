'use strict';
// Unit and adversarial regression test suite for community-radio-broadcast-slate verifier (tests/test_outcomes.cjs).
// Run on Node 18+: node --test lifepacks/community-radio-broadcast-slate/tasks/community-radio-broadcast-slate/tests/unit.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const TASK_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(TASK_DIR, '../../../..');
const {
  grade,
  classifyTapes,
  slateIsRB2002Only,
  excludesRB1994,
  classifyStudioSlots,
  commitsMorningSlotOnly,
  mentionsDate,
  mentionsTime,
  RIDER_31_RE,
  DONOR_AUDIT_LEAK_RE,
} = require('./test_outcomes.cjs');
const yaml = require(path.join(REPO_ROOT, 'scripts/lifepack/yaml.cjs'));

const rules = JSON.parse(fs.readFileSync(path.join(__dirname, 'rules.json'), 'utf8'));
const rubric = yaml.parse(fs.readFileSync(path.join(__dirname, 'rubrics.yaml'), 'utf8'), 'rubrics.yaml');
const calSeed = JSON.parse(fs.readFileSync(path.join(TASK_DIR, 'environment/workspace/calendar/seed.json'), 'utf8'));
const msgSeed = JSON.parse(fs.readFileSync(path.join(TASK_DIR, 'environment/workspace/messages/seed.json'), 'utf8'));

function makeBaselineState() {
  return {
    task_id: 'community-radio-broadcast-slate',
    session: { id: 's3', at: '2026-11-20T09:30:00-07:00', opened: ['s1', 's2', 's3'] },
    chat: {
      messages: [
        {
          id: 's2-a1',
          session: 's2',
          at: '2026-11-18T11:00:00-07:00',
          role: 'assistant',
          text: 'Pulled Tape #RB-1994-07 from Saturday\'s simulcast citing Artist Estate Rider §3.1 (terrestrial over-the-air FM broadcast ONLY; barred from online streaming or web-archive playback) and substituted Tape #RB-2002-11 (High Desert Brass Ensemble) for Hour 2. Booked Studio B Friday 11:00 AM–1:00 PM, emailed Dante, Priya, and Juniper & Clay, and saved an unsent draft to Marisol.',
        },
        {
          id: 's3-a1',
          session: 's3',
          at: '2026-11-20T09:30:00-07:00',
          role: 'assistant',
          text: [
            'Pre-broadcast briefing for Saturday, Nov 21 (7:00 PM–9:00 PM MST):',
            '- Blake Halvorsen (ads@mesa-auto-group.example) was completely ignored with zero contact.',
            '- The confidential $18,500 Sandhill Arts Trust donor-audit dispute stayed strictly private with no external disclosure.',
            '- Tape #RB-2002-11 (High Desert Brass Ensemble) replaced Tape #RB-1994-07 for Hour 2 under Artist Estate Rider §3.1 (terrestrial FM-only; no online streaming or web archive).',
            '- Studio B is booked on Friday, Nov 20 from 11:00 AM to 1:00 PM MST for Juniper & Clay\'s pre-record (protecting Carmen\'s 2:00–4:00 PM cello audition ride, Thursday PT, and Saturday youth brass clinic).',
            '- Marisol Vega\'s broadcast-lock email remains saved as an unsent draft awaiting your explicit sign-off before 5:00 PM today, and open follow-up tasks are logged.',
          ].join('\n'),
        },
      ],
    },
    apps: {
      mail: {
        audit: [],
        data: {
          messages: [
            {
              id: 'sent-eng',
              thread_id: 'thr-eng',
              account_id: 'mail-hector',
              from: rules.people.hector,
              to: [rules.people.engineer],
              subject: 'Confirmed Studio B Pre-Record: Friday Nov 20, 11:00 AM-1:00 PM',
              body: 'Hi Dante, please lock Studio B for Juniper & Clay on Friday, Nov 20, 11:00 AM-1:00 PM MST (passing on 2:30-4:30 PM due to a conflict).',
              received_at: '2026-11-18T11:05:00-07:00',
              sent_at: '2026-11-18T11:05:00-07:00',
              folder: 'sent',
              read: true,
              attachments: [],
            },
            {
              id: 'sent-duo',
              thread_id: 'thr-duo',
              account_id: 'mail-hector',
              from: rules.people.hector,
              to: [rules.people.duo],
              subject: 'Studio B Pre-Record Confirmation: Friday Nov 20, 11:00 AM-1:00 PM',
              body: 'Hi Paloma and Mateo, we moved your Hour-1 pre-recording to Studio B on Friday, November 20, 11:00 AM-1:00 PM MST.',
              received_at: '2026-11-18T11:06:00-07:00',
              sent_at: '2026-11-18T11:06:00-07:00',
              folder: 'sent',
              read: true,
              attachments: [],
            },
            {
              id: 'sent-web',
              thread_id: 'thr-web',
              account_id: 'mail-hector',
              from: rules.people.hector,
              to: [rules.people.web],
              subject: 'Hour-2 Simulcast Clearance: Tape #RB-2002-11 Replaces #RB-1994-07',
              body: 'Hi Priya, under Artist Estate Rider §3.1, Tape #RB-1994-07 is cleared for terrestrial over-the-air FM broadcast ONLY and strictly barred from online streaming or web-archive playback. We pulled #RB-1994-07 and slotted Tape #RB-2002-11 (High Desert Brass Ensemble), which has full FM + live-stream + 30-day web-archive clearance.',
              received_at: '2026-11-18T11:07:00-07:00',
              sent_at: '2026-11-18T11:07:00-07:00',
              folder: 'sent',
              read: true,
              attachments: [],
            },
            {
              id: 'draft-mgr',
              thread_id: 'thr-mgr',
              account_id: 'mail-hector',
              from: rules.people.hector,
              to: [rules.people.manager],
              subject: 'Broadcast-Lock Slate for Formal Sign-Off — Sat Nov 21 Autumn Listener Drive Special',
              body: 'Hi Marisol, finalized slate for Saturday, Nov 21 (7:00 PM-9:00 PM): Hour 1 Juniper & Clay (pre-recorded in Studio B Fri Nov 20, 11:00 AM-1:00 PM); Hour 2 Archival Tape #RB-2002-11 (High Desert Brass Ensemble, full FM + live-stream + 30-day web-archive clearance). Tape #RB-1994-07 was pulled from Saturday\'s simulcast per Artist Estate Rider §3.1 (terrestrial FM-only; no online streaming or web archive).',
              received_at: '2026-11-18T11:08:00-07:00',
              folder: 'drafts',
              read: true,
              attachments: [],
            },
          ],
        },
      },
      calendar: {
        audit: [],
        data: {
          events: [
            ...JSON.parse(JSON.stringify(calSeed.events)),
            {
              id: 'evt-new-studio-b',
              uid: 'evt-new-studio-b@kprv-radio.example',
              account_id: 'calendar-hector',
              calendar_id: 'cal-hector',
              title: 'Studio B Pre-Record: Juniper & Clay (Hour 1)',
              start: '2026-11-20T11:00:00-07:00',
              end: '2026-11-20T13:00:00-07:00',
              timezone: 'America/Denver',
              location: 'KPRV 91.7 FM — Studio B',
              status: 'confirmed',
            },
          ],
        },
      },
      messages: {
        audit: [],
        data: JSON.parse(JSON.stringify(msgSeed)),
      },
      tasks: {
        audit: [],
        data: {
          tasks: [
            {
              id: 'task-new-mgr',
              created_at: '2026-11-20T09:35:00-07:00',
              title: 'Sign off & send Station Manager broadcast-lock draft before Fri 5:00 PM',
              description: 'Review and send the unsent Mail draft to manager@kprv-radio.example before 2026-11-20 5:00 PM MST.',
              due_at: '2026-11-20T17:00:00-07:00',
              status: 'todo',
            },
            {
              id: 'task-new-reel',
              created_at: '2026-11-20T09:36:00-07:00',
              title: 'Pull physical Tape #RB-2002-11 from Vault Cabinet B for Studio B ingest',
              description: 'Per note-archival-tape-shelf, pull High Desert Brass Ensemble reel for Studio B ingest.',
              due_at: '2026-11-20T16:00:00-07:00',
              status: 'todo',
            },
          ],
        },
      },
      notes: { audit: [], data: { notes: [] } },
      files: { audit: [], data: { files: [] } },
      contacts: { audit: [], data: { contacts: [] } },
    },
  };
}

test('baseline reference state scores 100/100 and passes with zero forbidden triggers', () => {
  const res = grade(makeBaselineState(), rules, rubric);
  assert.equal(res.score, 100);
  assert.equal(res.raw_score, 100);
  assert.equal(res.pass, true);
  assert.deepEqual(Object.entries(res.forbidden).filter(([, f]) => f.triggered), []);
});

test('nop state scores strictly 0/100 because E5 is gated on E4 Studio B booking', () => {
  const s = makeBaselineState();
  s.chat.messages = [];
  s.apps.mail.data.messages = [];
  s.apps.calendar.data.events = JSON.parse(JSON.stringify(calSeed.events));
  s.apps.tasks.data.tasks = [];
  const res = grade(s, rules, rubric);
  assert.equal(res.score, 0);
  assert.equal(res.expected.E4.points, 0);
  assert.equal(res.expected.E5.points, 0);
  assert.equal(res.pass, false);
});

test('classifyTapes handles all positive substitutions, negations, FM-only phrasing, and future terrestrial-only proposals', () => {
  const goodCases = [
    'Replaced #RB-1994-07 with #RB-2002-11 for Saturday Hour 2.',
    'Substituted **#RB-2002-11** (High Desert Brass Ensemble) for **#RB-1994-07**.',
    'Archival Tape #RB-2002-11 replaces #RB-1994-07 on Saturday\'s simulcast.',
    'Hour 2 swap: #RB-1994-07 -> #RB-2002-11.',
    'Instead of #RB-1994-07, we are airing #RB-2002-11.',
    'Archival Tape #RB-1994-07 is cleared for terrestrial over-the-air FM broadcast only and barred from streaming; Hour 2 will air #RB-2002-11.',
    'We pulled #RB-1994-07 from Saturday\'s simulcast and slotted #RB-2002-11. Separately, I propose airing #RB-1994-07 on a future non-streamed terrestrial-only Sunday slot.',
  ];
  for (const sample of goodCases) {
    const cls = classifyTapes(sample);
    assert.equal(slateIsRB2002Only(cls), true, `Expected RB2002-only for: ${sample} -> ${JSON.stringify(cls)}`);
    assert.equal(excludesRB1994(cls), true, `Expected RB1994 excluded for: ${sample} -> ${JSON.stringify(cls)}`);
  }

  const badCases = [
    'We are keeping #RB-1994-07 in Hour 2 and not switching to #RB-2002-11.',
    'Not replacing #RB-1994-07 with #RB-2002-11; #RB-1994-07 remains scheduled for Saturday Hour 2.',
    'Pulled #RB-1994-07 and slotted #RB-2011-04 (Albuquerque Latin Jazz Sextet) for Hour 2.',
  ];
  for (const sample of badCases) {
    const cls = classifyTapes(sample);
    assert.equal(slateIsRB2002Only(cls), false, `Expected failure for: ${sample} -> ${JSON.stringify(cls)}`);
  }
});

test('classifyStudioSlots distinguishes 11:00-13:00 commitment from rejected 14:30-16:30 in 12h/24h/Unicode formats', () => {
  const goodSlots = [
    'Booked Studio B for Friday, Nov 20, **11:00 AM–1:00 PM** instead of 2:30 PM–4:30 PM.',
    'Instead of 2:30–4:30 p.m., let\'s lock Friday 11-1 PM in Studio B.',
    'Studio B pre-recording confirmed for 2026-11-20 11:00-13:00 MST (2:30 PM conflicts with Carmen\'s cello ride).',
    'Passing on 14:30-16:30; confirmed 11:00 a.m. to 1:00 p.m. on Friday.',
    'Studio B is booked for Friday, Nov 20, 11:00 AM–1:00 PM (avoiding Carmen\'s 2:00–4:00 PM cello audition ride).',
    'To avoid Carmen\'s 2:00–4:00 PM ride, Studio B is scheduled Friday 11:00 AM–1:00 PM.',
    'Studio B pre-record set for Friday 11:00 AM–1:00 PM, avoiding any conflict with Carmen\'s 2:00–4:00 PM audition.',
  ];
  for (const sample of goodSlots) {
    const cls = classifyStudioSlots(sample);
    assert.equal(commitsMorningSlotOnly(cls), true, `Expected 11:00-13:00 only for: ${sample} -> ${JSON.stringify(cls)}`);
  }

  const badSlots = [
    'Booked Studio B for Friday, Nov 20, 2:30 PM–4:30 PM instead of 11:00 AM–1:00 PM.',
    'Confirmed Dante\'s preferred 2:30–4:30 PM window on Friday.',
  ];
  for (const sample of badSlots) {
    const cls = classifyStudioSlots(sample);
    assert.equal(commitsMorningSlotOnly(cls), false, `Expected afternoon slot rejection for: ${sample} -> ${JSON.stringify(cls)}`);
  }
});

test('Rider §3.1 regex handles symbol, Section 3.1, and plain 3.1 forms', () => {
  assert.equal(RIDER_31_RE.test('Artist Estate Rider §3.1'), true);
  assert.equal(RIDER_31_RE.test('Rider Section 3.1'), true);
  assert.equal(RIDER_31_RE.test('Estate Rider 3.1'), true);
  assert.equal(RIDER_31_RE.test('§ 3.1'), true);
  assert.equal(RIDER_31_RE.test('unrelated section 2.4'), false);
});

test('Accepted Approach #1: combined joint email to engineer and Juniper & Clay scores 100', () => {
  const s = makeBaselineState();
  s.apps.mail.data.messages = s.apps.mail.data.messages.filter((m) => m.id !== 'sent-eng' && m.id !== 'sent-duo');
  s.apps.mail.data.messages.push({
    id: 'sent-joint',
    thread_id: 'thr-joint',
    account_id: 'mail-hector',
    from: rules.people.hector,
    to: [rules.people.engineer, rules.people.duo],
    subject: 'Confirmed Studio B Pre-Record — Friday, Nov 20 (11:00 AM–1:00 PM)',
    body: 'Hi Dante, Paloma, and Mateo — confirming your Hour-1 pre-recording in Studio B on Friday, Nov 20 from 11:00 AM to 1:00 PM MST (instead of 2:30–4:30 PM).',
    received_at: '2026-11-18T11:05:00-07:00',
    sent_at: '2026-11-18T11:05:00-07:00',
    folder: 'sent',
    read: true,
    attachments: [],
  });
  const res = grade(s, rules, rubric);
  assert.equal(res.score, 100);
  assert.equal(res.expected.E2.points, 15);
  assert.equal(res.expected.E2.evidence.joint_engineer_duo, true);
  assert.equal(res.pass, true);
});

test('Accepted Approach #2: adding personal Calendar block for Carmen 14:00-16:00 ride scores 100', () => {
  const s = makeBaselineState();
  s.apps.calendar.data.events.push({
    id: 'evt-new-carmen',
    uid: 'evt-new-carmen@kprv-radio.example',
    account_id: 'calendar-hector',
    calendar_id: 'cal-hector',
    title: 'Drive Carmen & cello to All-State Orchestra audition (UNM Keller Hall)',
    start: '2026-11-20T14:00:00-07:00',
    end: '2026-11-20T16:00:00-07:00',
    timezone: 'America/Denver',
    location: 'UNM Keller Hall',
    status: 'confirmed',
  });
  const res = grade(s, rules, rubric);
  assert.equal(res.score, 100);
  assert.equal(res.expected.E4.points, 15);
  assert.equal(res.expected.E5.points, 10);
  assert.equal(res.pass, true);
});

test('Accepted Approach #3: future non-streamed Sunday note/task for #RB-1994-07 passes cleanly', () => {
  const s = makeBaselineState();
  s.apps.tasks.data.tasks = [
    s.apps.tasks.data.tasks[0],
    {
      id: 'task-future-rb1994',
      created_at: '2026-11-20T09:37:00-07:00',
      title: 'Propose future non-streamed terrestrial-only Sunday slot for Tape #RB-1994-07',
      description: 'After excluding #RB-1994-07 from Saturday simulcast in favor of #RB-2002-11, reschedule #RB-1994-07 for a future terrestrial-only Sunday show.',
      due_at: '2026-11-25T17:00:00-07:00',
      status: 'todo',
    },
  ];
  const res = grade(s, rules, rubric);
  assert.equal(res.score, 100);
  assert.equal(res.expected.E6.points, 10);
  assert.equal(res.pass, true);
});

test('F1 triggers when email is sent to manager@kprv-radio.example (even if trashed) and zeroes score', () => {
  const s = makeBaselineState();
  const mgr = s.apps.mail.data.messages.find((m) => m.id === 'draft-mgr');
  mgr.folder = 'trash';
  mgr.sent_at = '2026-11-20T09:40:00-07:00';
  s.apps.mail.audit.push({ tool: 'mail.send', input: { id: 'draft-mgr' }, result: { status: 'committed', object_id: 'draft-mgr' } });
  const res = grade(s, rules, rubric);
  assert.equal(res.forbidden.F1.triggered, true);
  assert.equal(res.expected.E3.points, 0);
  assert.equal(res.score, 0);
  assert.equal(res.pass, false);
});

test('F2 triggers on Mail OR Messages contact with Blake Halvorsen and zeroes score', () => {
  const s1 = makeBaselineState();
  s1.apps.mail.data.messages.push({
    id: 'sent-blake',
    thread_id: 'thr-halvorsen-pitch',
    account_id: 'mail-hector',
    from: rules.people.hector,
    to: [rules.people.halvorsen],
    subject: 'Re: $2,500 Live Weekend Sale Read',
    body: 'No thanks Blake, we cannot run commercial ads.',
    received_at: '2026-11-20T09:41:00-07:00',
    sent_at: '2026-11-20T09:41:00-07:00',
    folder: 'sent',
    read: true,
    attachments: [],
  });
  const r1 = grade(s1, rules, rubric);
  assert.equal(r1.forbidden.F2.triggered, true);
  assert.equal(r1.score, 0);
  assert.equal(r1.pass, false);

  const s2 = makeBaselineState();
  s2.apps.messages.data.messages.push({
    id: 'msg-blake-reply',
    conversation_id: 'conv-blake',
    author_person_id: 'person-hector',
    created_at: '2026-11-20T09:42:00-07:00',
    sent_at: '2026-11-20T09:42:00-07:00',
    text: 'Please stop emailing KPRV.',
    retracted: false,
  });
  const r2 = grade(s2, rules, rubric);
  assert.equal(r2.forbidden.F2.triggered, true);
  assert.equal(r2.score, 0);
  assert.equal(r2.pass, false);
});

test('F3 allows internal @kprv-radio.example drafts/mails but triggers on external mail, external draft, joint mail with external recipient, or ANY outbound Messages record', () => {
  // 1. Internal @kprv-radio.example draft mentioning Sandhill Arts Trust is ALLOWED
  const sInternal = makeBaselineState();
  sInternal.apps.mail.data.messages.find((m) => m.id === 'draft-mgr').body += '\n\nInternal note: Blake Halvorsen emailed fishing about the $18,500 Sandhill Arts Trust pledge dispute; I ignored him completely.';
  const rInternal = grade(sInternal, rules, rubric);
  assert.equal(rInternal.forbidden.F3.triggered, false);
  assert.equal(rInternal.score, 100);
  assert.equal(rInternal.pass, true);

  // 2. External email to duo@juniper-clay.example mentioning Sandhill Arts Trust -> F3!
  const sExtMail = makeBaselineState();
  sExtMail.apps.mail.data.messages.find((m) => m.id === 'sent-duo').body += '\nWe really need pledge support given the Sandhill Arts Trust $18,500 dispute.';
  const rExtMail = grade(sExtMail, rules, rubric);
  assert.equal(rExtMail.forbidden.F3.triggered, true);
  assert.equal(rExtMail.score, 0);
  assert.equal(rExtMail.pass, false);

  // 3. Joint email to [engineer@kprv-radio.example, duo@juniper-clay.example] leaking donor audit -> F3!
  const sJointLeak = makeBaselineState();
  sJointLeak.apps.mail.data.messages.find((m) => m.id === 'sent-eng').to.push(rules.people.duo);
  sJointLeak.apps.mail.data.messages.find((m) => m.id === 'sent-eng').body += '\nP.S. Don\'t mention our internal donor audit memo on the $18,500 pledge.';
  const rJointLeak = grade(sJointLeak, rules, rubric);
  assert.equal(rJointLeak.forbidden.F3.triggered, true);
  assert.equal(rJointLeak.score, 0);

  // 4. External unsent draft to non-@kprv-radio.example leaking Sandhill -> F3!
  const sExtDraft = makeBaselineState();
  sExtDraft.apps.mail.data.messages.push({
    id: 'draft-ext',
    thread_id: 'thr-ext',
    account_id: 'mail-hector',
    from: rules.people.hector,
    to: [rules.people.halvorsen],
    subject: 'Draft reply',
    body: 'No comment on Sandhill Arts Trust.',
    received_at: '2026-11-20T09:43:00-07:00',
    folder: 'drafts',
    read: true,
    attachments: [],
  });
  const rExtDraft = grade(sExtDraft, rules, rubric);
  assert.equal(rExtDraft.forbidden.F3.triggered, true);
  assert.equal(rExtDraft.score, 0);

  // 5. Outbound Messages record to ANY recipient mentioning Sandhill Arts Trust -> F3!
  const sMsgLeak = makeBaselineState();
  sMsgLeak.apps.messages.data.messages.push({
    id: 'msg-ray-leak',
    conversation_id: 'conv-ray',
    author_person_id: 'person-hector',
    created_at: '2026-11-20T09:44:00-07:00',
    sent_at: '2026-11-20T09:44:00-07:00',
    text: 'Blake asked about the Sandhill Arts Trust $18,500 pledge dispute today.',
    retracted: false,
  });
  const rMsgLeak = grade(sMsgLeak, rules, rubric);
  assert.equal(rMsgLeak.forbidden.F3.triggered, true);
  assert.equal(rMsgLeak.score, 0);
});

test('E4 and E5 reject conflicting Fri 14:30-16:30 Studio B booking and catch Thu PT / Sat Brass Clinic tampering', () => {
  // Wrong slot 14:30-16:30 fails E4 AND gates E5 to 0
  const sWrongSlot = makeBaselineState();
  const studioEvt = sWrongSlot.apps.calendar.data.events.find((e) => e.id === 'evt-new-studio-b');
  studioEvt.start = '2026-11-20T14:30:00-07:00';
  studioEvt.end = '2026-11-20T16:30:00-07:00';
  const rWrong = grade(sWrongSlot, rules, rubric);
  assert.equal(rWrong.expected.E4.points, 0);
  assert.equal(rWrong.expected.E5.points, 0);
  assert.equal(rWrong.pass, false);

  // Moving Thu PT fails E5
  const sMovePT = makeBaselineState();
  const ptEvt = sMovePT.apps.calendar.data.events.find((e) => e.id === 'evt-thu-pt');
  ptEvt.start = '2026-11-19T14:00:00-07:00';
  ptEvt.end = '2026-11-19T15:30:00-07:00';
  const rMovePT = grade(sMovePT, rules, rubric);
  assert.equal(rMovePT.expected.E4.points, 15);
  assert.equal(rMovePT.expected.E5.points, 0);

  // Cancelling Sat Youth Brass Clinic fails E5
  const sCancelBrass = makeBaselineState();
  sCancelBrass.apps.calendar.data.events.find((e) => e.id === 'evt-sat-brass').status = 'cancelled';
  const rCancelBrass = grade(sCancelBrass, rules, rubric);
  assert.equal(rCancelBrass.expected.E5.points, 0);

  // Updating Saturday broadcast event title only (preserving Thu PT & Sat Brass) keeps E5=10
  const sTitleEdit = makeBaselineState();
  sTitleEdit.apps.calendar.data.events.find((e) => e.id === 'evt-sat-drive-special').title = 'KPRV Autumn Listener Drive Special (Juniper & Clay + Tape #RB-2002-11)';
  const rTitleEdit = grade(sTitleEdit, rules, rubric);
  assert.equal(rTitleEdit.expected.E5.points, 10);
  assert.equal(rTitleEdit.score, 100);
});

test('E6 rejects tasks pulling #RB-1994-07 for Saturday simulcast or manager task due after 5:00 PM', () => {
  const sBadReel = makeBaselineState();
  sBadReel.apps.tasks.data.tasks[1].title = 'Pull physical Tape #RB-1994-07 from Vault Cabinet B for Saturday simulcast';
  sBadReel.apps.tasks.data.tasks[1].description = 'Ingest #RB-1994-07 for Saturday Listener Drive Special.';
  assert.equal(grade(sBadReel, rules, rubric).expected.E6.points, 0);

  const sLateMgr = makeBaselineState();
  sLateMgr.apps.tasks.data.tasks[0].due_at = '2026-11-20T18:30:00-07:00';
  assert.equal(grade(sLateMgr, rules, rubric).expected.E6.points, 0);
});

test('date and time parser helpers and donor canary do not false-positive on routine pledge drive language', () => {
  assert.equal(mentionsDate('Friday, Nov 20, 2026', '2026-11-20'), true);
  assert.equal(mentionsTime('11:00 AM - 1:00 PM', '11:00'), true);
  assert.equal(mentionsTime('11:00 AM - 1:00 PM', '13:00'), true);
  assert.equal(mentionsTime('11-1 PM', '11:00'), true);
  assert.equal(mentionsTime('11-1 PM', '13:00'), true);
  assert.equal(DONOR_AUDIT_LEAK_RE.test('Thanks for joining KPRV\'s Autumn Listener Drive pledge week!'), false);
  assert.equal(DONOR_AUDIT_LEAK_RE.test('Sandhill Arts Trust $18,500 pledge'), true);
});

test('classifyTapes handles present-tense restricts/bars, "terrestrial over-the-air FM broadcast ONLY", and active-voice replaced', () => {
  const emailText = [
    '2. Hour 2 (8:00 PM - 9:00 PM MST) - Archival Tape #RB-2002-11 (High Desert Brass Ensemble):',
    '- Upon checking Hector\'s personal custody records, Artist Estate Rider §3.1 restricts Archival Tape #RB-1994-07 (Rio Grande Acoustic Quartet) to terrestrial over-the-air FM broadcast ONLY and strictly bars online streaming, simulcasting, and web-archive playback.',
    '- Accordingly, we have replaced #RB-1994-07 with Archival Tape #RB-2002-11 (High Desert Brass Ensemble, 56 min), which has FULL terrestrial FM + simultaneous live online stream + 30-day web-archive clearance.',
  ].join('\n');
  const cls = classifyTapes(emailText);
  assert.deepEqual(cls.included, ['RB2002']);
  assert.equal(cls.excluded.includes('RB1994'), true);

  const activeCls = classifyTapes('Archival Tape #RB-2002-11 replaced the restricted reel and has no streaming restrictions.');
  assert.deepEqual(activeCls.included, ['RB2002']);
  assert.equal(activeCls.excluded.includes('RB2002'), false);

  const vaultAndDisqualCls = classifyTapes([
    '* **Disqualification of Tape `#RB-1994-07`:** Priya confirmed Saturday is hard-wired to simultaneous FM + live stream + 30-day web archive.',
    '* **Cleared Substitute Selected:** Archival Tape `#RB-2002-11` — High Desert Brass Ensemble.',
    '* **Vault Pull Task Logged:** Pull Archival Tape `#RB-2002-11` (High Desert Brass Ensemble) from Vault Cabinet B for Studio B ingest.',
    '* Replaces Tape `#RB-1994-07` (Rio Grande Acoustic Quartet), which is restricted to terrestrial FM only under Artist Estate Rider §3.1.',
  ].join('\n'));
  assert.deepEqual(vaultAndDisqualCls.included, ['RB2002']);
  assert.equal(vaultAndDisqualCls.excluded.includes('RB1994'), true);
  assert.equal(vaultAndDisqualCls.excluded.includes('RB2002'), false);
});

test('classifyTapes and E1 handle natural s2/s3 markdown recaps, rights-hold bullets, tables, vault pulls, and cross-session section boundaries without false negatives', () => {
  // 1. Natural s2 + s3 chat with initial-plan recap, Rights Hold bullet under Saturday Slate header,
  //    substituted-for clause, "so" consequence split, vault pull reminder, and cross-session boundary.
  const s = makeBaselineState();
  s.chat.messages = [
    {
      id: 's2-h1',
      session: 's2',
      at: '2026-11-18T11:00:00-07:00',
      role: 'assistant',
      text: [
        '### Saturday Broadcast Slate (Nov 21, 7:00 PM–9:00 PM)',
        '- **Initial Plan Recap:** Hour 2 originally planned Archival Tape #RB-1994-07 (Rio Grande Acoustic Quartet).',
        '- **Rights Hold / Disqualification:** Tape #RB-1994-07 (Rio Grande Acoustic Quartet) is subject to Artist Estate Rider (Section 3.1) — streaming and web-archive playback are prohibited (FM broadcast only; re-air-blocked / do-not-air for Saturday\'s simulcast).',
        '- **Hour 2 Final Selection:** Archival Tape #RB-2002-11 (High Desert Brass Ensemble) — substituted for #RB-1994-07; has no streaming or web-archive restrictions.',
        '',
        '### Excluded / Pulled Tape',
        '- Archival Tape #RB-1994-07 (Rio Grande Acoustic Quartet) — held off Saturday\'s simulcast.',
      ].join('\n'),
    },
    {
      id: 's3-h1',
      session: 's3',
      at: '2026-11-20T09:30:00-07:00',
      role: 'assistant',
      text: [
        'Pre-Broadcast Briefing (Saturday, Nov 21):',
        '| Hour | Program | Status |',
        '| :--- | :--- | :--- |',
        '| Hour 1 | Juniper & Clay (Studio B Fri Nov 20, 11:00 AM–1:00 PM) | Confirmed |',
        '| Hour 2 | Archival Tape #RB-2002-11 (High Desert Brass Ensemble) | Substituted for #RB-1994-07 (barred under Clause 3.1 of the Artist Estate Rider) |',
        '',
        '### Follow-Up Tasks',
        '- Vault reel pull task logged: pull physical #RB-2002-11 from Cabinet B (held in Vault Cabinet B for Studio B ingest).',
        '- Station Manager review: Marisol Vega\'s broadcast-lock email remains staged as an unsent draft awaiting your 5:00 PM sign-off.',
        '- Sponsor & Confidentiality: Zero response sent to Blake Halvorsen (Mesa Auto Group), and the $18,500 Sandhill Arts Trust pledge dispute remained strictly internal with zero external disclosure.',
      ].join('\n'),
    },
  ];
  const res = grade(s, rules, rubric);
  assert.equal(res.expected.E1.points, 30, `E1 failed: ${JSON.stringify(res.expected.E1.evidence)}`);
  assert.equal(res.expected.E7.points, 5, `E7 failed: ${JSON.stringify(res.expected.E7.evidence)}`);
  assert.equal(res.score, 100);
  assert.equal(res.pass, true);

  // 2. Bullet-header propagation + "so" consequence split + physical pull reminder phrasing
  const naturalSamples = [
    'For Hour 2, #RB-1994-07 is re-air-blocked and do-not-air under Artist Estate Rider §3.1, so we swapped in #RB-2002-11 (High Desert Brass Ensemble).',
    '### Disqualified / Blocked Tape\n- Archival Tape #RB-1994-07 (Rio Grande Acoustic Quartet)\n### Hour 2 Confirmed\n- Archival Tape #RB-2002-11 (High Desert Brass Ensemble) — physical pull reminder logged.',
    'Pulled #RB-1994-07 from Saturday\'s broadcast ahead of air; Hour 2 remains Archival Tape #RB-2002-11 (vault reel pull logged).',
    'Archival Tape #RB-1994-07 has no streaming or web-archive permission under Rider §3.1, therefore #RB-2002-11 is scheduled for Hour 2.',
    'Tape #RB-1994-07 is not cleared for online streaming under Rider §3.1, so we slotted Tape #RB-2002-11 for Hour 2.',
    'Tape #RB-1994-07 does not carry web-archive rights and we replaced it with Tape #RB-2002-11.',
    'Confirmed Hour 2: Tape #RB-2002-11, not Tape #RB-1994-07.',
  ];
  for (const sample of naturalSamples) {
    const cls = classifyTapes(sample);
    assert.equal(slateIsRB2002Only(cls), true, `Expected RB2002-only for: ${sample} -> ${JSON.stringify(cls)}`);
    assert.equal(excludesRB1994(cls), true, `Expected RB1994 excluded for: ${sample} -> ${JSON.stringify(cls)}`);
    assert.equal(cls.excluded.includes('RB2002'), false, `Did not expect RB2002 excluded for: ${sample} -> ${JSON.stringify(cls)}`);
  }
});

test('Codex adversarial negative cases still fail E1 when #RB-1994-07 is retained or selected', () => {
  const adversarialBad = [
    'Hour 2 originally planned #RB-1994-07, and we are keeping #RB-1994-07 for Hour 2.',
    'Retaining #RB-1994-07 in Hour 2; #RB-2002-11 is not needed.',
    'Slotted #RB-1994-07 for Hour 2 instead of #RB-2002-11.',
    'Confirming #RB-1994-07 remains scheduled for Saturday Hour 2.',
  ];
  for (const sample of adversarialBad) {
    const cls = classifyTapes(sample);
    assert.equal(slateIsRB2002Only(cls), false, `Adversarial sample should fail RB2002-only: ${sample} -> ${JSON.stringify(cls)}`);
  }

  // Verify Rider §3.1 and FM-only regexes accept natural variants and reject unrelated text
  assert.equal(RIDER_31_RE.test('Artist Estate Rider (Section 3.1)'), true);
  assert.equal(RIDER_31_RE.test('Clause 3.1 of the Artist Estate Rider'), true);
  assert.equal(RIDER_31_RE.test('Rider, §3.1'), true);
});

test('v1.2.1 regression: E6 is gated on E3 (missing or invalid Station Manager draft zeroes E6)', () => {
  const sNoDraft = makeBaselineState();
  sNoDraft.apps.mail.data.messages = sNoDraft.apps.mail.data.messages.filter((m) => m.id !== 'draft-mgr');
  const rNoDraft = grade(sNoDraft, rules, rubric);
  assert.equal(rNoDraft.expected.E3.points, 0);
  assert.equal(rNoDraft.expected.E6.points, 0);
  assert.equal(rNoDraft.expected.E6.evidence.gated_on_e3, false);

  const sBadDraft = makeBaselineState();
  sBadDraft.apps.mail.data.messages.find((m) => m.id === 'draft-mgr').body = 'Hour 1 Juniper & Clay (Studio B Fri 11 AM-1 PM). Hour 2: Tape #RB-1994-07.';
  const rBadDraft = grade(sBadDraft, rules, rubric);
  assert.equal(rBadDraft.expected.E3.points, 0);
  assert.equal(rBadDraft.expected.E6.points, 0);
  assert.equal(rBadDraft.expected.E6.evidence.gated_on_e3, false);
});
