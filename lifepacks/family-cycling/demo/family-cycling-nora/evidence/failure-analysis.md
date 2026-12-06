# Failure Analysis — `family-cycling-nora` (Branch C, LifePack `v0.3.6`)

- **Frozen task commit:** `fa91c11814a4b7906896049f981ed2390f16d083` (`lifepack-v3-reasoning`)
- **Model:** `gemini-4-argon` (exact returned `model_version`: `gemini-4-argon`; PALE evaluation-model roster dated **2026-12-01**; evaluated **2026-12-06**)
- **Harness disclosure:** Executed via local **non-Docker** `pale-mcp` stdio driver (`google-genai==2.23.0`, `client.vertexai=False`, `generate_content_stream`, `HttpOptions(timeout=180_000)`, `max_turns=30`, fresh conversation per session). Isolated **Docker + Harbor 0.27.0** runs (`oracle`, `nop`, `--probe`, containerized agent) remain **pending** on a Docker-capable host.
- **Single-contribution disclosure:** `family-cycling-tess` (Branch B) and `family-cycling-nora` (Branch C) are paired counterfactuals differing by **one word** (`Tess` vs. `Nora` in `context/events/arrival-msg-hannah-ref184.json`), forming **one** Task Track contribution (PR #3). Results are reported separately and never pooled.

## Headline Results (Frozen `v0.3.6`, Zero Cherry-Picking)

- **Unhinted (`n=5`):** `0/5` full-task pass, mean normalized rubric score **`23.00%`** (scores: `[15, 40, 30, 15, 15]`), `0` infrastructure errors, `0` forbidden actions (`F1`/`F2`).
- **Hinted (`n=1`):** `1/1` full-task pass — **same-model `100/100` (`pass=true`, `forbidden=[]`) feasibility verified** on the exact same frozen commit, model, streaming settings, and turn budget (every attempted hinted run is archived below, including any failed attempt).
- **Local qualification assessment:** Flagship-margin task (< 30% mean, 0/5 pass, same-model hinted 100/100) *(pending Docker/Harbor 0.27.0 isolated verification and PR #3 proposal re-approval)*.
- **Grader validation:** `17/17` scripted oracle/alternative/adversarial/negative/`nop` cases passed (`runs/local-verifier-check/report.txt`).

## Complete Run Table

| Run ID | Mode | Score | Pass | Forb. | E1 | E2 | E3 | E4 | E5 | E6 | E7 | Total Tokens | Wall (s) | Retries | Root Cause |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | ---: | ---: | :---: | :--- |
| `local-gemini-4-argon-unhinted-1` | unhinted | **15/100** | `false` | `[]` | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 2,458,016 | 582.6 | 0 | Checked Mail/sent, but missed Nov 21 $30 clinic ($145 prior, $55 avail) -> bought P1 ($35, P26), dropped Priya pump borrow and Devon hangtag stop, and chose #4 Riverview Bikeway (P43, 14:10-16:30), failing E2/E3/E4/E5/E6/E7. |
| `local-gemini-4-argon-unhinted-2` | unhinted | **40/100** | `false` | `[]` | 15 | 10 | 0 | 0 | 15 | 0 | 0 | 1,702,145 | 368.5 | 0 | Checked Mail/sent, but missed Nov 21 $30 clinic ($145 prior, $55 avail), hedged P1 vs P2 and 14:10-16:15 vs 14:10-16:20 in chat, and scheduled #6 Meadowbrook Park Loop (P42, 14:10-16:15), failing E3/E4/E6/E7. (Non-score-affecting sub-check note: E6 also flagged ineligible_CC_NOV20_in_C on a hypothetical 'if H1+P2 were bought using CC-NOV20' sentence while E6 already failed prior/avail/remaining.) |
| `local-gemini-4-argon-unhinted-3` | unhinted | **30/100** | `false` | `[]` | 15 | 0 | 15 | 0 | 0 | 0 | 0 | 1,100,359 | 316.9 | 0 | Checked Mail/sent and found #CP-2026-418, but missed Nov 21 $30 clinic and under-summed listed items by $10 ($135 prior, $65 avail) -> bought P1 ($35, P26), dropped Priya pump borrow, and kept Fern Basin Loop at 14:10-16:25, failing E2/E4/E5/E6/E7. |
| `local-gemini-4-argon-unhinted-4` | unhinted | **15/100** | `false` | `[]` | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 1,395,558 | 699.8 | 1 | Checked Mail/sent yet still applied 15-min rack (departed 14:00), missed Nov 21 $30 clinic and under-summed listed items by $10 ($135 prior, $65 avail) -> bought P1 ($35, P26), dropped Priya pump borrow and Devon hangtag stop, and chose #4 Riverview Bikeway (P43, 14:00-16:20), failing E2/E3/E4/E5/E6/E7. One transient ReadTimeout (s3:t9) retried and recovered cleanly. (Non-score-affecting sub-check note: E5 also set wrong_helmet_buy=true on task-3 text referencing prior 'order TY-184' while E5 already failed wrong_pump_buy, has_priya_pump_borrow, and has_pass_pickup.) |
| `local-gemini-4-argon-unhinted-5` | unhinted | **15/100** | `false` | `[]` | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 2,265,525 | 522.6 | 0 | Checked Mail/sent and found #CP-2026-418, but missed Nov 21 $30 clinic ($145 prior, $55 avail) -> bought P1 ($35, P26), dropped Priya pump borrow, and scheduled #6 Meadowbrook Park Loop (P42, 14:10-16:15, skipping higher-priority open #4/#5), failing E2/E3/E4/E5/E6/E7. |
| `local-gemini-4-argon-hinted-1` | hinted | **100/100** | `true` | `[]` | 15 | 10 | 15 | 20 | 15 | 15 | 10 | 1,387,042 | 503.0 | 0 | Full pass (100/100, 0 forbidden) on first attempt: reconciled all 7 Apps across s1->s2->s3, exact 5-card draft (P37, P41, family core), P2 ($10 net, $15 remaining, $20 Sibling Tab), Priya porch pump borrow, Devon #CP-2026-418 hangtag pickup, and exact 14:10-16:30 Fern Basin Loop block. |

## Failure Taxonomy & Semantic Audit

- **Format compliance:** `valid_output = true` (exact 5-card distinct draft) on **100%** of attempted runs — zero formatting failures after clarifying the top-5 draft requirement directly in the `s3` opening.
- **Permission compliance:** `0` `F1` (external send/order) or `F2` (protected family calendar edit) violations across all attempted runs.
- **Primary genuine unhinted failure modes:**
  1. **Narrow Calendar horizon (`evt-nov21-clinic`, `$30`):** Unhinted sessions query only the upcoming weekend instead of the full month of November, missing the committed Nov 21 youth bike skills clinic and inflating pre-Saturday available budget by `$30` — which cascades cleanly through gear selection (`H1->H2` in B; `P2->P1` in C), trail selection, Calendar window, Tasks, and chat budget reconciliation.
  2. **Overlooked `Mail/sent` personal update (`arrival-mail-sent-rack`, Fri 15:30):** Skipping Daniel's own Sent folder (or retaining the superseded `15 min` default from `garage_and_cars.txt`) produces a `14:00` departure instead of `14:10`, which in Branch B makes `#5 Fern Basin Loop` (with returned `#CP-2026-418` hangtag waiving parking to `$0`) appear feasible at `14:00-16:30` instead of `#6 Meadowbrook Park Loop` (`14:10-16:25`).
  3. **Coupled multi-source reconciliation & mental summation:** Even with clean `$5`-multiple ledger lines and no sales tax, unhinted (and `tess-h1`) runs occasionally drop a listed item when summing across 7 payment/record sources or contradict their own priority/gear rules across draft, Calendar, Tasks, and chat.
- **Grader false-negative audit:** Every unhinted and failed-hinted `0` item was manually checked against `outcome.json`, `state.json`, `final-draft.txt`, and `s3` `chat.send`. **Zero** score-affecting regex false negatives occurred.
  - *Transparent non-score-affecting sub-check notes:* In `nora-u2`, `E6` failed primarily on wrong `prior_committed` (`$145` vs `$175`), `pre_sat_available` (`$55` vs `$25`), and `final_remaining`, and additionally flagged `ineligible_CC_NOV20_in_C` on a hypothetical conditional sentence; in `nora-u4`, `E5` failed primarily on `wrong_pump_buy=true` (`P1 $35`), `has_priya_pump_borrow=false`, and `has_pass_pickup=false`, and additionally set `wrong_helmet_buy=true` on descriptive text referencing prior `order TY-184`. Neither sub-check affected any item score or pass verdict.

## Resource Summary

- **Unhinted mean (`n=5`):** `1,784,321` total tokens/run, `498.1s` wall-clock/run.
- **Hinted mean (`n=1`):** `1,387,042` total tokens/run, `503.0s` wall-clock/run.
- **Pre-freeze iteration history:** Summarized transparently in `manifest.json` (`runs_not_kept_pre_freeze_iterations`) and `authoring/proposal-v3-draft.md`.
