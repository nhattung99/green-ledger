# gltest test suite for GreenLedger Intelligent Contract
# Run with: gltest tests/test_greenledger.py --network studionet (or localnet)

import json
import pytest

def test_happy_path_verification_and_mint(gltest):
    """
    Test 1: Happy path verification with 2 valid web sources + high confidence LLM approval.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    mock_cert_text = "Verra Certificate ID 9821: Solar Energy Project Alpha, 500 tonnes CO2 offset verified."
    mock_report_text = "Government Environmental Audit Report: Project Alpha successfully retired 500 tonnes CO2."
    
    mock_llm_response = json.dumps({
        "verdict": "APPROVE",
        "reason": "Both independent sources verify the 500 tonnes CO2 claim for Solar Energy Project Alpha.",
        "confidence": 95,
    })

    gltest.sim_installMocks({
        "web.render": {
            "https://cert.verra.org/9821": mock_cert_text,
            "https://gov.audit.report/alpha": mock_report_text
        },
        "exec_prompt": mock_llm_response
    })

    batch_id = "BATCH-2026-001"
    verdict = contract.write.submit_batch(
        batch_id,
        "Solar Energy Project Alpha",
        500,
        "https://cert.verra.org/9821",
        "https://gov.audit.report/alpha"
    )

    assert verdict == "APPROVE"
    assert contract.view.is_approved(batch_id) is True

    # Mint carbon credit token by authorized issuer (gltest.accounts[0])
    mint_res = contract.write.mint(gltest.accounts[0], batch_id, 500)
    assert mint_res is True
    assert contract.view.balance_of(gltest.accounts[0]) == 500
    assert contract.view.is_batch_minted(batch_id) is True


def test_unauthorized_issuer_mint_prevention(gltest):
    """
    Test 2: Requirement - Non-authorized account trying to mint tokens raises UserError.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    gltest.sim_installMocks({
        "web.render": {
            "https://cert.verra.org/9821": "Valid cert text...",
            "https://gov.audit.report/alpha": "Valid report text..."
        },
        "exec_prompt": json.dumps({"verdict": "APPROVE", "reason": "Verified", "confidence": 95})
    })

    batch_id = "BATCH-UNAUTH"
    # Account 0 submits the batch claim (becomes authorized issuer)
    contract.as_account(gltest.accounts[0]).write.submit_batch(
        batch_id, "Project Auth", 200, "https://cert.verra.org/9821", "https://gov.audit.report/alpha"
    )

    # Account 1 attempts to mint (unauthorized issuer)
    with pytest.raises(Exception):
        contract.as_account(gltest.accounts[1]).write.mint(gltest.accounts[1], batch_id, 200)


def test_oversized_mint_amount_prevention(gltest):
    """
    Test 3: Requirement - Minting amount exceeding approved batch CO2 mass raises UserError.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    gltest.sim_installMocks({
        "web.render": {
            "https://cert.verra.org/9821": "Valid cert text...",
            "https://gov.audit.report/alpha": "Valid report text..."
        },
        "exec_prompt": json.dumps({"verdict": "APPROVE", "reason": "Verified", "confidence": 95})
    })

    batch_id = "BATCH-OVERSIZED"
    contract.write.submit_batch(
        batch_id, "Project Size", 300, "https://cert.verra.org/9821", "https://gov.audit.report/alpha"
    )

    # Attempt to mint 500 when approved amount is 300
    with pytest.raises(Exception):
        contract.write.mint(gltest.accounts[0], batch_id, 500)


def test_duplicate_evidence_sources_prevention(gltest):
    """
    Test 4: Requirement - Submitting identical URLs for both evidence sources raises UserError.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    with pytest.raises(Exception):
        contract.write.submit_batch(
            "BATCH-DUP", "Project Dup", 100, "https://cert.verra.org/9821", "https://cert.verra.org/9821"
        )


def test_untrusted_evidence_url_scheme_prevention(gltest):
    """
    Test 5: Requirement - Submitting non-HTTP/HTTPS evidence URLs raises UserError.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    with pytest.raises(Exception):
        contract.write.submit_batch(
            "BATCH-BADURL", "Project Bad URL", 100, "ftp://untrusted.com/cert", "https://gov.report/ok"
        )


def test_edge_case_single_source_escalation(gltest):
    """
    Test 6: Edge Case - Less than 2 valid web sources automatically escalates to NEEDS_MORE_EVIDENCE.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    gltest.sim_installMocks({
        "web.render": {
            "https://valid-source.com": "Some text content here...",
            "https://dead-url.com": ""
        }
    })

    batch_id = "BATCH-2026-FAIL1"
    verdict = contract.write.submit_batch(
        batch_id,
        "Project Beta",
        100,
        "https://valid-source.com",
        "https://dead-url.com"
    )

    assert verdict == "NEEDS_MORE_EVIDENCE"
    assert contract.view.is_approved(batch_id) is False


def test_edge_case_low_confidence_escalation(gltest):
    """
    Test 7: Edge Case - LLM confidence score < 70% automatically escalates to NEEDS_MORE_EVIDENCE.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    mock_llm_low_conf = json.dumps({
        "verdict": "APPROVE",
        "reason": "Sources match but data is ambiguous.",
        "confidence": 55,
    })

    gltest.sim_installMocks({
        "web.render": {
            "https://s1.org": "Source 1 text content...",
            "https://s2.org": "Source 2 text content..."
        },
        "exec_prompt": mock_llm_low_conf
    })

    batch_id = "BATCH-2026-LOWCONF"
    verdict = contract.write.submit_batch(
        batch_id,
        "Project Gamma",
        200,
        "https://s1.org",
        "https://s2.org"
    )

    assert verdict == "NEEDS_MORE_EVIDENCE"


def test_edge_case_double_mint_prevention(gltest):
    """
    Test 8: Edge Case - Double minting an already minted batch raises UserError.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    gltest.sim_installMocks({
        "web.render": {
            "https://s1.org": "Valid source content 1...",
            "https://s2.org": "Valid source content 2..."
        },
        "exec_prompt": json.dumps({"verdict": "APPROVE", "reason": "Verified", "confidence": 90})
    })

    batch_id = "BATCH-DOUBLE"
    contract.write.submit_batch(batch_id, "Project Delta", 300, "https://s1.org", "https://s2.org")

    # First mint succeeds
    contract.write.mint(gltest.accounts[0], batch_id, 300)

    # Second mint raises UserError
    with pytest.raises(Exception):
        contract.write.mint(gltest.accounts[0], batch_id, 300)


def test_edge_case_zero_co2_mass(gltest):
    """
    Test 9: Edge Case - Submitting 0 CO2 mass raises UserError.
    """
    contract = gltest.deploy_contract("contracts/GreenLedger.py")

    with pytest.raises(Exception):
        contract.write.submit_batch("BATCH-ZERO", "Project Epsilon", 0, "https://s1.org", "https://s2.org")
