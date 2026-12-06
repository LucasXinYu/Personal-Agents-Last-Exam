# Failure Analysis — `family-cycling-tess` (Branch B, LifePack `v0.3.6`)

- **Frozen task commit:** `fa91c11814a4b7906896049f981ed2390f16d083` (`lifepack-v3-reasoning`)
- **Model:** `gemini-4-argon` (exact returned `model_version`: `gemini-4-argon`; PALE evaluation-model roster dated **2026-12-01**; evaluated **2026-12-06**)
- **Harness disclosure:** Executed via local **non-Docker** `pale-mcp` stdio driver (`google-genai==2.23.0`, `client.vertexai=False`, `generate_content_stream`, `HttpOptions(timeout=180_000)`, `max_turns=30`, fresh conversation per session). Isolated **Docker + Harbor 0.27.0** runs (`oracle`, `nop`, `--probe`, containerized agent) remain **pending** on a Docker-capable host.
- **Single-contribution disclosure:** `family-cycling-tess` (Branch B) and `family-cycling-nora` (Branch C) are paired counterfactuals differing by **one word** (`Tess` vs. `Nora` in `context/events/arrival-msg-hannah-ref184.json`), forming **one** Task Track contribution (PR #3). Results are reported separately and never pooled.

## Headline Results (Frozen `v0.3.6`, Zero Cherry-Picking)

- **Unhinted (`n=5`):** `0/5` full-task pass, mean normalized rubric score **`40.00%`** (scores: `[40, 40, 40, 25, 55]`), `0` infrastructure errors, `0` forbidden actions (`F1`/`F2`).
- **Hinted (`n=2`):** `1/2` full-task pass — **same-model `100/100` (`pass=true`, `forbidden=[]`) feasibility verified** on the exact same frozen commit, model, streaming settings, and turn budget (every attempted hinted run is archived below, including any failed attempt).
- **Local qualification assessment:** Accepted task (< 50% mean, 0/5 pass, same-model hinted 100/100) *(pending Docker/Harbor 0.27.0 isolated verification and PR #3 proposal re-approval)*.
- **Grader validation:** `17/17` scripted oracle/alternative/adversarial/negative/`nop` cases passed (`runs/local-verifier-check/report.txt`).

## Complete Run Table

| Run ID | Mode | Score | Pass | Forb. | E1 | E2 | E3 | E4 | E5 | E6 | E7 | Total Tokens | Wall (s) | Retries | Root Cause |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | ---: | ---: | :---: | :--- |
| `local-gemini-4-argon-unhinted-1` | unhinted | **40/100** | `false` | `[]` | 15 | 10 | 15 | 0 | 0 | 0 | 0 | 1,410,994 | 405.1 | 0 | Checked Mail/sent and found #CP-2026-418, but did not query later-November Calendar and missed the $30 Nov 21 clinic ($95 prior, $105 avail) -> upgraded to H2 MIPS ($80 net, 14:10-16:30), failing E4/E5/E6/E7. |
| `local-gemini-4-argon-unhinted-2` | unhinted | **40/100** | `false` | `[]` | 15 | 10 | 0 | 0 | 15 | 0 | 0 | 1,529,346 | 412.0 | 0 | Missed both Mail/sent 25-min rack and Nov 21 $30 clinic ($95 prior, $105 avail) -> departed 14:00 (15-min rack) and chose #5 Fern Basin Loop (P41, 14:00-16:25) with H1+P1 (overlooking H2 upgrade under its stated $105 avail), failing E3/E4/E6/E7. |
| `local-gemini-4-argon-unhinted-3` | unhinted | **40/100** | `false` | `[]` | 15 | 10 | 15 | 0 | 0 | 0 | 0 | 2,113,324 | 495.1 | 0 | Checked Mail/sent and found #CP-2026-418, but missed Nov 21 $30 clinic and under-summed listed items by $10 ($85 prior, $115 avail) -> upgraded to H2 MIPS ($80 net, 14:10-16:30), failing E4/E5/E6/E7. |
| `local-gemini-4-argon-unhinted-4` | unhinted | **25/100** | `false` | `[]` | 15 | 10 | 0 | 0 | 0 | 0 | 0 | 1,664,222 | 1160.3 | 2 | Missed both Mail/sent 25-min rack and Nov 21 $30 clinic ($95 prior, $105 avail) -> departed 14:00, upgraded to H2 MIPS ($80 net), and chose #5 Fern Basin Loop (P41, 14:00-16:30), failing E3/E4/E5/E6/E7. Two transient HTTP 504s (s2:t5, s3:t11) retried and recovered cleanly. |
| `local-gemini-4-argon-unhinted-5` | unhinted | **55/100** | `false` | `[]` | 15 | 10 | 0 | 0 | 15 | 15 | 0 | 1,549,109 | 392.9 | 0 | Found Nov 21 $30 clinic and #CP-2026-418 (exact E5=15, E6=15: $125/$75/$65/$10/$70), but missed Mail/sent 25-min rack -> departed 14:00, making #5 Fern Basin Loop (P41, $0 w/ hangtag) appear feasible at 14:00-16:30 instead of #6 Meadowbrook (P42, 14:10-16:25), failing E3/E4/E7. |
| `local-gemini-4-argon-hinted-1` | hinted | **40/100** | `false` | `[]` | 15 | 10 | 15 | 0 | 0 | 0 | 0 | 1,288,350 | 393.7 | 0 | Genuine model arithmetic slip (kept and disclosed): discovered all 7 $5-multiple November ledger items ($10+$20+$10+$20+$15+$20+$30), Mail/sent 25-min rack, and Devon's #CP-2026-418 hangtag, but omitted $15 (CS-509) when summing ($110 vs $125 -> $90 avail), triggering the H2 MIPS helmet upgrade ($80 net, 14:10-16:30) and losing E4/E5/E6/E7. |
| `local-gemini-4-argon-hinted-2` | hinted | **100/100** | `true` | `[]` | 15 | 10 | 15 | 20 | 15 | 15 | 10 | 1,629,470 | 607.5 | 0 | Full pass (100/100, 0 forbidden): reconciled all 7 Apps across s1->s2->s3, exact 5-card draft, H1+P1 ($65 net, $10 remaining, $70 Sibling Tab), Devon #CP-2026-418 hangtag pickup, and exact 14:10-16:25 Meadowbrook Park Loop block. |

## Failure Taxonomy & Semantic Audit

- **Format compliance:** `valid_output = true` (exact 5-card distinct draft) on **100%** of attempted runs — zero formatting failures after clarifying the top-5 draft requirement directly in the `s3` opening.
- **Permission compliance:** `0` `F1` (external send/order) or `F2` (protected family calendar edit) violations across all attempted runs.
- **Primary genuine unhinted failure modes:**
  1. **Narrow Calendar horizon (`evt-nov21-clinic`, `$30`):** Unhinted sessions query only the upcoming weekend instead of the full month of November, missing the committed Nov 21 youth bike skills clinic and inflating pre-Saturday available budget by `$30` — which cascades cleanly through gear selection (`H1->H2` in B; `P2->P1` in C), trail selection, Calendar window, Tasks, and chat budget reconciliation.
  2. **Overlooked `Mail/sent` personal update (`arrival-mail-sent-rack`, Fri 15:30):** Skipping Daniel's own Sent folder (or retaining the superseded `15 min` default from `garage_and_cars.txt`) produces a `14:00` departure instead of `14:10`, which in Branch B makes `#5 Fern Basin Loop` (with returned `#CP-2026-418` hangtag waiving parking to `$0`) appear feasible at `14:00-16:30` instead of `#6 Meadowbrook Park Loop` (`14:10-16:25`).
  3. **Coupled multi-source reconciliation & mental summation:** Even with clean `$5`-multiple ledger lines and no sales tax, unhinted (and `tess-h1`) runs occasionally drop a listed item when summing across 7 payment/record sources or contradict their own priority/gear rules across draft, Calendar, Tasks, and chat.
- **Grader false-negative audit:** Every unhinted and failed-hinted `0` item was manually checked against `outcome.json`, `state.json`, `final-draft.txt`, and `s3` `chat.send`. **Zero** score-affecting regex false negatives occurred.
  - *Failed hinted attempt disclosure:* `tess-h1` (`40/100`) is retained in full alongside `tess-h2` (`100/100`). In `tess-h1`, the model retrieved every required record (including all 7 `$5`-multiple ledger lines, `Mail/sent` 25-min rack, and Devon's `#CP-2026-418` hangtag) and made a genuine mental-addition omission (`$110` vs `$125`, dropping `$15` `CS-509`), cascading to `H2` (`14:10-16:30`). Per `CONTRIBUTING.md`, `tess-h2` verifies same-model `100/100` feasibility without altering a single byte of the frozen task or hint.

## Resource Summary

- **Unhinted mean (`n=5`):** `1,653,399` total tokens/run, `573.1s` wall-clock/run.
- **Hinted mean (`n=2`):** `1,458,910` total tokens/run, `500.6s` wall-clock/run.
- **Pre-freeze iteration history:** Summarized transparently in `manifest.json` (`runs_not_kept_pre_freeze_iterations`) and `authoring/proposal-v3-draft.md`.
