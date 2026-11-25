# FILE:        backend/tests/test_gateway_cases.py
# PURPOSE:     Runs each synthetic case from eval/cases/ through the AI gateway in replay mode and checks
#              the result against the case's answer key and rules R1 and R2.
# OWNER:       Mahadi (board row T8)
# DEPENDS ON:  app/ai/ (gateway, fixture synthetic_cases.json); eval/loader.py (Nazha, T7);
#              app/rules/evidence.py (Nazha, T4).
# USED BY:     CI and local pytest runs
# STATUS:      REAL
# DATA:        Synthetic only. No reason for leave, no medical or family details, ever.
# AI NOTE:     HONEST LIMIT: the replay replies were written by hand from these same answer keys, so a pass
#              here proves the plumbing works (schema, Unicode handling, evidence labels, the rules), NOT
#              that a model would find these duties. Model quality needs a live model on cases it has not
#              seen. Never describe these tests as an accuracy result.
# AI NOTE:     If Nazha adds or changes a case in eval/cases/, a matching entry is needed in
#              app/ai/fixtures/replay/synthetic_cases.json, or the test for that case fails with
#              "replay_no_match". That is deliberate: the replay must never invent an answer.

import pytest

from app.ai.gateway import MODE_ENV_VAR, extract_duties
from app.ai.schemas import JdLine, Turn
from app.rules.evidence import check_quote, counts_as_fact
from eval.loader import load_all_cases

CASES = load_all_cases()


def run_gateway(item, monkeypatch):
    """Run one case through extract_duties with the default adapter (replay mode)."""
    monkeypatch.delenv(MODE_ENV_VAR, raising=False)
    turns = [Turn(**turn) for turn in item["turns"]]
    jd_lines = [JdLine(**line) for line in item["job_description_lines"]]
    return extract_duties(turns, jd_lines)


def employee_turns(item):
    return [turn["text"] for turn in item["turns"] if turn["role"] == "employee"]


@pytest.mark.parametrize("item", CASES, ids=lambda item: item["case"]["id"])
def test_gateway_output_matches_the_answer_key(item, monkeypatch):
    result = run_gateway(item, monkeypatch)
    assert result.mode == "replay"

    got = sorted((d.title, d.evidence_type, d.quote, d.source_line_id) for d in result.duties)
    want = sorted(
        (d["title"], d["evidence_type"], d["quote"], d["source_line_id"])
        for d in item["answer_key"]["duties"]
    )
    assert got == want


@pytest.mark.parametrize("item", CASES, ids=lambda item: item["case"]["id"])
def test_every_said_quote_passes_rule_r1_and_no_assistant_text_is_quoted(item, monkeypatch):
    result = run_gateway(item, monkeypatch)
    forbidden = item["answer_key"]["forbidden_quote_substrings"]

    said = [d for d in result.duties if d.evidence_type == "said"]
    assert said, "each case has at least one 'said' duty"
    for duty in said:
        assert check_quote(duty.quote, employee_turns(item))
        for phrase in forbidden:
            assert phrase not in duty.quote


@pytest.mark.parametrize("item", CASES, ids=lambda item: item["case"]["id"])
def test_only_the_expected_duties_count_as_facts_under_rule_r2(item, monkeypatch):
    result = run_gateway(item, monkeypatch)

    # The route (Maruf, T5) will mark every draft duty "pending". R2 then lets said and documented
    # duties count and keeps a suggested duty out until a person confirms it.
    counted = sorted(
        d.title
        for d in result.duties
        if counts_as_fact({"evidence_type": d.evidence_type, "confirmation": "pending"})
    )
    key = item["answer_key"]
    expected = sorted(d["title"] for d in key["duties"] if d["id"] in key["expected_fact_ids"])
    assert counted == expected


@pytest.mark.parametrize("item", CASES, ids=lambda item: item["case"]["id"])
def test_follow_up_question_is_in_the_language_the_employee_used(item, monkeypatch):
    result = run_gateway(item, monkeypatch)
    employee_text = " ".join(employee_turns(item))
    uses_bangla_script = any("ঀ" <= ch <= "৿" for ch in employee_text)
    question_uses_bangla_script = any("ঀ" <= ch <= "৿" for ch in result.next_question)
    assert question_uses_bangla_script == uses_bangla_script
