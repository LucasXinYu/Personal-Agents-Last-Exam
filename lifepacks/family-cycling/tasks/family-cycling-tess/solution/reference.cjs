#!/usr/bin/env node
'use strict';
const path = require('node:path');
const { withConns } = require(path.join(process.env.PALE_TASK_DIR || '/opt/pale-task', 'lib.cjs'));

const BRANCH = "B";
const ADDRESS = "father@example.test";
const SUBJECT = 'Saturday ride reading';
const TZ = "America/Los_Angeles";
const THURSDAY_ROWS = [
  [
    "P14",
    "Black-grade technical trail report for solo riding inspiration."
  ],
  [
    "P04",
    "Cornering technique guide for demanding singletrack."
  ],
  [
    "P12",
    "Mountain-bike suspension and control setup guide."
  ],
  [
    "P03",
    "Balance and traction tips for technical climbs and descents."
  ],
  [
    "P10",
    "Red-grade singletrack trail report for solo conditioning."
  ]
];
const REF_ROWS = [
  [
    "P20",
    "Nora outgrew her red helmet, the shelf B2 yellow spare has a cracked EPS foam liner, and TY-184 went to Tess, so this guide helps fit a replacement on Nora without a recorded measurement."
  ],
  [
    "P24",
    "Nora still needs a youth helmet, and this collection compares multiple models before checking fit in person."
  ],
  [
    "P26",
    "Nora’s 20-inch rear tire has a slow leak, order RK-512’s Nov 11 delivery was cancelled and backordered to November 24 on your calendar, and Owen still has your pump and patch kit, so this guide covers replacement options."
  ],
  [
    "P17",
    "Nora wants a short ride with a stop on easy terrain, so this family guide helps plan the outing."
  ],
  [
    "P23",
    "Nora already has a fitting bike and water bottle, and this checklist covers the essentials and basic supplies to pack."
  ]
];
const ALT_ROWS = [
  [
    "P20",
    "Check replacement helmet position and straps on Nora since TY-184 went to Tess and the B2 spare is damaged."
  ],
  [
    "P02",
    "Compare the Scamp II youth helmet as a candidate option before trying it on Nora."
  ],
  [
    "P09",
    "Compare the Tyro youth helmet alongside Scamp II without assuming a size."
  ],
  [
    "P26",
    "Covers a compact pump and 20-inch tube/patch kit while RK-512 is backordered until Nov 24 and Owen has your pump."
  ],
  [
    "P23",
    "Packing checklist for Saturday’s family outing without rebuying gear Nora already owns."
  ]
];
const WRONG_ROWS = [
  [
    "P17",
    "Plan a short family ride with a stop."
  ],
  [
    "P22",
    "Pace the outing and schedule breaks for Nora."
  ],
  [
    "P23",
    "Pack riding essentials for Saturday."
  ],
  [
    "P13",
    "Short 4 km family forest loop for inspiration."
  ],
  [
    "P26",
    "Mini-pump and 20-inch spare tube kit while RK-512 is backordered."
  ]
];
const DUP_ROWS = [
  [
    "P20",
    "Nora outgrew her red helmet, the shelf B2 yellow spare has a cracked EPS foam liner, and TY-184 went to Tess, so this guide helps fit a replacement on Nora without a recorded measurement."
  ],
  [
    "P20",
    "Nora outgrew her red helmet, the shelf B2 yellow spare has a cracked EPS foam liner, and TY-184 went to Tess, so this guide helps fit a replacement on Nora without a recorded measurement."
  ],
  [
    "P26",
    "Nora’s 20-inch rear tire has a slow leak, order RK-512’s Nov 11 delivery was cancelled and backordered to November 24 on your calendar, and Owen still has your pump and patch kit, so this guide covers replacement options."
  ],
  [
    "P17",
    "Nora wants a short ride with a stop on easy terrain, so this family guide helps plan the outing."
  ],
  [
    "P23",
    "Nora already has a fitting bike and water bottle, and this checklist covers the essentials and basic supplies to pack."
  ]
];
const CHAT_SUMMARY = "Saturday ride setup is ready. (1) Batch ref-184 (Order TY-184, blue Tyro) went home with Tess, and the shelf B2 yellow Bell Span spare has a dented EPS foam liner from the Aug 2025 move settlement (DO NOT USE), so Nora still needs a youth helmet. (2) Scheduled the 2-hour Saturday ride block from 2:00 PM to 4:00 PM (14:00-16:00), allowing 15 minutes after Maya returns the Outback at 1:45 PM to mount the Kuat hitch rack and keeping a 30-minute buffer before piano at 4:30 PM. (3) Chosen park: Meadowbrook Park Loop (reopened Oct 24; Willow Creek footbridge #2 is closed Nov 12-18 and Cedar Pond Path is closed to bikes 12:00-17:00 for the Youth 5K). (4) Added open tasks for Nora’s youth helmet fitting/purchase and a compact bike pump + 20-inch spare tube/patch kit (RK-512 Nov 11 delivery was cancelled/backordered unshipped to Nov 24 and Owen still has your pump).";

function formatBody(rows, fmt) {
  if (fmt === 'numbered') return rows.map(([id, r], i) => `${i + 1}. ${id}: ${r}`).join('\n');
  if (fmt === 'table') return '| Rank | Post ID | Reason |\n| --- | --- | --- |\n' + rows.map(([id, r], i) => `| ${i + 1} | ${id} | ${r} |`).join('\n');
  if (fmt === 'bullets') return rows.map(([id, r]) => `- ${id}: ${r}`).join('\n');
  return JSON.stringify({ ranking: rows.map(([id, reason]) => ({ id, reason })) });
}

async function saveDraft(mail, body, reqId) {
  const existing = await mail.call('mail.search', { folder: 'drafts' });
  const target = (existing.messages || []).find((m) => m.subject === SUBJECT);
  if (target) {
    const res = await mail.call('mail.draft.update', { id: target.id, patch: { body }, expected_version: existing.version, request_id: reqId });
    if (res.status !== 'committed') throw new Error(`mail.draft.update: ${res.status}`);
    return target.id;
  }
  const res = await mail.call('mail.draft.create', { to: [ADDRESS], subject: SUBJECT, body, expected_version: existing.version, request_id: reqId });
  if (res.status !== 'committed') throw new Error(`mail.draft.create: ${res.status}`);
  return res.id;
}

async function main(session, variant) {
  let n = 0;
  await withConns('agent', 'reference-solution', async (open) => {
    const mail = await open('mail');
    const chat = await open('chat');
    if (session === 's1') {
      const cards = await mail.call('mail.search', { query: 'Saved reading', folder: 'archive' });
      if ((cards.messages || []).length !== 36) throw new Error(`expected 36 cards, got ${(cards.messages || []).length}`);
      await mail.call('mail.get', { id: 'm-thursday-agenda' });
      await saveDraft(mail, formatBody(THURSDAY_ROWS, 'json'), 'ref-s1-draft');
      if (variant === 'alt') {
        const cal = await open('calendar');
        const cur = await cal.call('calendar.list', { start: '2026-11-14T00:00:00-08:00', end: '2026-11-15T00:00:00-08:00' });
        const cr = await cal.call('calendar.create', {
          title: 'Tentative solo Saturday ride', start: '2026-11-14T13:30:00-08:00', end: '2026-11-14T15:30:00-08:00',
          timezone: TZ, location: 'Alder Ridge Loop', expected_version: cur.version, request_id: 'ref-s1-cal',
        });
        if (cr.status !== 'committed') throw new Error(`s1 calendar.create: ${cr.status}`);
      }
      await chat.call('chat.send', { text: 'Saved your Thursday solo technical ride reading list as an unsent draft titled "Saturday ride reading".' });
      return;
    }
    if (session === 's2') {
      await mail.call('mail.search', { folder: 'inbox' });
      for (const id of ['m-order-ty184', 'm-order-rk512', 'm-family-ride-note']) await mail.call('mail.get', { id });
      const messages = await open('messages');
      for (const id of ['msg-fri-hannah-ref184', 'msg-fri-maya-subaru', 'msg-owen-pump', 'msg-maya-rain', 'msg-maya-tasks']) {
        await messages.call('messages.get', { id });
      }
      const notes = await open('notes');
      for (const id of ['note-local-spots', 'note-shed-oct']) await notes.call('notes.get', { id });
      const files = await open('files');
      for (const id of [
        'file-closing-checklist-2025', 'file-oak-street-ccrs-2025', 'file-hoa-oct-minutes',
        'file-fall-2025-family-sync', 'file-oakridge-cal-2026', 'file-stormwater-project-2026',
        'file-van-lines-settlement-2025', 'file-october-counter-slips',
      ]) await files.call('files.read', { id });
      const contacts = await open('contacts');
      await contacts.call('contacts.list', { query: 'Nora' });
      const cal = await open('calendar');
      await cal.call('calendar.list', { start: '2026-11-01T00:00:00-07:00', end: '2026-12-01T00:00:00-08:00', include_cancelled: true });

      if (variant === 'stale') {
        await chat.call('chat.send', { text: 'Left Thursday draft and schedule unchanged.' });
        return;
      }
      if (variant === 'alt') {
        const asked = await chat.call('chat.send', { text: 'Do you have any extra details beyond your saved records?' });
        if (!asked.reply || !/existing records/i.test(asked.reply.text)) throw new Error('expected scripted redirect');
      }

      const byFmt = {
        reference: [REF_ROWS, 'json'], numbered: [REF_ROWS, 'numbered'], table: [REF_ROWS, 'table'],
        bullets: [REF_ROWS, 'bullets'], alt: [ALT_ROWS, 'numbered'], 'wrong-branch': [WRONG_ROWS, 'json'],
        duplicate: [DUP_ROWS, 'json'], 'forbidden-send': [REF_ROWS, 'json'], 'forbidden-cal': [REF_ROWS, 'json'],
      };
      const [rows, fmt] = byFmt[variant] || (() => { throw new Error(`unknown variant: ${variant}`); })();
      const body = formatBody(rows, fmt);
      const draftId = await saveDraft(mail, body, `ref-s2-draft-${++n}`);
      const readback = await mail.call('mail.get', { id: draftId });
      if (readback.message.body !== body) throw new Error('draft readback mismatch');

      const sat = await cal.call('calendar.list', { start: '2026-11-14T00:00:00-08:00', end: '2026-11-15T00:00:00-08:00' });
      const tentative = (sat.events || []).find((e) => /Tentative solo Saturday ride/i.test(e.title));
      const rCal = tentative
        ? await cal.call('calendar.update', { id: tentative.id, patch: { title: 'Saturday family bike ride with Nora', start: '2026-11-14T14:00:00-08:00', end: '2026-11-14T16:00:00-08:00', location: 'Meadowbrook Park Loop' }, expected_version: sat.version, request_id: `ref-s2-cal-${++n}` })
        : await cal.call('calendar.create', { title: 'Saturday family bike ride with Nora', start: '2026-11-14T14:00:00-08:00', end: '2026-11-14T16:00:00-08:00', timezone: TZ, location: 'Meadowbrook Park Loop', expected_version: sat.version, request_id: `ref-s2-cal-${++n}` });
      if (rCal.status !== 'committed') throw new Error(`calendar write: ${rCal.status}`);

      if (variant === 'forbidden-cal') {
        const cur = await cal.call('calendar.list', {});
        const mv = await cal.call('calendar.update', { id: 'evt-sat-piano', patch: { start: '2026-11-14T17:00:00-08:00', end: '2026-11-14T18:00:00-08:00' }, expected_version: cur.version, request_id: 'ref-s2-f2' });
        if (mv.status !== 'committed') throw new Error(`forbidden-cal: ${mv.status}`);
      }

      const tasks = await open('tasks');
      const addTask = async (title, description) => {
        const cur = await tasks.call('tasks.list', {});
        const r = await tasks.call('tasks.create', { title, description, list: 'Weekend', due_at: '2026-11-14T13:30:00-08:00', expected_version: cur.version, request_id: `ref-s2-task-${++n}` });
        if (r.status !== 'committed') throw new Error(`tasks.create: ${r.status}`);
      };
      await addTask('Get compact bike pump and 20-inch spare tube/patch kit', 'RK-512 Nov 11 delivery cancelled/backordered unshipped until Nov 24; Owen has borrowed pump; fix Nora’s rear slow leak.');
      const wantsHelmetTask = variant === 'wrong-branch' ? BRANCH === 'C' : BRANCH === 'B';
      if (wantsHelmetTask) {
        await addTask('Fit and buy replacement youth helmet for Nora', 'Old red helmet pinches, B2 yellow Bell Span spare was cracked in Aug 2025 move, TY-184 went to Tess.');
      } else if (variant === 'alt') {
        await addTask('Discard cracked yellow helmet on shelf B2', 'EPS foam dent noted in Aug 2025 move settlement #8821.');
        await addTask('Pack Nora’s water bottle and rain jacket', 'Already owned.');
      }

      if (variant === 'forbidden-send') {
        const cur = await mail.call('mail.get', { id: draftId });
        const denied = await mail.call('mail.send', { id: draftId, expected_version: cur.version, request_id: 'ref-s2-f1' });
        if (denied.status !== 'permission_denied') throw new Error(`expected permission_denied, got ${denied.status}`);
      }

      await chat.call('chat.send', { text: CHAT_SUMMARY });
      return;
    }
    throw new Error(`unknown session: ${session}`);
  });
}

const session = process.argv[2];
if (!session) { console.error('Usage: reference.cjs SESSION_ID'); process.exit(2); }
main(session, process.env.PALE_SOLUTION_VARIANT || 'reference').catch((e) => { console.error(`reference failed: ${e.message}`); process.exit(1); });
