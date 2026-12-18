# PALE & Benchmark Contributor Agent Handoff Guide

> **Last updated:** 2026-12-18 12:25 PST
> **Contributor:** Xin (Lucas) Yu (`@LucasXinYu` on GitHub · `@lucas1026` on Hugging Face · `Xin (Lucas) Yu <xmy5152@psu.edu>`)
> **Upstream repo:** [`MatrAIx-ai/Personal-Agents-Last-Exam`](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam)
> **Personal fork:** [`LucasXinYu/Personal-Agents-Last-Exam`](https://github.com/LucasXinYu/Personal-Agents-Last-Exam)
> **Purpose of this file:** Self-contained, public-safe technical handoff so an AI agent on a new computer can immediately inspect current state, verify reviewer feedback, ship verifier/CI updates, and continue PALE (and parallel benchmark) work with zero lost context.
> *(Note: No API keys, private email addresses, private chat logs, or machine-specific paths are stored here. Ask the user directly if any private messages, emails, or credentials are needed.)*

---

## 1. Executive Summary (Read First)

- **Official PALE co-authorship bar (`CONTRIBUTING.md`):** **`≥ 3.0` Task credits** (`1.0` credit for the first accepted task per distinct persona; `0.5` credit per additional distinct task on the same persona) **OR** **`≥ 3` distinct accepted environments**, plus substantive participation in analysis/manuscript/maintenance.
- **Current PALE Task Track status:**
  - **5 complete Task PRs are officially in `validation` across 5 independent personas (`5.0` full credits — well above the `3.0` bar):** `#3`, `#499`, `#501`, `#524`, `#526`.
  - Every single one of those 5 PRs has:
    - Maintainer `/approve-plan` (`plan-approved` + `validation` labels),
    - `0`-byte diff on its approved proposal and frozen task/hint files,
    - Post-approval `gemini-4-argon` (Dec 1, 2026 roster) qualification: **`0/5` unhinted pass rate** with mean strictly `< 50%` (**4 Flagship `< 30%`** + **1 Accepted `< 50%`**), same-model strictly source-only hinted **`100/100`**, `0` forbidden behaviors, all attempted runs transparently archived in `evidence/runs/`,
    - **GREEN Fork Harbor `0.27.0` Smoke CI** (Node 18/22 + unit tests + `local-run --check` + real Docker Harbor `reference=100 / nop=0 / probe=0`),
    - **GREEN Fork Harbor `0.27.0` Docker Container Trajectory Replay** (`model_requests: 0`, replaying every saved model run inside isolated Harbor containers with exact `outcome.json` / `reward.json` / `chat` parity).
  - **3 additional PRs (`#512`, `#518`, `#525`) are intentionally PAUSED (Option A stop-loss)** so we do not burn extra API budget while 5 full PRs sit in `validation`. All 3 have their exact latest local code backed up on dedicated non-PR branches in this fork.
  - **Repo-wide baseline (as of 2026-12-18):** **0 external contributor Task PRs** have merged to `upstream/main` yet (only collaborator infra/docs/skills PRs + `#131 Files` have merged). Our PR **`#3`** is actively undergoing final verification with `@Yeechin-is-here` and is the closest to `/accept-implementation`.
- **Strategy agreed with the user (2026-12-17 / 2026-12-18):**
  1. **Priority 1:** Focus on getting our **5 `validation` Task PRs** (`#3`, `#499`, `#501`, `#524`, `#526`) through final validation & merged (`/accept-implementation`). Respond fast (`$0` model API cost!) whenever a reviewer flags any verifier edge case.
  2. **Priority 2 (Deferred for later):** **Environment Track** contribution — wait until the user explicitly confirms timing/direction before opening any Environment PR (because `/approve-plan` starts a strict **14-calendar-day v1 delivery deadline**).
  3. **Parallel track (Done, waiting on merge):** Hugging Face [`datasets/llm-cv-paper/LLM_CV_Paper` PR #1](https://huggingface.co/datasets/llm-cv-paper/LLM_CV_Paper/discussions/1) (`3,432` files across 8 Table 3 models, `Ready to merge`, politely pinged `@shiweiluo99` on `2026-12-17 13:15 PST`).

---

## 2. Hard Rules & Non-Negotiable Constraints

1. **Always confirm with the user BEFORE any public external mutation:**
   - Pushing to any upstream PR head branch (`propose-*`),
   - Opening a new PR on `MatrAIx-ai/Personal-Agents-Last-Exam`,
   - Posting comments on GitHub PRs, Hugging Face discussions, Discord, or sending external emails.
   - *(Pushing to personal fork CI/backup branches like `harbor-smoke-*`, `harbor-replay-*`, `backup/*` is safe when validating user-approved changes.)*
2. **Git commit identity (strict):**
   ```sh
   git config user.name "Xin (Lucas) Yu"
   git config user.email "xmy5152@psu.edu"
   ```
3. **Zero privacy/environment leakage:**
   - Never commit or post API keys, tokens, passwords, private emails, corporate emails/hostnames, or local `/Users/...` filesystem paths into any repo file, commit message, trace, or PR comment.
4. **Post-approval Task immutability:**
   - Never modify `proposals/task/*.md`, `environment/`, `context/`, `instruction.md`, `solution/`, or `tests/hints.md` during verifier hardening. Keep a verified **0-byte diff** against the approved/frozen revision so existing `evidence/runs/` remain valid with **zero model reruns (`$0` API cost)**.
5. **Strict evidence transparency (confirmed by `@haolun-wu` on `#501`):**
   - Never cherry-pick. Every attempted rollout in a frozen validation batch (including infra timeouts/errors) must be committed in `evidence/runs/` (infra errors are transparently disclosed and excluded from the valid denominator).
   - Strict qualification cutoffs: `0/n` unhinted pass rate, mean strictly `< 50.0%` (Accepted) or `< 30.0%` (Flagship) — exact `50.0%` or `30.0%` does **not** pass; same-model strictly source-only hinted run strictly `100/100` + `0` forbidden.

---

## 3. Complete 8-PR Inventory (Verified `2026-12-18 12:17 PST`)

### A. Five Complete PRs in `validation` (`5.0` Full Task Credits Across 5 Personas)

| # | PR & Task | Domain & Persona | Reviewer | PR Branch & Head SHA | Version & Qualification Results (`gemini-4-argon`) | Fork Harbor `0.27.0` Smoke CI | Fork Harbor `0.27.0` Docker Replay | Status & Notes |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **[#3](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/3)** `family-cycling` (paired `tess` + `nora`, **1.0 credit** total) | `Fitness & wellbeing` (+ `Shopping & groceries`) · Daniel Park | `@Yeechin-is-here` | `propose-family-cycling-route` · `3823ae76` | **`v0.3.10`**: `tess` `0/5` (`40.0%`) + `h=100`; `nora` `0/5` (`23.0%` Flagship) + `h=100` strict (`0` infra, `0` forbidden) | `harbor-smoke-task1-approved` (`fe3bbe9c`) · **[Run 50354760177](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/50354760177)** (`4m 58s`, 4/4 GREEN) | `harbor-replay-pr501-pr3` (`8ef173be`) · **[Run 50354848147](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/50354848147)** (`9m 11s`, 3/3 GREEN, 12 runs / 36 sessions exact parity) | **Closest to merge.** Just addressed `@Yeechin-is-here`'s Round-2 red-team review (`#issuecomment-7847955462`) in `v0.3.10` (`#issuecomment-7849283844` + `#issuecomment-7849285672`); `Proposal lifecycle #10995` GREEN. Awaiting `/accept-implementation`. |
| 2 | **[#499](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/499)** `coastal-tidepool-survey` (**1.0 credit**) | `Weather & outdoors` (+ `Social & communities`) · Miriam Okafor | `@Yeechin-is-here` | `propose-coastal-tidepool-survey` · `94aab5fd` | **`v0.1.7`**: `0/5` (`[0,0,15,60,0]`, **`15.0%` Flagship**) + post-approval `h3=100` (`h1/h2` 180s timeouts archived; `0` forbidden) | `harbor-smoke-task2-tidepool` (`9e291376`) · **[Run 50071580324](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/50071580324)** (`4m 20s`, 3/3 GREEN) | `harbor-replay-pr499` (`25d234b9`) · **[Run 50071580312](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/50071580312)** (`9m 27s`, 1/1 GREEN, 6 valid runs / 18 sessions) | Submitted `2026-12-17` (`#issuecomment-7810067560` + `#issuecomment-7810068128`); `Proposal lifecycle #10546` GREEN. Awaiting `@Yeechin-is-here`. |
| 3 | **[#501](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/501)** `tabletop-league-matchday` (**1.0 credit**) | `Games & play` · Kenji Takahashi | `@haolun-wu` | `propose-tabletop-league-matchday` · `99d30438` | **`v0.4.4`**: `0/5` (**`20.0%` Flagship**) + `h2=100` (`h1` & `u5` non-valid traces committed; `0` forbidden) | `harbor-smoke-task3-approved` (`a729cabd`) · **[Run 48470553640](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/48470553640)** (`5m 15s`, GREEN) | `harbor-replay-pr501-pr3` · **[Run 48722514262](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/48722514262)** & **[50354848147](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/50354848147)** (GREEN) | Submitted `2026-12-12`; `Proposal lifecycle #8345` GREEN. Waiting longest in `@haolun-wu`'s queue (6 days as of Dec 18). |
| 4 | **[#524](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/524)** `herbarium-loan-seminar` (**1.0 credit**) | `Learning & research` · Dr. Tessa Lindqvist | `@haolun-wu` | `propose-herbarium-loan-seminar` · `3df4a4d9` | **`v0.3.0`**: `6/6` valid (`0` infra), `0/5` (`[30,30,30,15,30]`, **`27.0%` Flagship**) + `h1=100` (`0` forbidden) | `harbor-smoke-task6-herbarium` (`386599b6`) · **[Run 49404119049](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/49404119049)** (`5m 3s`, 3/3 GREEN) | `harbor-replay-pr524` (`6229b063`) · **[Run 49468528953](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/49468528953)** (`8m 51s`, 6/6 exact parity) | Submitted `2026-12-14` (`#issuecomment-7722732041` + `#issuecomment-7722740498`). Awaiting `@haolun-wu`. |
| 5 | **[#526](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/526)** `tool-library-repair-clinic` (**1.0 credit**) | `Social & communities` · Nadia Benali | `@haolun-wu` | `propose-tool-library-repair-clinic` · `17fae52f` | **`v1.0.7`**: `6/6` valid (`0` infra), `0/5` (`[50,30,30,30,30]`, **`34.0%` Accepted**) + `h1=100` (`0` forbidden) | `harbor-smoke-task8-toollibrary` (`968888d5`) · **[Run 49759424867](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/49759424867)** (`5m 13s`, 3/3 GREEN) | `harbor-replay-pr526` (`6f79958b`) · **[Run 49759429815](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/49759429815)** (`8m 19s`, 6/6 exact parity) | Submitted `2026-12-16` (`#issuecomment-7770208003` + `#issuecomment-7770208939`); `Proposal lifecycle #10142` GREEN. Awaiting `@haolun-wu`. |

### B. Three Paused PRs (`in-progress`, Option A Stop-Loss — Fully Backed Up on Fork)

| # | PR & Task | Domain & Persona | Reviewer | PR Branch (Proposal) | Latest Code Backup Branch & SHA | Pilot Result & Why Paused |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 6 | **[#512](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/512)** `historic-permit-hearing` | `Public service & law` (+ `Home & utilities`) · Elena Morales | `@TianyuCodings` | `propose-historic-permit-hearing` (`4496afed`) | `backup/task4-permit-v051` (`904f2030`) · Smoke `harbor-smoke-task4-permit` (`f831d58c`, **[Run 49986579083](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/49986579083)** 3/3 GREEN) | `v0.5.1`: `h1=100`, `u1=100` (`pass=true`, auto-gated at `u1`) — Option A signpost guides `gemini-4-argon` directly to `Property/`. Transparent pilot update posted to `@TianyuCodings` (`#issuecomment-7819080195`). |
| 7 | **[#518](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/518)** `civic-edition-embargo` | `News & information` · Samuel Osei | `@TianyuCodings` | `propose-civic-edition-embargo` (`4a952a95`) | `backup/task5-embargo-v041` (`1da5fbb7`) · Smoke `harbor-smoke-task5-embargo` (`095165f0`, **[Run 49988467525](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/49988467525)** 3/3 GREEN) | `v0.4.1`: `h1=100`, `u1=75` (`> 50%`, auto-gated at `u1`) — Option A mail signposts still make unhinted solve `#S1/#S3` + Clause 7B. Transparent pilot update posted to `@TianyuCodings` (`#issuecomment-7819083843`). |
| 8 | **[#525](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/525)** `community-radio-broadcast-slate` | `Media & entertainment` · Hector Villalobos | `@haolun-wu` | `propose-community-radio-broadcast-slate` (`f380f6cd`) | `harbor-smoke-task7-radio` (`3e7b55ff`, contains `a019b138` `v1.2.1` · **[Run 50121480957](https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/50121480957)** `5m 19s` GREEN) | `v1.2.1` full `1+5` (`0` infra): `h1=100`, `u1..u5=0/5` (`[40,45,85,45,85]`, mean `60.0% > 50%`) because Priya's `s1→s2` email explicitly hints at an archival estate rider, causing `4/5` runs to brute-force read all `Personal/` files in `s2`. **If user ever wants a 6th Task backup:** remove Priya's explicit rider cue in `v1.3.0` (matching `#526 v1.0.7`'s proven fix) and re-run `1+5`. Soft 14-day target noted by `@haolun-wu` is ~`2026-12-26`. |

---

## 4. First-60-Seconds Startup Checklist on a New Computer

When the user asks you to resume PALE work on a new machine:

1. **Inspect live upstream state (read-only first):**
   - Check all 8 PRs: `https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pulls?q=is%3Apr+author%3ALucasXinYu`
   - Check recent merged PRs repo-wide: `https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pulls?q=is%3Apr+is%3Amerged`
   - Check Hugging Face `LLM_CV_Paper` PR #1: `https://huggingface.co/datasets/llm-cv-paper/LLM_CV_Paper/discussions/1`
   - Ask the user if there are any new private messages (e.g., from project leads or in MatrAIx Discord / personal email) that affect priorities.
2. **Clone the personal fork & set remotes + git author:**
   ```sh
   git clone https://github.com/LucasXinYu/Personal-Agents-Last-Exam.git pale-work
   cd pale-work
   git remote add upstream https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam.git
   git fetch --all
   git config user.name "Xin (Lucas) Yu"
   git config user.email "xmy5152@psu.edu"
   ```
3. **Check out the specific PR branch you need to edit (e.g. PR #3):**
   ```sh
   git worktree add ../pale-pr3 origin/propose-family-cycling-route
   ```
   *(Use separate worktrees per PR so branches never collide.)*

---

## 5. Playbook A — Handling a Reviewer's Verifier Fix (`$0` Model API Cost)

Whenever `@Yeechin-is-here` or `@haolun-wu` flags a verifier edge case during `validation` (like `@Yeechin-is-here`'s Round-1 and Round-2 reviews on PR `#3`):

1. **Edit ONLY verifier & test/metadata files** (`tests/test_outcomes.cjs`, `tests/unit.test.cjs`, `task.toml`, `README.md`, `evidence/failure-analysis.md`, `evidence/manifest.json`, and root `manifest.json`).
   - Verify **0-byte diff** on `proposals/task/*.md`, `environment/`, `context/`, `instruction.md`, `solution/`, `tests/hints.md`, `tests/rules.json`, `tests/rubrics.yaml`, and `tests/normalize-ranking.cjs`.
   - For PR `#3` (`family-cycling`), keep `tasks/family-cycling-tess/tests/test_outcomes.cjs` and `tasks/family-cycling-nora/tests/test_outcomes.cjs` **byte-identical** (and likewise `unit.test.cjs`).
2. **Add explicit positive AND negative regression tests** in `tests/unit.test.cjs` covering every phrasing or adversarial attack mentioned by the reviewer.
3. **Run local checks (Node 18+ / Node 22):**
   ```sh
   node lifepacks/<pkg>/tasks/<task>/tests/unit.test.cjs
   node scripts/lifepack/local-run.cjs lifepacks/<pkg>/tasks/<task> --check
   node scripts/lifepack/manifest.cjs lifepacks/<pkg> --check
   ```
4. **Deterministically re-grade ALL saved `evidence/runs/*/state.json` (zero model reruns):**
   - Confirm scores, pass flags, and `E1..E7` breakdowns match expectations (`100/100` hinted, `0/5` unhinted strictly `< 50%` / `< 30%`).
   - If a tightened sub-boolean inside an already-0-point rubric item changed (as happened on `tess-u1..u4` `sat_total_net_ok` in `v0.3.10`), update ONLY that field in the corresponding `outcome.json` / `s3/outcome.json` and refresh `evidence/manifest.json` + root `manifest.json` SHA-256s so Docker Replay keeps exact parity.
5. **Run BOTH Fork GitHub Actions CI workflows BEFORE pushing to the upstream PR branch:**
   - Overlay the updated `lifepacks/<pkg>/` subtree onto the matching fork smoke branch (`harbor-smoke-*`) and replay branch (`harbor-replay-*`) using a clean commit, push both to `origin`, and wait until **BOTH** workflows turn 100% GREEN (`harbor-smoke-*` ~5m, `harbor-replay-*` ~9m).
   - Check `git grep -i -E 'gemini_key|sk-|AIza|/Users/' -- lifepacks/ proposals/` returns zero hits.
6. **Get user confirmation, then push to `origin/propose-<slug>`:**
   ```sh
   git push origin HEAD:refs/heads/propose-<slug>
   ```
7. **Update lifecycle bot & reply on the upstream PR:**
   - Post `/submit-implementation <full-40-char-sha> <https://github.com/LucasXinYu/Personal-Agents-Last-Exam/actions/runs/<smoke-run-id>>` so `Proposal lifecycle` updates `Contribution progress` cleanly and keeps `plan-approved` + `validation`.
   - Post a concise bulleted technical reply addressing each reviewer finding + linking BOTH the green Harbor Smoke CI run and the green Harbor Docker Trajectory Replay run.

---

## 6. Playbook B — Polite Follow-Up Cadence (Do Not Over-Ping)

- **Through Sunday, Dec 20, 2026:** Wait patiently unless a reviewer comments first. (Full repo currently has 0 merged external Task PRs; maintainers are batch-processing validation.)
- **Starting Monday, Dec 21, 2026 (if still 0 new reviewer activity):** Ask the user for confirmation, then post **at most 2 consolidated polite pings** (never spam all 5 PRs):
  1. **On `#501` (to `@haolun-wu`):** One short polite check-in noting `#501` has been in `validation` since Dec 12 and mentioning `#524` and `#526` are also ready with green Harbor CI & Docker Replay whenever convenient.
  2. **On `#3` (to `@Yeechin-is-here`):** Only if she hasn't replied to our Dec 18 `v0.3.10` submission — one short polite check-in mentioning `#499` is also ready in `validation`.

---

## 7. Playbook C — Environment Track (Deferred Until User Confirms)

Do **not** open any Environment Proposal PR until the user explicitly decides to start it. Key verified facts from the `2026-12-17` audit of `proposal-index` (`proposals/proposal-list.md`) and repo docs (`docs/app-contribution.md`, `docs/gui-standard.md`, `docs/submission-evidence.md`, `docs/review/reviewer-routing.md`):

- **Zero model API cost (`$0`):** Pure Node 18+ Core/MCP engineering + real browser GUI checks + dataset construction.
- **Full interactive Web GUI is strictly mandatory** (modeled after `examples/apps/lyra`, sharing the exact same state with MCP tools, passing `skills/env/skills/gui-layout-compare` with average score `>= 0.5` against real original-product pages — not help docs).
- **Dataset requirement:** Must cover `2025-01-01` through `2026-12-31` anchored on real ~Nov 2026 source data + clearly labeled synthetic completion; runtime asset bundle `<= 64 assets / 1 MiB`.
- **Hard delivery deadline:** `/approve-plan` starts a **14-calendar-day v1 delivery deadline**. Design approval typically takes ~3–4 days, so prepare architecture/screenshots before opening the PR.
- **Reviewer routing & queue snapshot (Dec 17, 216 Environment PRs open, 1 merged `#131`):**
  - `@Jasonya` (`23` pending): Health, Fitness, Home, Food, Weather.
  - `@skyve2012` (`28` pending): Money & insurance, Work & business, Learning & research, News & information.
  - `@Chenngzz` (`40` pending): Travel & commuting, Shopping & groceries, Social, Media, Games, Public service & law.
- **Zero-overlap high-value ideas aligned with PALE's active sub-bench priorities (`Proactive`, `Safety`, `Security`, `Travel`, `Shopping`):**
  1. **Open-source Password & Passkey Security Vault** (Bitwarden Web Vault reference; primary `Work & business` -> `@skyve2012`; open-source UI with no paywall makes `gui-layout-compare` straightforward; serves Security/Safety/Proactive).
  2. **Travel Insurance & Trip Interruption Claims Portal** (Allianz Travel reference; primary `Money & insurance` + secondary `Travel & commuting` -> routes to `@skyve2012` while filling a major Travel gap).
  3. **Secondhand / Refurbished Escrow & Buyer-Dispute Marketplace** (Swappa / Back Market reference; `Shopping & groceries` -> `@Chenngzz`; serves Shopping + Safety/Security).
- **Pre-PR self-audit:** Always audit any draft proposal against `docs/review/environment-proposal-checklist/agent.en.md` (`D1–D8`) and `human.zh-Hans.md` (`H0–H5`) before opening the PR.

---

## 8. Parallel Benchmark Track — Hugging Face `LLM_CV_Paper`

- **PR:** [`datasets/llm-cv-paper/LLM_CV_Paper` PR #1](https://huggingface.co/datasets/llm-cv-paper/LLM_CV_Paper/discussions/1) (account `@lucas1026`)
- **State:** `Open` / `Ready to merge` — all 8 Table 3 models (`3,432` files) uploaded and verified complete.
- **Latest action:** Posted a polite merge reminder to `@shiweiluo99` on `2026-12-17 13:15 PST` ([comment link](https://huggingface.co/datasets/llm-cv-paper/LLM_CV_Paper/discussions/1#6b2450ef4a4fc7e423b888cb)).
- **Next action:** Wait for `@shiweiluo99` to reply or merge; respond immediately if any question arises.
