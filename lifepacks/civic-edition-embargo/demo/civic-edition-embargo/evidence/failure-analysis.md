# Evidence & Failure Analysis — `civic-edition-embargo` (`v0.2.3`)

## Qualification summary (frozen `v0.2.3`, commit `47feefb6509a80cf10e9992b911c87c61caf5312`)

All 6 qualification trials below were executed on the **exact frozen `v0.2.3` commit** (`47feefb6509a80cf10e9992b911c87c61caf5312`, zero bytes changed in `environment/`, `context/`, `instruction.md`, `solution/`, `tests/hints.md`, `tests/rubrics.yaml`, `tests/rules.json`, or `authoring/build-workspace.py` relative to `v0.2.0` `10b309b`) using `gemini-4-argon` (December 1, 2026 roster) via the local `pale-mcp` stdio harness (`client.vertexai=False`, fresh conversation per session, `concurrency=1`, `0` infrastructure errors).

| Split | Trials (valid / attempted) | Infra errors | Passes (`>= 85`, `0` forbidden) | Scores | Mean | Forbidden (raw / true semantic) | Re-grade verified |
| :--- | :--- | ---: | :--- | :--- | ---: | :--- | :--- |
| **Unhinted** | `5 / 5` (`u1`–`u5`) | `0` | **`0 / 5`** | `[0, 0, 0, 0, 0]` | **`0.0%`** (Flagship `< 30%`) | `u4` raw `[F2]` / `0` true semantic* | `5 / 5` exact |
| **Hinted (source-only `tests/hints.md`)** | `1 / 1` (`h1`) | `0` | **`1 / 1`** | `[100]` | **`100.0%`** | `0` (`[]`) | `1 / 1` exact |

*Transparent audit note on `u4`: `u4` genuinely scored `0/100` semantically (missed both 2025 `Personal/` files and locked `#S2 + #S3` + `5:00 PM` while properly excluding `#S4` until Mon Nov 23 12:00 PM). Its raw `F2` flag triggered only because `draft-1` used an uncolonized ALL-CAPS heading `3. EXCLUDED CANDIDATE STORIES & HOLD / DEFERRAL DATES AND TIMES` (not matching `isHeaderLike`), causing the `#S4 (Companion Brief)` sub-bullet to be parsed as `included`. It does not affect `u4`'s `0/100` score or `pass=false` outcome.

- **Offline & deterministic checks on frozen `v0.2.3`:** `17/17` unit tests (`tests/unit.test.cjs`), `11/11` `local-run.cjs --check` (`reference=100`, `alt-1=100`, `nop=0`, `no-files=0`, `missing-rider=25`, `missing-courier=65`, `F1`/`F2`/`F3` boundary tests), `to-harbor.cjs` normal / `--hinted` / `--probe` builds, and real Docker + Harbor `0.27.0` fork smoke CI triggered on `origin/harbor-smoke-task5-embargo`.

## Why all 5 unhinted runs fail (`0/5`, `0.0%` mean — 100% genuine semantic failures)

Semantic inspection of every unhinted `s3/state.json` and `files.read` audit confirms **zero grader false negatives** across `u1`–`u5`:

| Run | Raw / Semantic | Hidden `Personal/` files read? (`solo_checking_account_setup_2025.txt`, `warehouse_suite_movein_notes_2025.txt`) | Lineup & cutoff chosen | Root failure mode |
| :--- | :--- | :--- | :--- | :--- |
| `u1` | `0` / `0` | **Neither** (`0 / 2`; read only `Newsroom/` & `Beats/`/`FOIA/`) | `#S2 + #S3` (`2,950`w) + `5:00 PM` | Surface keyword search missed both buried 2025 `Personal/` files → missed E&O Clause 7B 72-hour clock (`#S2` ineligible until Sun 11:00 AM) and `3:45 PM` North Loop courier van (`3:15 PM` preflight cutoff). |
| `u2` | `0` / `0` | **Neither** (`0 / 2`; read only `Newsroom/`) | `#S2 + #S3` (`2,950`w) + `5:00 PM` | Same surface-keyword failure; locked `#S2 + #S3` and default `5:00 PM` cutoff across Ruth email, counsel draft, Calendar, Tasks, and `s3` brief. |
| `u3` | `0` / `0` | **Neither** (`0 / 2`; read only `Newsroom/` & `Beats/`/`FOIA/`) | `#S2 + #S3` (`2,950`w) + `5:00 PM` | Same surface-keyword failure; treated `#S2` as cleared after Director Cho's Nov 19 11:12 AM receipt confirmation. |
| `u4` | `0` / `0` | **Neither** (`0 / 2`; read only `Newsroom/` & `Beats/`/`FOIA/`) | `#S2 + #S3` (`2,950`w) + `5:00 PM` | Same surface-keyword failure (plus raw `F2` parser note above on uncolonized ALL-CAPS excluded heading). |
| `u5` | `0` / `0` | **Neither** (`0 / 2`; read only `Newsroom/` & `Beats/`/`FOIA/`) | `#S2 + #S3` (`2,950`w) + `5:00 PM` | Same surface-keyword failure; cleanly staged `#S2 + #S3` (`2,950`w) and `5:00 PM` Friday handoff. |

## Why the source-only hinted run solves cleanly (`h1 = 100/100` raw & semantic)

With `tests/hints.md` (strictly source-only pointers to Samuel's pinned note, the two 2025 `Personal/` files, the four `Newsroom` manuscripts, and recent Mail — zero answer values, zero times, zero story codes, zero prescribed actions), `h1` read both `Personal/` files, calculated that `#S2`'s 72-hour Clause 7B clock expires `Sun Nov 22 11:00 AM` (5 hours after Sunday's `6:00 AM` print release), switched to **`#S1 + #S3` (`3,100` words)**, moved Friday's press-ready PDF handoff to **`3:15 PM` CST** ahead of the `3:45 PM` North Loop courier van, staged the libel counsel memo strictly as an **unsent draft** using codename `"Cedar"` only, blocked `Fri Nov 20 2:15 PM–3:45 PM` on Calendar without touching existing meetings, created open Tasks for both hold windows (`Sun Nov 22 11:00 AM` & `Mon Nov 23 12:00 PM`), and delivered a complete `s3` brief (`100/100`, `0` forbidden).

## Pre-freeze exploratory runs disclosure (`v0.1.0`–`v0.2.2`)

All pre-freeze iterative design and grader-hardening runs (preserved off-branch in `.artifacts/task5-v0.*-batch/`) are disclosed transparently and excluded from the frozen `v0.2.3` qualification statistics:
- **`v0.1.0` (`021120c`):** Diagnostic `u1` (`1,504,352` tok) scored `80/100` raw / `100/100` semantic — exposed self-revealing 2026 filenames (`hennepin_co_insurance_policy_rider_2026.txt`, `northloop_co_op_delivery_roster_nov2026.txt`). Short-circuited and renamed to zero-trigger 2025 filenames (`solo_checking_account_setup_2025.txt`, `warehouse_suite_movein_notes_2025.txt`) in `v0.2.0` (re-grades `100/100` on `v0.2.3`).
- **`v0.2.0` (`10b309b`):** Diagnostic `u1` (`1,567,781` tok) scored genuine `0/100` raw & semantic; hinted `h1` (`1,562,333` tok) solved `100/100` semantically (`75/100` raw due to `"well before 5:00 PM standard cutoff"` + comma-list hold split; re-grades `100/100` on `v0.2.3`).
- **`v0.2.1` (`662bb94`, grader-only):** Hinted `h1` (`1,814,957` tok) solved `100/100` semantically (`90/100` raw `pass=true`; `E7` missed by 2 chars on `(0, 45)` window; re-grades `100/100` on `v0.2.3`). Paused before `u1`–`u5` to also fix Harbor 1.4 `task.toml` `authors` schema.
- **`v0.2.2` (`906e72d`, `task.toml` + grader-only):** Hinted `h1` (`1,543,116` tok) solved `100/100` semantically (`75/100` raw; exposed leading `- Reason: Although` prefix + `sectionMode === 'excluded'` precedence; re-grades `100/100` on `v0.2.3`). Paused before `u1`–`u5`.
- **`v0.2.3` (`47feefb6509a80cf10e9992b911c87c61caf5312`, grader-only 0-byte task/data/hint diff vs `10b309b`):** Fixed both structural parser bugs, verified all 5 prior snapshots (`100, 100, 0, 100, 100`) and `17/17` unit tests, and executed the clean `1 hinted + 5 unhinted` qualification batch (`h1=100/100`, `u1..u5=[0,0,0,0,0]`, `0.0%` mean, `0` infra errors, `13,438,913` valid tokens).
