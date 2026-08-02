# { "Depends": "py-genlayer:latest" }
from genlayer import *

class Contract(gl.Contract):
    """
    CreditToken Intelligent Contract for GreenLedger.
    
    Manages green carbon credit token balances and minting.
    Tokens can ONLY be minted if `VerificationRegistry` confirms `is_approved(batch_id)`
    via a deterministic cross-contract view call.
    """
    
    balances: TreeMap[Address, bigint]
    minted_batches: TreeMap[str, bool]
    registry_address: Address
    owner: Address

    def __init__(self):
        self.owner = gl.message.sender

    @gl.public.write
    def set_registry_address(self, address: Address) -> bool:
        """
        Sets the VerificationRegistry contract address.
        """
        if gl.message.sender != self.owner:
            raise gl.vm.UserError("Only contract owner can set registry address.")
        self.registry_address = address
        return True

    @gl.public.write
    def mint(self, to: Address, batch_id: str, amount: int) -> bool:
        """
        Mints carbon credit tokens to specified address if the batch has been APPROVED by VerificationRegistry.
        """
        if amount <= 0:
            raise gl.vm.UserError("Mint amount must be greater than zero.")
            
        if self.registry_address == Address(0):
            raise gl.vm.UserError("VerificationRegistry address is not configured.")

        batch_key = str(batch_id)

        # 1. Edge Case: Double-mint check
        if self.minted_batches.get(batch_key, False):
            raise gl.vm.UserError(f"Batch {batch_id} has already been minted.")

        # 2. Cross-contract call: Deterministic view check to VerificationRegistry
        registry_contract = gl.get_contract_at(self.registry_address)
        approved = registry_contract.view().is_approved(batch_key)

        if not approved:
            raise gl.vm.UserError(f"Batch {batch_id} is NOT approved by VerificationRegistry. Mint denied.")

        # 3. Mint tokens
        current_bal = self.balances.get(to, bigint(0))
        self.balances[to] = current_bal + bigint(amount)
        self.minted_batches[batch_key] = True

        return True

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
    def get_registry_address(self) -> Address:
        """
        Returns configured registry contract address.
        """
        return self.registry_address
