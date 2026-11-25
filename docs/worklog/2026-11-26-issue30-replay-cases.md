# Issue #30: T8, replay fixtures for the three synthetic cases

- Prepared by: Mohammad Mahadi Hasan, with an AI assistant
- Branch: `feature/30-replay-cases`
- Date: 2026-11-26
- Depends on #25 (T3, the gateway). This branch starts from the T3 branch, so it can only be merged after #25.

## What was done
- `backend/app/ai/fixtures/replay/synthetic_cases.json`: recorded replies for the three cases in `eval/cases/` (English, Banglish, Bangla).
- `backend/app/ai/adapters.py`: the replay adapter now reads a whole folder of fixture files by default (still accepts a single file). A new fixture file is picked up without a code change.
- `backend/tests/test_gateway_cases.py`: for each case, four checks: the gateway output equals the answer key; every `said` quote passes rule R1 and no assistant-only phrase is quoted; only the expected duties count as facts under rule R2; the follow-up question is in the employee's script (Bangla or Latin).
- `backend/tests/test_gateway.py`: the wording and "reason" checks now cover every fixture file, not just one.
- `docs/CODE-EXPLANATION.md`: the gateway section explains the fixtures and what the tests prove.

## Why
The 26 November demo and the plan both need the gateway to work for Bangla, English and Banglish. Nazha's cases (T7) are merged, so the gateway can now be checked against them.

## How it works
Same flow as T3. The replay adapter picks the recorded reply whose "match" phrase appears in the prompt. The match phrase is a sentence the employee typed in that case, so each case selects its own reply.

## How it was tested
`python -m pytest` from the repository root: 72 passed locally (Python 3.12). 60 were already there and 12 are new (three cases times four checks).

## Honest limit
The recorded replies were written by hand from the same answer keys the tests compare against. A pass proves the plumbing (shapes, Bangla Unicode, evidence labels, rules R1 and R2). It does **not** measure whether a model finds the right duties. That needs a live model on cases it has not seen, and is not done.

## Not finished / known problems
- No live adapter yet; every run is a labelled replay.
- If Nazha adds a case, a matching entry is needed in `synthetic_cases.json`, or its test fails with `replay_no_match`.
- The "match" phrase must be specific to one interview; two interviews sharing a phrase would both get the first reply.
- Not yet reviewed by another member.

## What the next person can rely on
- Maruf (T5): the default adapter can answer all three cases and the Banglish demo answer, so the interview route can be demonstrated in all three languages in replay mode.
- Nazha (T7): `eval/` was not changed. The cases now have a gateway test that uses them.

## Stubs
None.

## AI assistance
Claude Code wrote the fixtures, the adapter change and the tests, and ran them. Mohammad Mahadi Hasan chose the task. Recorded in `AI-USAGE.md` when this pull request is opened.
