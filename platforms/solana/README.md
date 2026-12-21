# Solana Context

## Prepare a V1 message for a Kit wallet

Install the optional peers `@solana/kit@^8.7.0` and `@solana/compat@^8.7.0`.
Pass one unsigned Solana step from the protocol generator before the web3.js
signer adds compute budget instructions.

```ts
import { prepareSolanaV1Message } from '@wormhole-foundation/sdk-solana/kit';

const { message, signers } = prepareSolanaV1Message(step, {
  lifetime, computeUnitLimit, loadedAccountsDataSizeLimit, microLamports,
});
```

Use a fresh blockhash lifetime and a bid in micro-lamports per CU, such as the
result of `determinePriorityFee`. The default bid is zero. For V0 steps with
lookup tables, pass the resolved accounts in `lookupTables`. Collect the wallet
and any extra signer signatures on the returned message. The adapter does not
submit transactions or change the execution order of Wormhole steps.
