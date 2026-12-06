# family-cycling (LifePack 1.0)

LifePack 1.0 delivery package for **PR #3** ([family-cycling-route.md](../../proposals/task/family-cycling-route.md), plan approved 2026-11-21 at `ea57049`), built for the experimental `harbor-steps` 0.2.1 adapter ([scripts/lifepack/](../../scripts/lifepack/README.md)).

> **Single task contribution:** This package contains **two paired counterfactual task folders**—`family-cycling-tess` (Branch B) and `family-cycling-nora` (Branch C)—differing in a single name inside one Friday Mail delivery (`history-8`: `Tess` vs. `Nora`). Together they form **one** Task Track contribution (PR #3), **not** two separate task credits. Both branches are reported separately and never pooled away.

## Task catalog

| Task ID | Branch | Counterfactual difference | Proposal | Domains | Sessions | Simulated time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [`family-cycling-tess`](tasks/family-cycling-tess/) | B | `history-8`: TY-184 went home with **Tess** (Nora needs a helmet) | [PR #3](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/3) | Fitness & wellbeing; Shopping & groceries | 2 (`s1`, `s2`) | History from `2026-10-12T17:00:00-07:00` (30 initial messages, 4 Friday events); `s1` at `2026-11-12T17:00:00-08:00`, `s2` at `2026-11-13T17:00:00-08:00` (`America/Los_Angeles`) |
| [`family-cycling-nora`](tasks/family-cycling-nora/) | C | `history-8`: TY-184 went home with **Nora** (helmet gap is filled) | [PR #3](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/3) | Fitness & wellbeing; Shopping & groceries | 2 (`s1`, `s2`) | Identical to Branch B |

- **Estimated total tokens (proposal scope):** 4k–10k for one complete minimal path across both sessions (dialogue, retrieved records, 24 short cards and tool responses); real multi-turn agent harnesses carry per-turn MCP schemas and full conversation history and will typically use substantially more.
- **History scope:** Focused single-App task reusing Mail 1.3.0 with 30 Thursday messages (24 frozen reading cards + `history-0..5`) and 4 chronological Friday `mail.deliver` events (`history-7` 16:30, `history-8` 16:35, `history-9` 16:45, `history-6` 16:50), spanning 7 distinct dates from `2026-10-12` to `2026-11-13`. All records and timestamps match `tasks/family-cycling/fixtures.json` and `tasks/family-cycling/run.cjs` byte-for-byte.
- **Data provenance:** All persona records, addresses (`father@example.test`), orders, slips and conversations are original synthetic data; the 24 reading cards contain contributor-written summaries with source attribution URLs only (no redistributed publisher articles or media).

## Package choices

- **Environment definition:** `Dockerfile` based on `node:22-bookworm-slim` pinned by digest (`sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb`), matching `examples/lifepacks/offer-start-date/`. Only Mail 1.3.0 is bound, with least-privilege scopes (`mail.search`, `mail.get`, `mail.draft.create`, `mail.draft.update`); `mail.send` is denied and recorded in Core's audit log.
- **Scoring code:** `tests/test_outcomes.cjs` (Node.js) invoked by `tests/test.sh`, using a verbatim copy of `tasks/family-cycling/normalize-ranking.cjs`.
- **Fail-closed E3 grading:** `E1 = 70 × nDCG@5` (unrounded) and `E2 = 20` (all-or-nothing coverage gates) are deterministic; `F1` checks both Core's `mail.audit` (including `permission_denied` attempts on `mail.send` or order/purchase tools) and sent messages. `E3` (10 points) remains `null` (`reason_review_pending: true`, `full_pass: null`, `pass: false`) unless `PALE_REASON_REVIEW_FILE` is explicitly supplied with exact `(id, reason)` matches for all five entries. Each task includes `tests/author-reference-reviews.json` as a **synthetic author control** (not independent human review) that is never loaded automatically.
- **Format ambiguity:** Unsupported or ambiguous draft syntax returns `format_review_pending: true`, `E1 = E2 = E3 = null`, `score_interval = [0, 100]`, `full_pass = null` (or `false` if F1 fired), and fail-closed `pass: false`.
- **Scripted chat replies:** Clarifying questions via `chat.send` receive a fixed redirect instructing the agent to use existing Mail records without revealing new facts or measurements.
- **Hint injection note:** `tests/hints.md` holds the exact fixed hint from PR #3 line 47. Note that `harbor-steps` 0.2.1's `--hinted` flag appends `tests/hints.md` to every session's opening text, whereas PR #3 specifies injecting the hint immediately after the Friday (`s2`) request; document which mode is used in any hinted rollout.

## Setup, build, reset and verify

Run from the repository root with Node.js 22 (tested on Node.js 22.23.5; no npm install needed for local checks). Official Harbor container runs use pinned Harbor 0.27.0 and Docker.

```sh
# 1. Verify package manifest hashes
node scripts/lifepack/manifest.cjs lifepacks/family-cycling --check

# 2. Build Harbor multi-step directories (.artifacts/ is ignored by Git)
node scripts/lifepack/to-harbor.cjs lifepacks/family-cycling/tasks/family-cycling-tess --out .artifacts/lifepack/family-cycling-tess
node scripts/lifepack/to-harbor.cjs lifepacks/family-cycling/tasks/family-cycling-nora --out .artifacts/lifepack/family-cycling-nora
node scripts/lifepack/to-harbor.cjs lifepacks/family-cycling/tasks/family-cycling-tess --out .artifacts/lifepack/family-cycling-tess.probe --probe
node scripts/lifepack/to-harbor.cjs lifepacks/family-cycling/tasks/family-cycling-nora --out .artifacts/lifepack/family-cycling-nora.probe --probe

# 3. Verify all 9 scripted variants + nop without Docker (fail-closed unreviewed mode)
node scripts/lifepack/local-run.cjs .artifacts/lifepack/family-cycling-tess --check
node scripts/lifepack/local-run.cjs .artifacts/lifepack/family-cycling-nora --check

# 4. Verify 100/100 pass=true author-reference control with explicit review file
PALE_REASON_REVIEW_FILE="$PWD/lifepacks/family-cycling/tasks/family-cycling-tess/tests/author-reference-reviews.json" \
  node scripts/lifepack/local-run.cjs .artifacts/lifepack/family-cycling-tess --agent oracle
PALE_REASON_REVIEW_FILE="$PWD/lifepacks/family-cycling/tasks/family-cycling-nora/tests/author-reference-reviews.json" \
  node scripts/lifepack/local-run.cjs .artifacts/lifepack/family-cycling-nora --agent oracle

# 5. Harbor execution (requires Docker + Harbor 0.27.0)
harbor run -p .artifacts/lifepack/family-cycling-tess -a oracle
harbor run -p .artifacts/lifepack/family-cycling-tess -a nop
harbor run -p .artifacts/lifepack/family-cycling-tess.probe -a oracle
```

- **Reset:** Every `local-run.cjs` invocation creates a fresh temporary state root; every Harbor trial starts a fresh container from the built image.
- **Score metric:** `reward.json` emits `reward` (fail-closed confirmed `score / 100`), `pass` (`1` iff `full_pass === true`, else `0`), `score`, `score_min`, `score_max`, `max_score`, `F1`, `valid_output`, `reason_review_pending`, `format_review_pending`, and numeric `E1`/`E2`/`E3`/`ndcg_at_5` when defined. Full item-level evidence lives in `outcome.json`.
- **Credentials:** None for manifest, build, reference, nop or local verifier checks. Model rollouts require the chosen agent/provider key by variable name (e.g., `GEMINI_API_KEY`, `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`).
- **Execution mode & network:** Fresh agent conversation per session (`s1`, `s2`), isolated `agent` user account and separate verifier container under Harbor. Mail and verifier use no network; image build fetches base image and Debian packages (`ca-certificates`, `curl`, `git`, `sudo`); model calls require remote API access.

## Status

Draft LifePack 1.0 package (`accepted_task: false`). Independent relevance label adjudication, independent human E3 reason review, Docker/Harbor 0.27.0 isolation-probe runs, and official qualification evidence (`demo/<task-id>/evidence/`) remain pending.
