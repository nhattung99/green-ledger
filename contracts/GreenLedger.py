# v0.2.16
# {
#   "Seq": [
#     { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
#   ]
# }

import json
from dataclasses import dataclass
from genlayer import *

@allow_storage
@dataclass
class CarbonBatch:
    batch_id: str
    issuer: Address
    project_name: str
    claimed_co2_mass: bigint
    cert_url: str
    report_url: str
    verdict: str
    reason: str
    confidence: u256
    sources_checked: DynArray[str]


def _parse_verdict_json(raw_text: str) -> dict:
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if len(lines) >= 2 and lines[0].startswith("```"):
            lines = lines[1:]
        if len(lines) >= 1 and lines[-1].startswith("```"):
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()
    
    try:
        data = json.loads(cleaned)
    except Exception as e:
        return {
            "verdict": "NEEDS_MORE_EVIDENCE",
            "reason": f"Invalid JSON returned by AI validator: {str(e)}",
            "confidence": 0,
        }

    verdict = str(data.get("verdict", "NEEDS_MORE_EVIDENCE")).upper()
    if verdict not in ["APPROVE", "REJECT", "NEEDS_MORE_EVIDENCE"]:
        verdict = "NEEDS_MORE_EVIDENCE"

    conf = int(data.get("confidence", 50))
    if conf < 0 or conf > 100:
        conf = 50

    reason = str(data.get("reason", "AI validator cross-check completed."))

    if conf < 70 and verdict == "APPROVE":
        verdict = "NEEDS_MORE_EVIDENCE"
        reason += f" (Confidence score {conf}% is below safety threshold 70%, escalated to NEEDS_MORE_EVIDENCE)."

    return {
        "verdict": verdict,
        "confidence": conf,
        "reason": reason,
    }


class GreenLedger(gl.Contract):
    batches: TreeMap[str, CarbonBatch]
    verified_statuses: TreeMap[str, str]
    minted_batches: TreeMap[str, bool]
    balances: TreeMap[str, bigint]
    batch_ids: DynArray[str]

    def __init__(self):
        pass

    @gl.public.write
    def submit_batch(self, batch_id: str, project_name: str, claimed_co2_mass: bigint, cert_url: str, report_url: str) -> str:
        if claimed_co2_mass <= bigint(0):
            raise UserError("Claimed CO2 mass must be greater than zero")
        if claimed_co2_mass > bigint(1000000):
            raise UserError("Claimed CO2 mass exceeds single batch limit of 1,000,000 tonnes")
        if cert_url == "" or report_url == "":
            raise UserError("Both primary certification URL and independent report URL are required")

        # Safeguard: Reject duplicate or untrusted evidence source URLs
        clean_cert = cert_url.strip()
        clean_report = report_url.strip()
        if clean_cert == clean_report:
            raise UserError("Evidence sources must be distinct independent URLs")
        if not clean_cert.startswith("http://") and not clean_cert.startswith("https://"):
            raise UserError("Primary certification URL must use http:// or https:// scheme")
        if not clean_report.startswith("http://") and not clean_report.startswith("https://"):
            raise UserError("Independent report URL must use http:// or https:// scheme")

        batch_key = str(batch_id)
        if batch_key in self.verified_statuses:
            if self.verified_statuses[batch_key] == "APPROVE":
                raise UserError(f"Batch {batch_id} is already approved and finalized")

        issuer_address = gl.message.sender

        def leader_fn() -> dict:
            web1_content = ""
            try:
                res1 = gl.nondet.web.render(cert_url)
                web1_content = str(res1)
            except Exception:
                web1_content = ""

            web2_content = ""
            try:
                res2 = gl.nondet.web.render(report_url)
                web2_content = str(res2)
            except Exception:
                web2_content = ""

            valid_sources = 0
            if len(web1_content.strip()) >= 30:
                valid_sources += 1
            if len(web2_content.strip()) >= 30:
                valid_sources += 1

            if valid_sources < 2:
                return {
                    "verdict": "NEEDS_MORE_EVIDENCE",
                    "reason": "Insufficient web data: Could not successfully fetch at least 2 independent public sources.",
                    "confidence": 0,
                }

            prompt = f"""You are an AI Validator on GenLayer conducting consensus cross-verification for GreenLedger carbon credit claim.

CLAIM DATA:
- Project Name: {project_name}
- Claimed CO2 Mass: {claimed_co2_mass} tonnes
- Primary Cert URL: {cert_url}
- Independent Audit URL: {report_url}

SOURCE 1 EXTRACT:
{web1_content[:1200]}

SOURCE 2 EXTRACT:
{web2_content[:1200]}

TASK:
Compare Source 1 and Source 2 against the claimed Project Name and CO2 Mass.
Determine if the evidence supports the claim.

Return ONLY a valid raw JSON object with NO markdown formatting, NO backticks:
{{"verdict": "<APPROVE|REJECT|NEEDS_MORE_EVIDENCE>", "confidence": <0-100>, "reason": "<explanation>"}}"""

            raw = gl.nondet.exec_prompt(prompt)
            return _parse_verdict_json(raw)

        def validator_fn(leader_res) -> bool:
            leader_val_dict = getattr(leader_res, 'value', leader_res)
            if not isinstance(leader_val_dict, dict) or "verdict" not in leader_val_dict:
                return False
            try:
                my_res = leader_fn()
            except Exception:
                return False
            return my_res["verdict"] == leader_val_dict["verdict"]

        result = gl.vm.run_nondet(leader_fn, validator_fn)

        verdict = str(result["verdict"])
        reason = str(result["reason"])
        conf = u256(result["confidence"])

        sources = DynArray[str]()
        sources.append(cert_url)
        sources.append(report_url)

        new_batch = CarbonBatch(
            batch_id=batch_key,
            issuer=issuer_address,
            project_name=project_name,
            claimed_co2_mass=claimed_co2_mass,
            cert_url=cert_url,
            report_url=report_url,
            verdict=verdict,
            reason=reason,
            confidence=conf,
            sources_checked=sources,
        )

        self.batches[batch_key] = new_batch
        self.verified_statuses[batch_key] = verdict
        self.batch_ids.append(batch_key)

        return verdict

    @gl.public.write
    def re_verify_batch(self, batch_id: str, new_cert_url: str, new_report_url: str) -> str:
        batch_key = str(batch_id)
        if batch_key not in self.batches:
            raise UserError(f"Batch {batch_id} does not exist")

        batch = self.batches[batch_key]
        if batch.verdict == "APPROVE":
            raise UserError(f"Batch {batch_id} is already APPROVED. Re-verification not allowed")

        if gl.message.sender != batch.issuer:
            raise UserError("Only original batch issuer can re-verify claim")

        return self.submit_batch(batch_key, batch.project_name, batch.claimed_co2_mass, new_cert_url, new_report_url)

    @gl.public.write
    def mint(self, to: Address, batch_id: str, amount: bigint) -> bool:
        if amount <= bigint(0):
            raise UserError("Mint amount must be greater than zero")

        batch_key = str(batch_id)
        if batch_key not in self.batches:
            raise UserError(f"Batch {batch_id} does not exist")

        batch = self.batches[batch_key]

        # Requirement 1A: Only authorized batch issuer can mint tokens
        if gl.message.sender != batch.issuer:
            raise UserError(f"Only authorized batch issuer ({str(batch.issuer)}) can mint tokens")

        # Requirement 1B: Mint amount cannot exceed approved batch CO2 amount
        if amount > batch.claimed_co2_mass:
            raise UserError(f"Mint amount ({amount}) exceeds approved batch CO2 amount ({batch.claimed_co2_mass})")

        # Double-mint check
        if self.minted_batches.get(batch_key, False):
            raise UserError(f"Batch {batch_id} tokens have already been minted")

        # Status check
        status = self.verified_statuses.get(batch_key, "")
        if status != "APPROVE":
            raise UserError(f"Batch {batch_id} is NOT approved. Current verdict: '{status}'. Mint denied")

        to_key = str(to)
        current_bal = self.balances.get(to_key, bigint(0))
        self.balances[to_key] = current_bal + amount
        self.minted_batches[batch_key] = True

        return True

    @gl.public.view
    def get_batch(self, batch_id: str) -> dict:
        batch_key = str(batch_id)
        if batch_key not in self.batches:
            return {}
        b = self.batches[batch_key]
        return {
            "batch_id": str(b.batch_id),
            "issuer": str(b.issuer),
            "project_name": str(b.project_name),
            "claimed_co2_mass": str(b.claimed_co2_mass),
            "cert_url": str(b.cert_url),
            "report_url": str(b.report_url),
            "verdict": str(b.verdict),
            "reason": str(b.reason),
            "confidence": int(b.confidence),
            "sources_checked": [str(u) for u in b.sources_checked],
        }

    @gl.public.view
    def is_approved(self, batch_id: str) -> bool:
        batch_key = str(batch_id)
        if batch_key not in self.verified_statuses:
            return False
        return self.verified_statuses[batch_key] == "APPROVE"

    @gl.public.view
    def balance_of(self, account: Address) -> bigint:
        return self.balances.get(str(account), bigint(0))

    @gl.public.view
    def is_batch_minted(self, batch_id: str) -> bool:
        return self.minted_batches.get(str(batch_id), False)

    @gl.public.view
    def get_batch_count(self) -> int:
        return len(self.batch_ids)

    @gl.public.view
    def get_batch_id_at(self, index: int) -> str:
        if index < 0 or index >= len(self.batch_ids):
            return ""
        return self.batch_ids[index]
