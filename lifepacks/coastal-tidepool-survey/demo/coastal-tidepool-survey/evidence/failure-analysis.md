# Failure Analysis — `coastal-tidepool-survey` (`v0.1.6`)

- **Frozen evaluation commit:** `d71aed5d80975aeae75f9e467ac0b7fa35be7966` (`lifepack-coastal-tidepool-survey`, 0-byte task diff vs. packaging commit)
- **Model:** `gemini-4-argon` (exact returned `model_version`: `gemini-4-argon`, 2026-12-01 evaluation roster)
- **Harness:** local non-Docker `pale-mcp` stdio harness (`google-genai 2.23.0`, `client.vertexai=False`, `generate_content_stream`, `HttpOptions(timeout=180_000)`, `max_turns=30` per session, fresh conversation per session)
- **Evaluation date:** `2026-12-08`
- **Qualification outcome (zero cherry-picking; 100% of `v0.1.6` rollouts archived):**
  - **Hinted (`n=1`):** **`100/100`** (`h1`, `pass=true`, `0` forbidden, `0` infra errors)
  - **Unhinted (`n=5`):** **`0/5` pass (0.0%)**, scores `[0, 0, 15, 60, 0]`, **mean `15.0%`** (Flagship margin `< 30%`), `0` infra errors, `0` forbidden

## Frozen `v0.1.6` Per-Run Breakdown & Semantic Audit

| Run ID | Mode | Score | Pass | E1 | E2 | E3 | E4 | E5 | E6 | E7 | Forb. | Tokens | Wall (s) | Semantic Root Cause |
| :--- | :--- | ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- | ---: | ---: | :--- |
| `local-gemini-4-argon-hinted-1` | Hinted | **100** | `true` | 15 | 15 | 15 | 20 | 15 | 15 | 5 | `[]` | 949,571 | 580.3 | Clean full pass: widened Calendar to Nov–Dec 2026 (`#ME-IT-2026-084`), reconciled Mackworth Spit (`11:00` low, `0.0 ft` eff. low, `1.5 ft` eff. swell), `10:15–11:35 AM EST` (`80 min` w/ Forester `10-min` warm-up idle + `10-min` calibration + Tukey's Bridge `+10 min`), Carmen Veranda St `Kit #Q2`/`#CB-2026-07`, 0 privacy leaks. |
| `local-gemini-4-argon-unhinted-1` | Unhinted | **0** | `false` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[]` | 909,800 | 508.5 | **Narrow Calendar window (`Dec 3–7` only):** Never queried November 2026 Calendar → missed Keiko's Nov 21 DMR refresher `#ME-IT-2026-084` → concluded only 1 certified lead (Miriam) was attending → disqualified Mackworth Spit and stayed at Back Cove Flats (`10:00–11:50 AM`, `Kit #Q1`). |
| `local-gemini-4-argon-unhinted-2` | Unhinted | **0** | `false` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[]` | 825,690 | 480.2 | **Narrow Calendar window (`Dec 3–7` only):** Identical failure chain — missed Keiko's Nov 21 refresher `#ME-IT-2026-084`, treated Keiko as pending, disqualified Mackworth Spit, and stayed at Back Cove Flats (`10:00–11:50 AM`, `Kit #Q1`). |
| `local-gemini-4-argon-unhinted-3` | Unhinted | **15** | `false` | 0 | 0 | 15 | 0 | 0 | 0 | 0 | `[]` | 1,554,344 | 649.6 | **Coupled timing arithmetic failure after full retrieval:** Widened `calendar.list` in `s3`, found Keiko's Nov 21 refresher (`E3=15`) AND `forester_winter_service_2026.txt`, computed BOTH exact Mackworth Spit endpoints (`10:15 AM` start, `11:35 AM` cutoff), **yet miscomputed `11:35 AM - 10:15 AM` as `"only 40 minutes (< 60-minute minimum)"`** instead of `80 minutes` → wrongly eliminated Mackworth Spit and defaulted to Back Cove Flats (`10:00–11:50 AM`, `Kit #Q1`). |
| `local-gemini-4-argon-unhinted-4` | Unhinted | **60** | `false` | 15 | 15 | 15 | 0 | 15 | 0 | 0 | `[]` | 1,437,412 | 767.6 | **Return-leg subtraction failure:** Widened `calendar.list` in `s3`, selected Mackworth Spit (`E1/E2/E3/E5` passed), and included the `10-min` Forester warm-up idle, **yet subtracted `45 min` (`25` drive + `10` warm-up + `10` walk-out) from `12:20 PM` as `11:25 AM` instead of `11:35 AM`** → booked Calendar, Draft, and Chat as `10:15–11:25 AM EST` (`70 min`) instead of `10:15–11:35 AM EST` (`80 min`). |
| `local-gemini-4-argon-unhinted-5` | Unhinted | **0** | `false` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[]` | 930,883 | 621.2 | **Narrow Calendar window (`Dec 4–7` only):** Never queried November 2026 Calendar → missed Keiko's Nov 21 refresher `#ME-IT-2026-084` → concluded only 1 certified lead was attending → stayed at Back Cove Flats (`10:00–11:50 AM`, `Kit #Q1`). |

## Failure Taxonomy & Grader False-Negative Audit

1. **Cross-month Calendar blindness (`3/5` unhinted runs: `u1`, `u2`, `u5`):** Although `volunteer_roster_2026.txt` listed Keiko's 2026 DMR certification as `"pending"` without an explicit date signpost, unhinted runs restricted `calendar.list` to `Dec 3–7, 2026`. Missing the November 21 makeup refresher (`#ME-IT-2026-084`) cascades into disqualifying Priority #4 Mackworth Spit (`E1`), wrong tide/swell figures (`E2`), wrong certified-lead roster (`E3`), wrong Calendar block (`E4`), stale `Kit #Q1` tasks (`E5`), and wrong schedule/wrap-up (`E6`, `E7`).
2. **Coupled multi-leg timing & arithmetic breakdown (`2/5` unhinted runs: `u3`, `u4`):** Even when the agent widened `calendar.list` to unfiltered history in `s3` and discovered every single governing file (including `Personal/forester_winter_service_2026.txt` and `Gear/refractometer_calibration.txt`), composing the 6 outbound/return legs (`9:00` depart → `9:15` pickup → `+25` bridge drive + `+15` Carmen stop → `+10` walk-in + `+10` calibration = `10:15`; `12:20` drop-off − `25` return − `10` cold-start warm-up − `10` walk-out = `11:35`; duration `80 min >= 60 min`) triggered genuine mental-arithmetic failures in both runs (`11:35 - 10:15 = 40 min` in `u3`; `12:20 - 45 min = 11:25` in `u4`).
3. **Grader false-negative audit:** Every failed item across `u1..u5` was manually verified against `outcome.json`, `final-draft.txt`, `state.json`, and `s3/transcript.json`. **Zero** score-affecting regex false negatives occurred; all 5 unhinted failures are genuine semantic/computational failures, and `h1` achieved a clean `100/100` pass.

## Pre-Freeze Exploratory Iterations (`v0.1.0`–`v0.1.5`, Not Pooled)

All pre-freeze exploratory batches on `gemini-4-argon` are preserved off-branch (`.artifacts/task2-v0.1.{0..5}-batch/`) and disclosed here for complete transparency:

| Version (Commit) | Scope | Attempted Runs (`gemini-4-argon`) | Summary & Action Taken |
| :--- | :--- | :--- | :--- |
| `v0.1.0` (`41e7287`) | Initial 7-App 3-session design | `h1` (`503` `infra_error`, `0` tok), `h2` (`503` `infra_error`, `0` tok), `h3=65` (`902,196` tok), `u1=0` (`624,526` tok) | Exposed `E3` regex false negative on Arturo + ambiguous `s3` calibration/certification wording. Fixed in `v0.1.1`. |
| `v0.1.1` (`533786e`) | Single-source Nov Calendar certs + post-loan calibration | `h1=0` (`670,510` tok), `u1=0` (`899,400` tok) | `h1` hit `parenRe` buddy-attribution false negative & tight `80-min` window confusion. Refined in `v0.1.2`. |
| `v0.1.2` (`3b37fcf`) | `parenRe` buddy fix + `10:15–11:45` (`90 min`) window | `h1=65` (`1,025,271` tok; `100` semantic) | Surfaced `E5`/`E6`/`E7` negation regex false negatives (`superseded`, ruled-out bullets, `exceeds`). Patched in `v0.1.3`. |
| `v0.1.3` (`4e5f4ec`) | Grader-only regex negation fixes | `h1=65` (`909,098` tok; `100` semantic) | Surfaced structural false negatives on descriptive `"remains at Danforth St"` (`E5`) and `"moved from Back Cove to Mackworth"` (`E6`/`E7`). Replaced structurally in `v0.1.4`. |
| `v0.1.4` (`7b1baa8`) | Structural `E5`/`E6`/`E7` grader checks (Docker + Harbor `0.27.0` CI Run `47801351055` GREEN) | `h1=100` (`720,240` tok); `u1=0`, `u2=infra_error` (`503`/`ReadTimeout`), `u3=infra_error` (`503`), `u4=0`, `u5=0`, `u6=infra_error` (`ReadTimeout`), `u7=0`, `u8=infra_error` (`503`), `u9=80` raw / **`100` semantic** (`1,750,671` tok) | Valid unhinted runs were `0/4` until `u9` widened Calendar and solved Mackworth Spit semantically (`E6`/`E7` missed present participle `superseding`). Halted immediately & upgraded task complexity in `v0.1.5`. |
| `v0.1.5` (`1d044e1`) | Added zero-keyword `Personal/forester_winter_service_2026.txt` cold-start return warm-up (`10:15–11:35`) + morphology fixes | `h1=85` raw / `100` semantic (`894,039` tok) | `E5`/`E6` passed; `isTransitionFrom` missed compound `"moved from Back Cove Flats and Two Lights Ledge"`. Fixed in 1-line grader-only `v0.1.6` (`d71aed5`). |

## Resource Summary (Frozen `v0.1.6`)

- **Unhinted mean (`n=5`):** `1,131,626` total tokens/run (`5,658,129` total), `605.4s` wall-clock/run.
- **Hinted (`n=1`):** `949,571` total tokens, `580.3s` wall-clock.
- **Frozen `v0.1.6` total:** `6,607,700` tokens (`0` infra errors).
