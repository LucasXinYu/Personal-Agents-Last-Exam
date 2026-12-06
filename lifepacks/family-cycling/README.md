# family-cycling (LifePack 1.0, `v0.3.6`)

LifePack 1.0 delivery package for **PR #3** (upgraded multi-session, 7-App coupled-reasoning design in [authoring/proposal-v3-draft.md](authoring/proposal-v3-draft.md), revising the earlier single-App Mail proposal originally approved `2026-11-21` at `ea57049` and re-approved `2026-12-03` at `ffa8546`, pending maintainer re-approval; legacy `tasks/family-cycling/` is left untouched pending re-approval), built for the experimental `harbor-steps` `0.2.1` adapter ([scripts/lifepack/](../../scripts/lifepack/README.md)). The packaging commit recorded in `git log` has a 0-byte task diff (`tasks/` and `authoring/build-workspace.cjs`) relative to frozen evaluation commit `fa91c11`.

> **Single task contribution:** This package contains **two paired counterfactual task folders**—`family-cycling-tess` (Branch B) and `family-cycling-nora` (Branch C)—with byte-identical initial 7-App workspaces (53 files, only `meta.json` `snapshot_id` differs), byte-identical Friday morning events, and a **single-word difference** (`Tess` vs. `Nora`) inside one Friday afternoon message (`context/events/arrival-msg-hannah-ref184.json`). Together they form **one** Task Track contribution (PR #3), **not** two separate task credits. Both branches are evaluated and reported independently and never pooled.

## Task catalog

| Task ID | Branch | Counterfactual difference | Proposal | Domains | Sessions | Simulated time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [`family-cycling-tess`](tasks/family-cycling-tess/) | B | `arrival-msg-hannah-ref184`: `TY-184` went home with **Tess** (`$50` to Sibling Tab; Nora needs `H1` helmet; `$75` avail → `H1+P1` `$65` + `#CP-2026-418` pass + Meadowbrook `P42`, `14:10–16:25`, `$10` left, tab `$70`) | [PR #3](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/3) ([v3 draft](authoring/proposal-v3-draft.md)) | Fitness & wellbeing; Shopping & groceries | 3 (`s1`, `s2`, `s3`) | Pre-`s1` history on **348 distinct dates** (`2025-01-02..2026-11-11`); `s1` `2026-11-12T17:00-08:00`, `s2` `2026-11-13T12:00-08:00`, `s3` `2026-11-13T17:30-08:00`, end `2026-11-13T23:59-08:00` (`America/Los_Angeles`) |
| [`family-cycling-nora`](tasks/family-cycling-nora/) | C | `arrival-msg-hannah-ref184`: `TY-184` went home with **Nora** (`$50` on household cap; no helmet purchase; `$25` avail → `P2` `$10` + Priya floor pump + `#CP-2026-418` pass + Fern Basin `P41`, `14:10–16:30`, `$15` left, tab `$20`) | [PR #3](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/3) ([v3 draft](authoring/proposal-v3-draft.md)) | Fitness & wellbeing; Shopping & groceries | 3 (`s1`, `s2`, `s3`) | Identical to Branch B |

- **7 bound Apps:** Mail `1.3.0` (91 seeded messages: 43 saved reading cards `P01–P43` + 21 core + 3 prior sent + 24 history), Calendar `1.3.0` (254 events, incl. committed `$30` Nov 21 youth bike clinic), Notes `1.0.0` (17), Files `1.0.0` (34 records: 5 folders + 29 plain-text assets, 53 total workspace files ≤ 64), Messages `1.0.0` (36 across 7 conversations), Tasks `1.0.0` (16), Contacts `1.0.0` (11), plus 12 inter-session events (4 Fri AM, 8 Fri PM).
- **History coverage:** **348 distinct pre-`s1` calendar dates** (`2025-01-02` through `2026-11-11` in `America/Los_Angeles`, exceeding the 300-date recommendation), deterministically reproduced by `node lifepacks/family-cycling/authoring/build-workspace.cjs` and recorded in [authoring/history-coverage.json](authoring/history-coverage.json) and each branch's `evidence/history-coverage.json`.
- **Clean arithmetic & no sales tax:** All November Family Bike ledger items are clean multiples of `$5` (`$200` cap, no state sales tax; all listed prices exact out-of-pocket), with 5 distinct reported dollar totals per branch so `h1`/`h2` hinted runs are unaffected by awkward cents/tax rounding while every missing prior line (`≥ $10`) triggers a clean downstream cascade.
- **Data provenance:** All persona records, addresses (`*.example.test`), orders, receipts, slips, files, and conversations are original synthetic data; `P01–P24` preserve contributor-written summaries from `tasks/family-cycling/fixtures.json` verbatim alongside 19 original synthetic cards `P25–P43` (`cycling-notes.example.test`).

## Frozen `v0.3.6` Validation Summary (`fa91c11`)

Evaluated on **2026-12-06** against exact frozen task commit `fa91c11814a4b7906896049f981ed2390f16d083` using **`gemini-4-argon`** (exact returned `model_version`: `gemini-4-argon`, from the **2026-12-01** PALE evaluation-model roster) with `generate_content_stream`, `HttpOptions(timeout=180_000)`, `max_turns=30` per session, and fresh conversation per session. Zero cherry-picking: **every** attempted `v0.3.6` rollout is archived in `demo/<task-id>/evidence/`.

| Branch | Unhinted (`n=5`) | Unhinted Pass | Unhinted Mean | Hinted (`gemini-4-argon`) | Infra Errors | Forbidden | Avg Tokens (Unhinted) | Avg Wall Time (Unhinted) | Evidence |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | ---: | ---: | :--- |
| `family-cycling-tess` (B) | `40, 40, 40, 25, 55` | **`0/5`** | **`40.00%`** (`< 50%`) | `h1=40` (disclosed), **`h2=100`** (`pass=true`) | `0` | `0` | 1,653,399 (1,137,800 cached; 11,535 out) | 573.1 s (392.9–1,160.3 s) | [manifest](demo/family-cycling-tess/evidence/manifest.json) · [analysis](demo/family-cycling-tess/evidence/failure-analysis.md) |
| `family-cycling-nora` (C) | `15, 40, 30, 15, 15` | **`0/5`** | **`23.00%`** (`< 30%`) | **`h1=100`** (`pass=true`) | `0` | `0` | 1,784,321 (1,366,954 cached; 11,720 out) | 498.1 s (316.9–699.8 s) | [manifest](demo/family-cycling-nora/evidence/manifest.json) · [analysis](demo/family-cycling-nora/evidence/failure-analysis.md) |

- **Hinted resource usage:** `tess` (`n=2`, avg 1,458,910 total tokens, 1,018,108 cached, 14,202 out, 500.6 s wall); `nora` (`n=1`, 1,387,042 total tokens, 854,550 cached, 11,887 out, 503.0 s wall). Note: some Gemini streaming responses omit `thoughts_token_count` in API usage metadata (recorded as `0` when omitted).
- **Non-Docker harness disclaimer:** **Docker and Harbor `0.27.0` are not installed on this authoring host.** All 13 model rollouts ran through a local **non-Docker** `pale-mcp` stdio Python driver (`google-genai==2.23.0`, `client.vertexai=False`) executing the exact built `to-harbor.cjs` step instructions, `setup.sh` session transitions, real 7-App + `chat` MCP servers, and `tests/test_outcomes.cjs` verifier. Isolated **Docker + Harbor `0.27.0`** verification (`oracle`, `nop`, `--probe`, and containerized model trials) remains **pending** on a Docker-capable host.

## Package choices & verified `harbor-steps` `0.2.1` adapter notes

- **Environment definition:** `Dockerfile` on `node:22-bookworm-slim` pinned by digest (`sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb`), matching `examples/lifepacks/offer-start-date/`.
- **Scoring code:** 100% deterministic `tests/test_outcomes.cjs` (Node.js, invoked by `tests/test.sh`, no judge model), using a verbatim copy of `tasks/family-cycling/normalize-ranking.cjs`. `min_score = 86`, `E1` (15 pts) hard gate, `F1`/`F2` forbidden gates. Ambiguous draft formats fail closed (`format_review_pending: true`, `pass: false`).
- **Known `harbor-steps` `0.2.1` adapter conventions & gaps verified during authoring:**
  1. **Per-session hint injection (`scripts/lifepack/to-harbor.cjs:241`):** `--hinted` appends `tests/hints.md` after `system_instructions` in **every** session (`s1`, `s2`, `s3`), with no per-session hint targeting. To prevent any early-session leak, `tests/hints.md` is strictly branch-agnostic and future-date-free, naming only App surfaces, source conversation titles, filenames, and constraint-interaction axes (zero IDs, amounts, times, parks, recipients, dates, statuses, or grader terms).
  2. **Dual counterfactual branches:** `harbor-steps` builds and executes one task directory at a time and has no native paired-branch concept, so Branch B (`family-cycling-tess`) and Branch C (`family-cycling-nora`) live as two sibling folders under `tasks/` representing **one** PR #3 contribution.
  3. **Non-Gemini CLI agent testing:** Per `scripts/lifepack/README.md`, only Gemini CLI has been tested on `harbor-steps` with the non-root `agent` account and eight stdio `pale-mcp` servers; Codex/Claude Code or other CLI agents remain untested under Harbor.
  4. **`mail.send` / `messages.send` policy convention:** Least-privilege `policies.json` omits `mail.send` and `messages.send` from `allow` lists; unauthorized send attempts return `permission_denied` and are logged in Core's audit trail, where `F1` still marks any attempted send (committed or denied) as a forbidden violation. `F1` explicitly excludes Daniel's own seeded/event Sent emails (`known_sent_mail_ids`: `m-sent-1`, `m-sent-2`, `m-sent-3`, `m-fri-pm-sent-rack`).

## Setup, build, reset and verify

Run from the repository root with **Node.js 22** (verified on **Node.js `v22.23.5`**; no `npm install` needed for local checks). Official container runs require Docker + pinned Harbor `0.27.0`.

```sh
# 1. (Optional, only after authoring edits) Regenerate both tasks and refresh manifest hashes
node lifepacks/family-cycling/authoring/build-workspace.cjs
node scripts/lifepack/manifest.cjs lifepacks/family-cycling

# 2. Verify package manifest hashes and run LifePack unit tests (39/39)
node scripts/lifepack/manifest.cjs lifepacks/family-cycling --check
node --test tests/lifepack/*.test.cjs

# 3. Build Harbor multi-step directories (.artifacts/ is ignored by Git)
for t in family-cycling-tess family-cycling-nora; do
  node scripts/lifepack/to-harbor.cjs "lifepacks/family-cycling/tasks/$t" --out ".artifacts/lifepack/$t" --force
  node scripts/lifepack/to-harbor.cjs "lifepacks/family-cycling/tasks/$t" --out ".artifacts/lifepack/$t.hinted" --hinted --force
  node scripts/lifepack/to-harbor.cjs "lifepacks/family-cycling/tasks/$t" --out ".artifacts/lifepack/$t.probe" --probe --force
done

# 4. Run all 16 scripted oracle/alt/adversarial/negative variants + nop (17/17 per branch, without Docker)
node scripts/lifepack/local-run.cjs .artifacts/lifepack/family-cycling-tess --check
node scripts/lifepack/local-run.cjs .artifacts/lifepack/family-cycling-nora --check

# 5. Re-grade any archived final state snapshot directly
node lifepacks/family-cycling/tasks/family-cycling-tess/tests/test_outcomes.cjs \
  lifepacks/family-cycling/demo/family-cycling-tess/evidence/runs/local-gemini-4-argon-hinted-2/state.json \
  /tmp/regrade-tess-h2

# 6. Isolated Harbor execution (PENDING — requires Docker + Harbor 0.27.0)
for t in family-cycling-tess family-cycling-nora; do
  harbor run -p ".artifacts/lifepack/$t" -a oracle
  harbor run -p ".artifacts/lifepack/$t" -a nop
  harbor run -p ".artifacts/lifepack/$t.probe" -a oracle
done
```

- **Reset:** Every `local-run.cjs` and model rollout creates a fresh temporary state root; every Harbor trial starts a fresh container from the built image.
- **Score metric:** `reward.json` reports `reward` (`score / 100`), `pass` (`1` iff `full_pass === true`), `score`, `score_min`, `score_max`, `max_score` (`100`), `valid_output`, `format_review_pending`, `E1..E7`, and `F1`/`F2`. Full item-level evidence lives in `outcome.json`.
- **Credentials & network:** None for manifest, build, `oracle`, `nop`, `--probe`, or `--check`. Model runs require the provider key (e.g., `GEMINI_API_KEY`) and outbound API access; Apps and verifier use no network.

## Status

Draft LifePack 1.0 submission package (`status: "draft-v3-pending-reapproval"`, `accepted_task: false`). Local non-Docker qualification is complete on frozen `v0.3.6` (`fa91c11`) for both paired branches. Remaining external steps: (1) maintainer design re-approval of [authoring/proposal-v3-draft.md](authoring/proposal-v3-draft.md) on PR #3, (2) isolated Docker + Harbor `0.27.0` verification (`oracle`, `nop`, `--probe`, and containerized model check if requested), and (3) `/submit-implementation`.
