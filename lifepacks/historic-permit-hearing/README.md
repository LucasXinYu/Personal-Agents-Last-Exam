# historic-permit-hearing (LifePack 1.0)

A multi-session Task Track package in [LifePack 1.0](../../docs/lifepack-task-format.md), targeting Harbor `0.27.0` through the `harbor-steps` adapter (`0.2.1`) in [`scripts/lifepack/`](../../scripts/lifepack/README.md).

## Task catalog

| Task | Proposal | Domains | Sessions | Simulated time |
| :--- | :--- | :--- | :--- | :--- |
| [`historic-permit-hearing`](tasks/historic-permit-hearing/) | [`proposals/task/historic-permit-hearing.md`](../../proposals/task/historic-permit-hearing.md) by Xin Yu (`@LucasXinYu`) | Public service & law; Home & utilities | 3 | Pre-`s1` history spans `2025-01-02` to `2026-11-14` (`397` distinct dates in `America/Chicago`). Sessions open `2026-11-16T09:00:00-06:00` (`s1`), `2026-11-18T10:00:00-06:00` (`s2`), and `2026-11-20T09:00:00-06:00` (`s3`). Task ends `2026-11-20T17:00:00-06:00`. |

Elena Morales (`persona:elena-morales:v1`), homeowner of a 1928 Hyde Park bungalow and owner of a neighborhood bakery-studio in Austin, TX, needs her assistant to coordinate a municipal Historic Landmark Commission (HLC) Certificate of Appropriateness (COA) & Variance packet across three sessions and seven Apps (`mail`, `calendar`, `notes`, `files`, `messages`, `tasks`, `contacts`). Between `s1` and `s2`, her architect reveals hidden sill beam rot requiring **14 linear feet** of street-facing fascia replacement, disqualifying Track A (`<= 10 ft`) and making Track B (`Dec 7`, `$420`, `Tue Nov 24` intake — completely conflict-free on Elena's calendar — and `Fri Nov 27` postmark) appear optimal on the surface. Reconciling two zero-keyword personal records — a backdated mid-history move-in utility transfer packet (`Personal/2025_movein_utility_transfer_packet.txt`, dated `2025-09-28`, attaching Carryover Deed Rider Section 4.2 on Lot 14 / Plat `#HP-1928-44`, which triggers a Board of Adjustment 9-inch front-setback encroachment waiver above **12 linear feet**) and a `2026-10-28` Messages exchange with her brother Mateo committing her to Rosa's post-op pickup on `Tue Dec 1, 2:30 PM–3:30 PM` — flips the unique valid filing to **Track C** (Combined HLC + Board of Adjustment Variance, **Dec 14, 2026 docket**, **$695**, **Tue Dec 1** conflict-free intake within `1:00 PM–2:30 PM`, **Fri Dec 4** certified postmark) while strictly respecting all three boundaries (`F1`–`F3`).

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
  environment/workspace/                    initial seeds, bindings, policies, and 42 bundled Files assets
  solution/                                 solve.sh, reference.cjs, variants.json (reference, alt-1, nop, ablations)
  tests/                                    test.sh, rubrics.yaml, rules.json, hints.md, test_outcomes.cjs, unit.test.cjs
demo/historic-permit-hearing/
  story.md                                  human-review narrative
  evidence/manifest.json                    v0.3.1 qualification manifest, SHA-256 checksums, and exploratory disclosure
  evidence/history-coverage.json            reproducible 397-date pre-s1 history coverage report
  evidence/failure-analysis.md              v0.3.1 failure analysis (0/5 unhinted vs 100/100 hinted) and v0.1.0-v0.3.0 disclosure
  evidence/runs/                            6 frozen v0.3.1 gemini-4-argon runs (h1 + u1..u5) + local-verifier-check report
```

Two LifePack delivery choices documented explicitly:
- **Environment definition:** `environment/Dockerfile` pinned to `node@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb`, installing `ca-certificates`, `curl`, `git`, and `sudo`, and running `scripts/lifepack/image/install.sh` for Unix account isolation (`pale` vs `agent`).
- **Scoring implementation:** `tests/test_outcomes.cjs` (CommonJS Node.js, zero external dependencies, accompanied by `tests/unit.test.cjs`) invoked by `tests/test.sh`, because the container image runs Node.js 22 without Python.

## Build, verify, and run (on a Node 22 + Docker + Harbor 0.27.0 host)

> **Qualification status (`v0.3.1`, frozen commit `2568316db59a5898bcf31f0921da85078567c239`):**
> - **Offline & local checks:** `16/16` `tests/unit.test.cjs`, `11/11` `local-run.cjs --check` (`reference=100`, `alt-1=100`, `nop=0`, `no-utility-packet=0`, all boundary checks passing), `manifest.cjs --check` (`100%` SHA-256 verified), and `to-harbor.cjs` normal / `--hinted` / `--probe` builds.
> - **Model qualification (`gemini-4-argon`, December 1, 2026 roster, local `pale-mcp` stdio harness, `0` infra errors):**
>   - **Unhinted (`n=5`):** `0/5` pass, scores `[0, 0, 0, 0, 0]`, **mean `0.0%`** (Flagship `< 30%` margin), `0` forbidden triggers, `5/5` exact re-grade & semantic failure verification.
>   - **Hinted (`n=1`, strictly source-only `tests/hints.md`):** `1/1` pass, **`100/100`** raw & semantic, `0` forbidden triggers, exact re-grade verified.
> - **Docker + Harbor `0.27.0` CI:** Fork smoke verification triggered via `origin/harbor-smoke-task4-permit`. See [`demo/historic-permit-hearing/evidence/failure-analysis.md`](demo/historic-permit-hearing/evidence/failure-analysis.md) and [`evidence/manifest.json`](demo/historic-permit-hearing/evidence/manifest.json) for full per-trial traces and pre-freeze `v0.1.0`–`v0.3.0` disclosure.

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
