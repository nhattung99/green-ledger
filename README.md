# GreenLedger — Consensus-Verified Carbon Credit & ESG Tokenization dApp

> **Pitch**: *"Why GreenLedger DIES without GenLayer: Traditional smart contracts cannot fetch multi-source web credentials or evaluate qualitative ESG reports natively. Without GenLayer's consensus-enforced LLM and Web render capabilities, carbon credit dApps are forced to rely on centralized off-chain oracles or issuer self-attestation—the exact root cause of rampant greenwashing in ESG markets today."*

---

## 🌟 Overview & Business Logic

**GreenLedger** is an Intelligent Contract dApp built on **GenLayer (studionet)** that introduces AI-powered consensus verification for ESG carbon credit token issuance.

### The Problem
Issuer self-attestation in carbon markets allows companies to claim carbon offsets without independent on-chain verification. Traditional smart contracts cannot access live internet data or reason over unstructured PDF/audit reports.

### The GenLayer Solution
Before permitting a carbon credit batch to mint tokens, GreenLedger's Intelligent Contract:
1. Receives an issuance batch claim (project name, claimed CO₂ mass, primary certificate URL, independent audit URL).
2. Reads **at least 2 independent public web sources** in parallel via `gl.nondet.web.render`.
3. Passes extracted evidence to GenLayer AI validators via `gl.nondet.exec_prompt`.
4. Evaluates consensus across validator nodes using `gl.vm.run_nondet(leader_fn, validator_fn)`.
5. Outputs an immutable verdict (`APPROVE`, `REJECT`, or `NEEDS_MORE_EVIDENCE`), explanation (`reason`), confidence score, and list of `sources_checked`.
6. Only when the verdict is `APPROVE` and confidence >= 70% can tokens be minted.

---

## 🏗️ Architecture & Contract Design

```
+-----------------------------------------------------------------------+
|                            USER / ISSUER                              |
+-----------------------------------------------------------------------+
                                   |
           1. submit_batch(id, project, co2, cert_url, report_url)
                                   v
+-----------------------------------------------------------------------+
|                   GreenLedger.py (Unified Intelligent Contract)       |
|  - gl.nondet.web.render(cert_url)                                    |
|  - gl.nondet.web.render(report_url)                                   |
|  - gl.nondet.exec_prompt(prompt)                                      |
|  - gl.vm.run_nondet(leader_fn, validator_fn)                           |
|  - Evaluates verdict, reason, confidence (<70 -> NEEDS_MORE_EVIDENCE) |
|  - Manages GLC carbon credit balances & double-mint protection        |
+-----------------------------------------------------------------------+
```

---

## 🔒 Edge Case Matrix & Safeguards

| Scenario / Edge Case | Contract Action / Safeguard |
|---|---|
| Web render timeout / 404 / empty | Handled gracefully without crash; counts as invalid source |
| Fewer than 2 valid web sources | Automatically returns `NEEDS_MORE_EVIDENCE` |
| Malformed JSON from LLM | Safe try/except fallback returning `NEEDS_MORE_EVIDENCE` |
| Low AI confidence (< 70%) | Overrides verdict to `NEEDS_MORE_EVIDENCE` |
| CO₂ mass <= 0 or > 1,000,000 | Raises `UserError` |
| Double-minting attempt | Raises `UserError` |
| Non-deterministic consensus | Validator function strictly compares `verdict` field |

---

## 🚀 Deployment Guide on GenLayer Studionet

### Prerequisites
- MetaMask Wallet with **GEN** tokens on **studionet**.
- Access to [GenLayer Studio](https://studio.genlayer.fastnode.io).

### Deployment Steps:
1. Open GenLayer Studio and set target network to **studionet**.
2. Open `contracts/GreenLedger.py` and copy all code.
3. Click **Deploy**. Ensure deployment status is `FINALIZED` and result is `SUCCESS`.
4. Copy the deployed `GreenLedger` contract address.

### Configure Frontend:
1. Create `.env` from `.env.example`:
   ```bash
   VITE_CONTRACT_ADDRESS=0x4eD14BE80bdf1663bb1AEeC3302f88dC358d78E6
   ```
2. Build and deploy frontend:
   ```bash
   cd frontend
   npm install
   npm run build
   ```

---

## 🧪 Automated Testing with gltest

Run the comprehensive unit & edge-case test suite:

```bash
gltest tests/test_greenledger.py --network studionet
```

### Included Tests:
- `test_happy_path_verification_and_mint`: 2 valid web sources + high confidence -> `APPROVE` -> successful mint.
- `test_edge_case_single_source_escalation`: Single source returns `NEEDS_MORE_EVIDENCE`.
- `test_edge_case_low_confidence_escalation`: Confidence < 70% returns `NEEDS_MORE_EVIDENCE`.
- `test_edge_case_double_mint_prevention`: Double minting raises `UserError`.
- `test_edge_case_zero_co2_mass`: Zero CO₂ mass raises `UserError`.

---

## 📍 Deployed Contract Address & Live App

- **Network**: `studionet`
- **Deployed Contract Address**: `0x4eD14BE80bdf1663bb1AEeC3302f88dC358d78E6`
- **Explorer Link**: [GenLayer Explorer](https://genlayer-explorer.vercel.app/address/0x4eD14BE80bdf1663bb1AEeC3302f88dC358d78E6)
- **Live App Vercel URL**: `https://green-ledger-genlayer.vercel.app`

---

## 📄 License
MIT License. Developed for GenLayer Builders Track.
