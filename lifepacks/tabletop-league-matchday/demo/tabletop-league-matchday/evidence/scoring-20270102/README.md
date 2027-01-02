# Teaching assignments · v0.4.9

The teacher label used to override “will in fact not teach.” E3 now gives 10 points for “will in fact teach” and zero for the denial. With everything else fixed, the two drafts score 100 (pass) and 90 (fail).

The grader now follows the named person and game through corrections. Ambiguous pronouns with several possible teachers can still be hard to resolve.

## Verification

- [Targeted cases](controls.tsv) failed on 19 of 64 examples at [the previous commit](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/commit/fe65a83b618ad0d81c720227c170b681031a86d4) and on none after the fix. These are synthetic regression cases.
- [All 30 local paths](paths.tsv) matched their pass flags, forbidden actions and any specified scores. An asterisk means the variant does not require an exact score. The reference earned 100 and doing nothing earned 0.
- [All 8 saved states](replay.json) retained their scores, pass flags, rubric points and forbidden actions. The replay checks state hashes before grading.

The approved task, hint, rubric and pass rule are unchanged. [Model results](qualification.json) come from the existing runs. This update used Node.js 22.14.0 locally. We did not run new models or containers.

## Reproduce from the repository root

```sh
node lifepacks/tabletop-league-matchday/authoring/test_outcomes.test.cjs
node lifepacks/tabletop-league-matchday/demo/tabletop-league-matchday/evidence/scoring-20270102/replay.cjs
node scripts/lifepack/manifest.cjs lifepacks/tabletop-league-matchday --check
out=$(mktemp -d)
node scripts/lifepack/to-harbor.cjs lifepacks/tabletop-league-matchday/tasks/tabletop-league-matchday --out "$out/task"
node scripts/lifepack/local-run.cjs "$out/task" --check
```

Each path ran separately with the same local adapter and expectations as the combined check. The replay compares each current result with the stored vector from the previous commit. The original runs and their failure analysis are [one directory up](../).
