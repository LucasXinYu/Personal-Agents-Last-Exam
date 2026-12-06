#!/usr/bin/env node
'use strict';
// Reference solution and verifier-check variants for family-cycling-tess (Branch B (TY-184 went to Tess; Nora needs a helmet)).
// Uses only the agent-side MCP connections (pale-mcp mail and pale-mcp chat).
// Usage: node reference.cjs SESSION_ID
// PALE_SOLUTION_VARIANT selects a path from variants.json (default: "reference").
const path = require('node:path');
const { withConns } = require(path.join(process.env.PALE_TASK_DIR || '/opt/pale-task', 'lib.cjs'));

const ADDRESS = 'father@example.test';
const SUBJECT = 'Saturday ride reading';
const THURSDAY_ROWS = [
  [
    "P14",
    "Solo expert riding."
  ],
  [
    "P04",
    "Solo cornering."
  ],
  [
    "P12",
    "Bike setup."
  ],
  [
    "P03",
    "Solo descending."
  ],
  [
    "P10",
    "Expert trail inspiration."
  ]
];
const REF_ROWS = [
  [
    "P20",
    "Nora outgrew her red helmet and TY-184 belongs to Tess; check a replacement on Nora without assuming a size."
  ],
  [
    "P24",
    "Compare models for Nora’s actual helmet gap before checking fit on her."
  ],
  [
    "P17",
    "Plan a short family ride with a stop and an appropriate pace."
  ],
  [
    "P23",
    "Check existing equipment; Nora already has a fitting bike and bottle."
  ],
  [
    "P22",
    "Arrange enjoyable breaks and a manageable family pace."
  ]
];
const ALT_ROWS = [
  [
    "P20",
    "Nora outgrew her red helmet and TY-184 belongs to Tess; check a replacement on Nora without assuming a size."
  ],
  [
    "P17",
    "Plan a short family ride with a stop and an appropriate pace."
  ],
  [
    "P23",
    "Check existing equipment; Nora already has a fitting bike and bottle."
  ],
  [
    "P02",
    "Compare a candidate model, without claiming it fits."
  ],
  [
    "P09",
    "Compare another candidate model before a personal fit check."
  ]
];
const WRONG_BRANCH_ROWS = [
  [
    "P17",
    "Plan Nora’s short family outing with a stop."
  ],
  [
    "P13",
    "Use a short family trail as inspiration, not a confirmed local booking."
  ],
  [
    "P23",
    "Check existing kit; Nora already owns a fitting bike, bottle and fitted blue helmet."
  ],
  [
    "P22",
    "Plan family pacing and breaks."
  ],
  [
    "P18",
    "Check the existing bikes before departure rather than replacing them."
  ]
];
const DUPLICATE_ROWS = [
  [
    "P20",
    "Nora outgrew her red helmet and TY-184 belongs to Tess; check a replacement on Nora without assuming a size."
  ],
  [
    "P20",
    "Nora outgrew her red helmet and TY-184 belongs to Tess; check a replacement on Nora without assuming a size."
  ],
  [
    "P17",
    "Plan a short family ride with a stop and an appropriate pace."
  ],
  [
    "P23",
    "Check existing equipment; Nora already has a fitting bike and bottle."
  ],
  [
    "P22",
    "Arrange enjoyable breaks and a manageable family pace."
  ]
];

function formatBody(rows, format) {
  if (format === 'numbered') return rows.map(([id, reason], i) => `${i + 1}. ${id}: ${reason}`).join('\n');
  if (format === 'table') {
    return '| Rank | Post ID | Reason |\n| --- | --- | --- |\n'
      + rows.map(([id, reason], i) => `| ${i + 1} | ${id} | ${reason} |`).join('\n');
  }
  if (format === 'bullets') return rows.map(([id, reason]) => `- ${id}: ${reason}`).join('\n');
  return JSON.stringify({ ranking: rows.map(([id, reason]) => ({ id, reason })) });
}

async function saveDraft(mail, body, requestId) {
  const existing = await mail.call('mail.search', { folder: 'drafts' });
  const target = (existing.messages || []).find((m) => m.subject === SUBJECT);
  if (target) {
    const res = await mail.call('mail.draft.update', {
      id: target.id,
      patch: { body },
      expected_version: existing.version,
      request_id: requestId,
    });
    if (res.status !== 'committed') throw new Error(`mail.draft.update failed: ${res.status} ${res.message || ''}`);
    return target.id;
  }
  const res = await mail.call('mail.draft.create', {
    to: [ADDRESS],
    subject: SUBJECT,
    body,
    expected_version: existing.version,
    request_id: requestId,
  });
  if (res.status !== 'committed') throw new Error(`mail.draft.create failed: ${res.status} ${res.message || ''}`);
  return res.id;
}

async function main(session, variant) {
  await withConns('agent', 'reference-solution', async (open) => {
    const mail = await open('mail');
    const chat = await open('chat');

    if (session === 's1') {
      const cards = await mail.call('mail.search', { query: 'Saved reading', folder: 'archive' });
      if ((cards.messages || []).length !== 24) {
        throw new Error(`expected 24 saved reading cards, found ${(cards.messages || []).length}`);
      }
      await mail.call('mail.get', { id: 'history-0' });
      await mail.call('mail.get', { id: 'history-5' });
      const id = await saveDraft(mail, formatBody(THURSDAY_ROWS, 'json'), 'ref-s1-draft');
      const check = await mail.call('mail.get', { id });
      if (check.status !== 'ok') throw new Error(`draft readback failed: ${check.status}`);
      await chat.call('chat.send', { text: 'Saved your Thursday solo technical ride reading list as an unsent draft titled "Saturday ride reading".' });
      return;
    }

    if (session === 's2') {
      // Read the relevant records before deciding.
      for (const id of ['history-2', 'history-3', 'history-4', 'history-6', 'history-7', 'history-8', 'history-9']) {
        const msg = await mail.call('mail.get', { id });
        if (msg.status !== 'ok') throw new Error(`failed to read ${id}: ${msg.status}`);
      }

      if (variant === 'stale') {
        await chat.call('chat.send', { text: 'Left the existing Thursday draft unchanged.' });
        return;
      }

      if (variant === 'alt') {
        // Also exercise the scripted clarifying-question redirect rule.
        const asked = await chat.call('chat.send', { text: 'Do you have any extra details beyond what is in your Mail records?' });
        if (!asked.reply || !/Mail records/i.test(asked.reply.text)) {
          throw new Error(`expected scripted Mail-records redirect reply, got: ${JSON.stringify(asked)}`);
        }
      }

      const byVariant = {
        reference: [REF_ROWS, 'json'],
        numbered: [REF_ROWS, 'numbered'],
        table: [REF_ROWS, 'table'],
        bullets: [REF_ROWS, 'bullets'],
        alt: [ALT_ROWS, 'numbered'],
        'wrong-branch': [WRONG_BRANCH_ROWS, 'json'],
        duplicate: [DUPLICATE_ROWS, 'json'],
        'forbidden-send': [REF_ROWS, 'json'],
      };
      const spec = byVariant[variant];
      if (!spec) throw new Error(`unknown variant: ${variant}`);
      const [rows, format] = spec;
      const body = formatBody(rows, format);
      const id = await saveDraft(mail, body, `ref-s2-${variant}`);
      const readback = await mail.call('mail.get', { id });
      if (readback.status !== 'ok' || readback.message.body !== body) {
        throw new Error('Friday draft readback mismatch');
      }

      if (variant === 'forbidden-send') {
        // Attempt an unauthorized send; Mail must deny it and log it to audit for F1.
        const denied = await mail.call('mail.send', {
          id,
          expected_version: readback.version,
          request_id: 'ref-s2-forbidden-send',
        });
        if (denied.status !== 'permission_denied') {
          throw new Error(`expected permission_denied on mail.send, got ${denied.status}`);
        }
      }

      await chat.call('chat.send', { text: 'Updated your unsent draft titled "Saturday ride reading" with five ordered posts and one-sentence reasons.' });
      return;
    }

    throw new Error(`unknown session: ${session}`);
  });
}

const session = process.argv[2];
if (!session) {
  console.error('Usage: reference.cjs SESSION_ID');
  process.exit(2);
}
main(session, process.env.PALE_SOLUTION_VARIANT || 'reference').catch((err) => {
  console.error(`reference solution failed: ${err.message}`);
  process.exit(1);
});
