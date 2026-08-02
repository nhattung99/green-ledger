# { "Depends": "py-genlayer:latest" }
from genlayer import *
import json

class Contract(gl.Contract):
    """
    GreenLedger Unified Intelligent Contract for GenLayer studionet.
    
    Combines AI-powered multi-source web cross-verification (gl.nondet.web.render & gl.nondet.exec_prompt)
    with carbon credit token minting and balance tracking in a single deployable contract.
    """

    batches: TreeMap[str, str]           # batch_id -> json string of metadata & AI verdict
    verified_statuses: TreeMap[str, str] # batch_id -> "APPROVE" | "REJECT" | "NEEDS_MORE_EVIDENCE"
    minted_batches: TreeMap[str, bool]   # batch_id -> bool
    balances: TreeMap[Address, bigint]   # wallet address -> token balance
    batch_ids: DynArray[str]
    owner: Address

    def __init__(self):
        self.owner = gl.message.sender

    @gl.public.write
    def submit_batch(self, batch_id: str, project_name: str, claimed_co2_mass: int, cert_url: str, report_url: str) -> str:
        """
        Submits a new carbon credit batch claim for multi-source AI verification.
        """
        # Edge Case 1: Input Validation
        if claimed_co2_mass <= 0:
            raise gl.vm.UserError("Claimed CO2 mass must be greater than zero.")
        if claimed_co2_mass > 1_000_000:
            raise gl.vm.UserError("Claimed CO2 mass exceeds single batch limit of 1,000,000 tonnes.")
        if not cert_url or not report_url:
            raise gl.vm.UserError("Both primary certification URL and independent report URL are required.")

        batch_key = str(batch_id)
        current_status = self.verified_statuses.get(batch_key, "")
        if current_status == "APPROVE":
            raise gl.vm.UserError(f"Batch {batch_id} is already approved and finalized.")

        def leader_fn() -> dict:
            # 1. Web Source 1 Fetch
            web1_content = ""
            try:
                web1_content = gl.nondet.web.render(cert_url, mode="text")
            except Exception:
                web1_content = ""

            # 2. Web Source 2 Fetch
            web2_content = ""
            try:
                web2_content = gl.nondet.web.render(report_url, mode="text")
            except Exception:
                web2_content = ""

            # Edge Case 2: Source Count Check (< 2 valid sources -> NEEDS_MORE_EVIDENCE)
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
                    "sources_checked": [cert_url, report_url]
                }

            # 3. LLM Cross-Verification Prompt
            prompt = f"""
            You are an AI Validator on GenLayer conducting consensus cross-verification for GreenLedger carbon credit claim.

            CLAIM DATA:
            - Project Name: {project_name}
            - Claimed CO2 Mass: {claimed_co2_mass} tonnes
            - Cert URL: {cert_url}
            - Report URL: {report_url}

            SOURCE 1 EXTRACT:
            {web1_content[:1200]}

            SOURCE 2 EXTRACT:
            {web2_content[:1200]}

            TASK:
            Compare Source 1 and Source 2 against the claimed Project Name and CO2 Mass.
            Determine if the evidence supports the claim.

            You MUST reply strictly with valid JSON without markdown codeblocks:
            {{
              "verdict": "APPROVE" or "REJECT" or "NEEDS_MORE_EVIDENCE",
              "reason": "Concise summary of findings",
              "confidence": integer between 0 and 100
            }}
            """

            try:
                ai_res_str = gl.nondet.exec_prompt(prompt)
                cleaned = str(ai_res_str).strip()
                if cleaned.startswith("```"):
                    lines = cleaned.split("\n")
                    if lines[0].startswith("```"):
                        lines = lines[1:]
                    if lines and lines[-1].startswith("```"):
                        lines = lines[:-1]
                    cleaned = "\n".join(lines).strip()

                parsed = json.loads(cleaned)
                verdict = str(parsed.get("verdict", "NEEDS_MORE_EVIDENCE")).upper()
                if verdict not in ["APPROVE", "REJECT", "NEEDS_MORE_EVIDENCE"]:
                    verdict = "NEEDS_MORE_EVIDENCE"

                reason = str(parsed.get("reason", "AI validator completed cross-check."))
                confidence = int(parsed.get("confidence", 50))

                # Edge Case 4: Confidence Score Threshold Escalation (< 70 -> NEEDS_MORE_EVIDENCE)
                if confidence < 70 and verdict == "APPROVE":
                    verdict = "NEEDS_MORE_EVIDENCE"
                    reason += f" (Confidence score {confidence}% is below safety threshold 70%, escalated to NEEDS_MORE_EVIDENCE)."

                return {
                    "verdict": verdict,
                    "reason": reason,
                    "confidence": confidence,
                    "sources_checked": [cert_url, report_url]
                }
            except Exception as err:
                return {
                    "verdict": "NEEDS_MORE_EVIDENCE",
                    "reason": f"AI evaluation JSON formatting error: {str(err)}",
                    "confidence": 0,
                    "sources_checked": [cert_url, report_url]
                }

        def validator_fn(leaders_res: gl.vm.Result) -> bool:
            if not isinstance(leaders_res, gl.vm.Return):
                return False
            my_res = leader_fn()
            return my_res["verdict"] == leaders_res.calldata["verdict"]

        eval_result = gl.vm.run_nondet(leader_fn, validator_fn)

        verdict = str(eval_result["verdict"])
        reason = str(eval_result["reason"])
        confidence = int(eval_result["confidence"])

        batch_record = {
            "batch_id": batch_key,
            "project_name": project_name,
            "claimed_co2_mass": claimed_co2_mass,
            "cert_url": cert_url,
            "report_url": report_url,
            "verdict": verdict,
            "reason": reason,
            "confidence": confidence,
            "sources_checked": [cert_url, report_url]
        }

        self.batches[batch_key] = json.dumps(batch_record)
        self.verified_statuses[batch_key] = verdict
        self.batch_ids.append(batch_key)

        return verdict

    @gl.public.write
    def re_verify_batch(self, batch_id: str, new_cert_url: str, new_report_url: str) -> str:
        """
        Allows re-submitting updated evidence for a REJECTED or NEEDS_MORE_EVIDENCE batch.
        """
        batch_key = str(batch_id)
        if batch_key not in self.batches:
            raise gl.vm.UserError(f"Batch {batch_id} does not exist.")

        raw_existing = self.batches[batch_key]
        existing_data = json.loads(raw_existing)
        
        if existing_data.get("verdict") == "APPROVE":
            raise gl.vm.UserError(f"Batch {batch_id} is already APPROVED. Re-verification not allowed.")

        project_name = existing_data["project_name"]
        claimed_co2_mass = existing_data["claimed_co2_mass"]

        return self.submit_batch(batch_key, project_name, claimed_co2_mass, new_cert_url, new_report_url)

    @gl.public.write
    def mint(self, to: Address, batch_id: str, amount: int) -> bool:
        """
        Mints carbon credit tokens to specified address if the batch has been APPROVED by AI consensus.
        """
        if amount <= 0:
            raise gl.vm.UserError("Mint amount must be greater than zero.")

        batch_key = str(batch_id)

        # Edge Case: Double-mint check
        if self.minted_batches.get(batch_key, False):
            raise gl.vm.UserError(f"Batch {batch_id} tokens have already been minted.")

        status = self.verified_statuses.get(batch_key, "")
        if status != "APPROVE":
            raise gl.vm.UserError(f"Batch {batch_id} is NOT approved. Current verdict: '{status}'. Mint denied.")

        current_bal = self.balances.get(to, bigint(0))
        self.balances[to] = current_bal + bigint(amount)
        self.minted_batches[batch_key] = True

        return True

    @gl.public.view
    def get_batch(self, batch_id: str) -> str:
        """
        Returns JSON details of a verified batch claim.
        """
        batch_key = str(batch_id)
        if batch_key not in self.batches:
            raise gl.vm.UserError(f"Batch {batch_id} not found.")
        return self.batches[batch_key]

    @gl.public.view
    def is_approved(self, batch_id: str) -> bool:
        """
        Helper method returning True if verdict is APPROVE.
        """
        batch_key = str(batch_id)
        status = self.verified_statuses.get(batch_key, "")
        return status == "APPROVE"

    @gl.public.view
    def balance_of(self, account: Address) -> bigint:
        """
        Returns credit token balance of account.
        """
        return self.balances.get(account, bigint(0))

    @gl.public.view
    def is_batch_minted(self, batch_id: str) -> bool:
        """
        Checks if batch tokens have already been minted.
        """
        return self.minted_batches.get(str(batch_id), False)

    @gl.public.view
    def get_batch_count(self) -> int:
        """
        Returns total number of submitted batches.
        """
        return len(self.batch_ids)
