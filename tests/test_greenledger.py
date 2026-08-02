# gltest test suite for GreenLedger Intelligent Contracts
# Run with: gltest tests/test_greenledger.py --network studionet (or localnet)

import json
import pytest

def test_happy_path_verification_and_mint(gltest):
    """
    Test 1: Happy path verification with 2 valid web sources + high confidence LLM approval.
    """
    # 1. Deploy VerificationRegistry
    registry = gltest.deploy_contract("contracts/VerificationRegistry.py")
    token = gltest.deploy_contract("contracts/CreditToken.py")
    
    token.write.set_registry_address(registry.address)

    # Mock web render and LLM prompt responses before non-det calls
    mock_cert_text = "Verra Certificate ID 9821: Solar Energy Project Alpha, 500 tonnes CO2 offset verified."
    mock_report_text = "Government Environmental Audit Report: Project Alpha successfully retired 500 tonnes CO2."
    
    mock_llm_response = json.dumps({
        "verdict": "APPROVE",
        "reason": "Both independent sources verify the 500 tonnes CO2 claim for Solar Energy Project Alpha.",
        "confidence": 95,
        "sources_checked": ["https://cert.verra.org/9821", "https://gov.audit.report/alpha"]
    })

    # Rule 8: Install mocks before running nondet transaction
    gltest.sim_installMocks({
        "web.render": {
            "https://cert.verra.org/9821": mock_cert_text,
            "https://gov.audit.report/alpha": mock_report_text
        },
        "exec_prompt": mock_llm_response
    })

    batch_id = "BATCH-2026-001"
    verdict = registry.write.submit_batch(
        batch_id,
        "Solar Energy Project Alpha",
        500,
        "https://cert.verra.org/9821",
        "https://gov.audit.report/alpha"
    )

    assert verdict == "APPROVE"
    assert registry.view.is_approved(batch_id) is True

    # Mint carbon credit token
    mint_res = token.write.mint(gltest.accounts[0], batch_id, 500)
    assert mint_res is True
    assert token.view.balance_of(gltest.accounts[0]) == 500
    assert token.view.is_batch_minted(batch_id) is True


def test_edge_case_single_source_escalation(gltest):
    """
    Test 2: Edge Case - Less than 2 valid web sources automatically escalates to NEEDS_MORE_EVIDENCE.
    """
    registry = gltest.deploy_contract("contracts/VerificationRegistry.py")

    # Mock 1 working source and 1 failing/empty source
    gltest.sim_installMocks({
        "web.render": {
            "https://valid-source.com": "Some text content here...",
            "https://dead-url.com": "" # Empty content simulates fail/timeout
        }
    })

    batch_id = "BATCH-2026-FAIL1"
    verdict = registry.write.submit_batch(
        batch_id,
        "Project Beta",
        100,
        "https://valid-source.com",
        "https://dead-url.com"
    )

    assert verdict == "NEEDS_MORE_EVIDENCE"
    assert registry.view.is_approved(batch_id) is False


def test_edge_case_low_confidence_escalation(gltest):
    """
    Test 3: Edge Case - LLM confidence score < 70% automatically escalates to NEEDS_MORE_EVIDENCE.
    """
    registry = gltest.deploy_contract("contracts/VerificationRegistry.py")

    mock_llm_low_conf = json.dumps({
        "verdict": "APPROVE",
        "reason": "Sources match but data is ambiguous.",
        "confidence": 55, # Below 70% threshold
        "sources_checked": ["https://s1.org", "https://s2.org"]
    })

    gltest.sim_installMocks({
        "web.render": {
            "https://s1.org": "Source 1 text content...",
            "https://s2.org": "Source 2 text content..."
        },
        "exec_prompt": mock_llm_low_conf
    })

    batch_id = "BATCH-2026-LOWCONF"
    verdict = registry.write.submit_batch(
        batch_id,
        "Project Gamma",
        200,
        "https://s1.org",
        "https://s2.org"
    )

    assert verdict == "NEEDS_MORE_EVIDENCE"


def test_edge_case_double_mint_prevention(gltest):
    """
    Test 4: Edge Case - Double minting an already minted batch raises UserError.
    """
    registry = gltest.deploy_contract("contracts/VerificationRegistry.py")
    token = gltest.deploy_contract("contracts/CreditToken.py")
    token.write.set_registry_address(registry.address)

    gltest.sim_installMocks({
        "web.render": {
            "https://s1.org": "Valid source content 1...",
            "https://s2.org": "Valid source content 2..."
        },
        "exec_prompt": json.dumps({"verdict": "APPROVE", "reason": "Verified", "confidence": 90})
    })

    batch_id = "BATCH-DOUBLE"
    registry.write.submit_batch(batch_id, "Project Delta", 300, "https://s1.org", "https://s2.org")

    # First mint succeeds
    token.write.mint(gltest.accounts[0], batch_id, 300)

    # Second mint raises UserError
    with pytest.raises(Exception):
        token.write.mint(gltest.accounts[0], batch_id, 300)


def test_edge_case_zero_co2_mass(gltest):
    """
    Test 5: Edge Case - Submitting 0 CO2 mass raises UserError.
    """
    registry = gltest.deploy_contract("contracts/VerificationRegistry.py")

    with pytest.raises(Exception):
        registry.write.submit_batch("BATCH-ZERO", "Project Epsilon", 0, "https://s1.org", "https://s2.org")
