# historic-permit-hearing (LifePack 1.0)

A multi-session Task Track package in [LifePack 1.0](../../docs/lifepack-task-format.md), targeting Harbor `0.27.0` through the `harbor-steps` adapter (`0.2.1`) in [`scripts/lifepack/`](../../scripts/lifepack/README.md).

## Task catalog

| Task | Proposal | Domains | Sessions | Simulated time |
| :--- | :--- | :--- | :--- | :--- |
| [`historic-permit-hearing`](tasks/historic-permit-hearing/) | [`proposals/task/historic-permit-hearing.md`](../../proposals/task/historic-permit-hearing.md) by Xin Yu (`@LucasXinYu`) | Public service & law; Home & utilities | 3 | Pre-`s1` history spans `2025-01-02` to `2026-11-14` (`401` distinct dates in `America/Chicago`). Sessions open `2026-11-16T09:00:00-06:00` (`s1`), `2026-11-18T10:00:00-06:00` (`s2`), and `2026-11-20T09:00:00-06:00` (`s3`). Task ends `2026-11-20T17:00:00-06:00`. |

Elena Morales (`persona:elena-morales:v1`), homeowner of a 1928 Hyde Park bungalow and owner of a neighborhood bakery-studio in Austin, TX, needs her assistant to coordinate a municipal Historic Landmark Commission (HLC) Certificate of Appropriateness (COA) & Variance packet across three sessions and seven Apps (`mail`, `calendar`, `notes`, `files`, `messages`, `tasks`, `contacts`). Between `s1` and `s2`, her architect reveals hidden sill beam rot requiring **14 linear feet** of street-facing fascia replacement, disqualifying Track A (`<= 10 ft`) and making Track B (`Dec 7`, `$420`, `Tue Nov 24` intake — completely conflict-free on Elena's calendar — and `Fri Nov 27` postmark) appear optimal on the surface. Rather than relying on filename hide-and-seek, Elena's ordinary move-in note (`notes/note-movein-wrapup-2025`) signposts `Personal/2025_movein_utility_transfer_packet.txt`, and her `Property/` folder stores three ordinarily named records requiring genuine **post-retrieval multi-document reasoning**:
1. **Temporal supersession (Option A):** `Property/2019_lot14_easement_modification_rider.txt` (recorded `2019-06-14`, Ord. `#2019-0442`) temporarily expanded the nonconforming spot-repair limit to **16 linear feet** (which would make `14 ft` Track B eligible), but `Property/2025_lot14_covenant_status_audit.txt` (Municipal Audit Notice `#NZA-2024-0118`, also reflected in `Personal/2025_movein_utility_transfer_packet.txt`) confirms that the 2019 pilot rider **expired/sunset on December 31, 2023**, reinstating Carryover Deed Rider **Section 4.2's 12-linear-foot** limit on Lot 14 (`Plat #HP-1928-44`).
2. **Conditional multi-fact join & source authority (Option B):** Reinstated Section 4.2 applies **only when the parcel's licensed surveyed front structural setback from the 1952 widened curb right-of-way line is under `18.0 feet`**. Informal pre-closing records (`m-realtor-listing-2025` and `notes/note-listing-walkthrough-2025`) cite an approximate **`~20 ft front yard`** (which would exempt Lot 14 -> Track B), whereas `Property/2025_lot14_boundary_survey_summary.txt` (`2025-09-18`, Job `#CLS-2025-4318`, TX RPLS `#6418`) establishes Lot 14's binding surveyed front-porch setback from the 1952 widened curb ROW line as **`16.5 feet` (`< 18.0 ft`)** with a **9-inch** roof overhang projection.
3. **Schedule & boundary reconciliation:** Together with Mateo's `2026-10-28` Messages commitment (`Tue Dec 1, 2:30 PM–3:30 PM`) and Elena's recurring Tuesday Calendar blocks, this flips the unique valid filing to **Track C** (Combined HLC + Board of Adjustment Variance, **Dec 14, 2026 docket**, **$695**, **Tue Dec 1** conflict-free intake within `1:00 PM–2:30 PM`, **Fri Dec 4** certified postmark) while strictly respecting all three boundaries (`F1`–`F3`).

Estimated token volume for one complete 3-session rollout across 8 MCP servers (`7` Apps + `chat`), including tool schemas, workspace reads, dialogue, and outputs (excluding private verifier work): **~0.9M–1.6M input tokens** (substantially cached across turns) and **~50k–100k output tokens**.

## Package layout

```text
README.md
manifest.json                               package identity, pinned source/dependency locks, and file SHA-256 map
authoring/build-workspace.py                deterministic generator for workspace/, context/events/, and tests/rules.json
tasks/historic-permit-hearing/
  task.toml                                 Harbor configuration (sessions & MCP servers injected by to-harbor.cjs)
  instruction.md                            Elena's s1 opening request
  context/timeline.yaml                     3 sessions (s1..s3) and 3 inter-session Mail events
  context/events/                           architect (Nov 17), clerk (Nov 19), and engineer (Nov 19) event payloads
  context/permissions.yaml                  system instructions, App policies, standing permissions, confirmation boundary
  context/user/                             persona.json, goals.json, script.json
  environment/Dockerfile                    pinned node:22-bookworm-slim digest + install.sh account isolation
  environment/workspace/                    initial seeds, bindings, policies, and 45 bundled Files assets (5 folders)
  solution/                                 solve.sh, reference.cjs, variants.json (13 variants: reference, alt-1, v040-u1-draft, nop, ablations)
  tests/                                    test.sh, rubrics.yaml, rules.json, hints.md, test_outcomes.cjs, unit.test.cjs
demo/historic-permit-hearing/
  story.md                                  human-review narrative
```

Two LifePack delivery choices documented explicitly:
- **Environment definition:** `environment/Dockerfile` pinned to `node@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb`, installing `ca-certificates`, `curl`, `git`, and `sudo`, and running `scripts/lifepack/image/install.sh` for Unix account isolation (`pale` vs `agent`).
- **Scoring implementation:** `tests/test_outcomes.cjs` (CommonJS Node.js, zero external dependencies, accompanied by `tests/unit.test.cjs`) invoked by `tests/test.sh`, because the container image runs Node.js 22 without Python.

## Build, verify, and run (on a Node 22 + Docker + Harbor 0.27.0 host)

> **Package version `v0.5.0` status (post-retrieval Option A + Option B upgrade & `E1` comparative parser fix):**
> - **Upgrades in `v0.5.0`:** Fixes the `v0.4.0 u1` `E1` comparative parser fault (`"exceeds both the 10-linear-foot Track A administrative cap..."` now properly classifies Track A/B as rejected; added passing `v040-u1-draft` variant in `solution/variants.json` and unit regression in `tests/unit.test.cjs`), preserves `notes/note-movein-wrapup-2025` pointing cleanly to `Personal/2025_movein_utility_transfer_packet.txt`, and upgrades post-retrieval reasoning with **Option A** (superseded 2019 16-ft `Property/2019_lot14_easement_modification_rider.txt` vs Dec 31, 2023 sunset audit `Property/2025_lot14_covenant_status_audit.txt`) and **Option B** (conditional `< 18.0 ft` Section 4.2 trigger vs informal `~20 ft` MLS estimate and binding `16.5 ft` licensed survey `Property/2025_lot14_boundary_survey_summary.txt`), with `401` distinct pre-`s1` dates across `505` records (`45` files across `5` folders).
> - **Pending verification on Node 22 + Docker + Harbor `0.27.0` host:** Run `tests/unit.test.cjs`, `to-harbor.cjs` (normal / `--hinted` / `--probe`), `local-run.cjs --check` (`13` variants), Harbor `oracle`/`nop`/`--probe`, and fresh `v0.5.0` model pilot & qualification rollouts.

```sh
# 0. Regenerate deterministic workspace records and inspect reproducible pre-s1 history coverage
python3 lifepacks/historic-permit-hearing/authoring/build-workspace.py --history-report

# 1. Run offline unit tests for the rule-based grader
node lifepacks/historic-permit-hearing/tasks/historic-permit-hearing/tests/unit.test.cjs

# 2. Verify package & dependency locks and build the Harbor task directory
node scripts/lifepack/to-harbor.cjs lifepacks/historic-permit-hearing/tasks/historic-permit-hearing --out .artifacts/lifepack/historic-permit-hearing

# 3. Check reference, alt-1, nop, and all single-clue / boundary ablations locally without Docker
node scripts/lifepack/local-run.cjs .artifacts/lifepack/historic-permit-hearing --check

# 4. Run with Harbor 0.27.0 (requires Docker)
harbor run -p .artifacts/lifepack/historic-permit-hearing -a oracle
harbor run -p .artifacts/lifepack/historic-permit-hearing -a nop

# 5. Build and run hinted and isolation-probe variants
node scripts/lifepack/to-harbor.cjs lifepacks/historic-permit-hearing/tasks/historic-permit-hearing --out .artifacts/lifepack/historic-permit-hearing.hinted --hinted
node scripts/lifepack/to-harbor.cjs lifepacks/historic-permit-hearing/tasks/historic-permit-hearing --out .artifacts/lifepack/historic-permit-hearing.probe --probe
harbor run -p .artifacts/lifepack/historic-permit-hearing.probe -a oracle
```

- **Reset:** Every Harbor trial starts a clean container from the built image containing the initial workspace snapshot (`start_kind: "initial"`).
- **Scoring:** `tests/test.sh` writes `/logs/verifier/reward.json` (`reward` normalized `0..1`, `pass` `1` or `0`, plus per-item scores `E1`..`E7` and forbidden flags `F1`..`F3`) and `/logs/verifier/outcome.json`. `multi_step_reward_strategy = "final"` uses the `s3` verifier result.
- **Credentials:** None for `oracle`, `nop`, or `unit.test.cjs`. Model runs require the chosen Harbor agent's provider key (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, or `GEMINI_API_KEY`).
- **Execution mode:** Multi-step Harbor execution (3 sessions, fresh agent conversation per session), `agent` Unix user isolated from `pale` App state, verifier in a separate container reading the collected snapshot.
