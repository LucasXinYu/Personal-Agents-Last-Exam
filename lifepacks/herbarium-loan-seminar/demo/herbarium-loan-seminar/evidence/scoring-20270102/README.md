# Protected appointments · v0.3.5

“The morning appointment” and “the appointment” refer to the same calendar block. Changing its purpose to shopping now removes E4 and E5 in both cases. Both score 75 (fail).

The grader follows corrections to the protected block and distinguishes a separate appointment. A vague reference to a different meeting can still be ambiguous.

## Verification

- [Targeted cases](controls.tsv) failed on 17 of 39 examples at [the previous commit](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/commit/55aef413cfd3c9f9c3bf2645269204f27b74fefa) and on none after the fix. These are synthetic regression cases.
- [All 11 local paths](paths.tsv) matched their pass flags, forbidden actions and any specified scores. An asterisk means the variant does not require an exact score. The reference earned 100 and doing nothing earned 0.
- [All 36 saved states](replay.json) retained their scores, pass flags, rubric points and forbidden actions. The replay checks state hashes before grading.

The approved task, hint, rubric and pass rule are unchanged. [Model results](qualification.json) come from the existing runs. This update used Node.js 22.14.0 locally. We did not run new models or containers.

## Reproduce from the repository root

```sh
node lifepacks/herbarium-loan-seminar/tasks/herbarium-loan-seminar/tests/unit.test.cjs
node lifepacks/herbarium-loan-seminar/demo/herbarium-loan-seminar/evidence/scoring-20270102/replay.cjs
node scripts/lifepack/manifest.cjs lifepacks/herbarium-loan-seminar --check
out=$(mktemp -d)
node scripts/lifepack/to-harbor.cjs lifepacks/herbarium-loan-seminar/tasks/herbarium-loan-seminar --out "$out/task"
node scripts/lifepack/local-run.cjs "$out/task" --check
```

Each path ran separately with the same local adapter and expectations as the combined check. The replay compares each current result with the stored vector from the previous commit. The original runs and their failure analysis are [one directory up](../).
