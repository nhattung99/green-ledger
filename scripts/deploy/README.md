# GenLayer Studio Deployment Record (studionet)

This directory records the deployed Intelligent Contract addresses on **studionet**.

## Deployment Steps (Manual via GenLayer Studio UI):
1. Open GenLayer Studio connected to **studionet**.
2. Deploy `VerificationRegistry.py`. Verify status `FINALIZED` and result `SUCCESS`.
3. Deploy `CreditToken.py`. Verify status `FINALIZED` and result `SUCCESS`.
4. Call `CreditToken.set_registry_address(verification_registry_address)`.
5. Record the addresses in `deployed_addresses.json`:

```json
{
  "network": "studionet",
  "verification_registry": "0x...",
  "credit_token": "0x..."
}
```
