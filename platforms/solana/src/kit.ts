import { fromLegacyTransactionInstruction } from '@solana/compat';
import {
  address,
  appendTransactionMessageInstructions,
  assertIsTransactionMessageWithinSizeLimit,
  createTransactionMessage,
  pipe,
  setTransactionMessageConfig,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  type BlockhashLifetimeConstraint,
  type V1TransactionConfig,
} from '@solana/kit';
import {
  ComputeBudgetProgram,
  SystemInstruction,
  SystemProgram,
  TransactionMessage,
  type AddressLookupTableAccount,
} from '@solana/web3.js';
import type { Network } from '@wormhole-foundation/sdk-connect';
import type { SolanaChains } from './types.js';
import {
  isVersionedTransaction,
  type SolanaUnsignedTransaction,
} from './unsignedTransaction.js';

type TransactionConfig = Required<
  Pick<V1TransactionConfig, 'computeUnitLimit' | 'loadedAccountsDataSizeLimit'>
> &
  Pick<V1TransactionConfig, 'priorityFeeLamports'>;

export interface SolanaV1Options {
  lifetime: BlockhashLifetimeConstraint;
  lookupTables?: AddressLookupTableAccount[];
  computeUnitLimit: number;
  loadedAccountsDataSizeLimit: number;
  /** Bid from determinePriorityFee, in micro-lamports per compute unit. */
  microLamports?: number;
}

function getResourceLimits(options: SolanaV1Options) {
  const { computeUnitLimit, loadedAccountsDataSizeLimit } = options;
  if (
    !Number.isInteger(computeUnitLimit) ||
    computeUnitLimit < 1 ||
    computeUnitLimit > 1_400_000
  )
    throw new RangeError('Invalid compute unit limit');
  if (
    !Number.isInteger(loadedAccountsDataSizeLimit) ||
    loadedAccountsDataSizeLimit < 1 ||
    loadedAccountsDataSizeLimit > 0xffffffff
  )
    throw new RangeError('Invalid loaded accounts data limit');
  return { computeUnitLimit, loadedAccountsDataSizeLimit };
}

/**
 * Prepare one unsigned Wormhole step for a Kit wallet. Call this before the
 * web3.js signer adds budget instructions. In particular, keep the exact order
 * of the verification instructions when posting a VAA.
 */
export function prepareSolanaV1Message<
  N extends Network,
  C extends SolanaChains,
>(step: SolanaUnsignedTransaction<N, C>, options: SolanaV1Options) {
  const { transaction: tx, signers } = step.transaction;
  if (isVersionedTransaction(tx)) {
    if (tx.version !== 0 && tx.version !== 'legacy')
      throw new Error('Expected legacy or V0 input');
    if (tx.signatures.some((s) => s.some(Boolean)))
      throw new Error('Transaction is already signed');
  } else {
    if (tx.signatures.some((s) => s.signature !== null))
      throw new Error('Transaction is already signed');
    if (tx.nonceInfo)
      throw new Error('Expected a recent blockhash transaction');
  }
  const { payerKey, instructions } = isVersionedTransaction(tx)
    ? TransactionMessage.decompile(tx.message, {
        addressLookupTableAccounts: options.lookupTables ?? [],
      })
    : { payerKey: tx.feePayer, instructions: tx.instructions };
  if (!payerKey) throw new Error('Missing Wormhole transaction fee payer');
  for (const ix of instructions) {
    if (ix.programId.equals(ComputeBudgetProgram.programId)) {
      throw new Error(
        'Set the budget through SolanaV1Options before adding legacy budget instructions',
      );
    }
    if (
      ix.programId.equals(SystemProgram.programId) &&
      SystemInstruction.decodeInstructionType(ix) === 'AdvanceNonceAccount'
    )
      throw new Error('Expected a recent blockhash transaction');
  }
  const limits = getResourceLimits(options);
  const { microLamports = 0 } = options;
  if (!Number.isSafeInteger(microLamports) || microLamports < 0)
    throw new RangeError('Expected a non-negative integer priority bid');
  // Match the ComputeBudget program rounding used by the default signer.
  const priorityFeeLamports =
    (BigInt(limits.computeUnitLimit) * BigInt(microLamports) + 999_999n) /
    1_000_000n;
  const config: TransactionConfig = { ...limits, priorityFeeLamports };
  const message = pipe(
    createTransactionMessage({ version: 1 }),
    (m) => setTransactionMessageFeePayer(address(payerKey.toBase58()), m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(options.lifetime, m),
    (m) =>
      appendTransactionMessageInstructions(
        instructions.map(fromLegacyTransactionInstruction),
        m,
      ),
    (m) => setTransactionMessageConfig(config, m),
  );
  assertIsTransactionMessageWithinSizeLimit(message);
  const { network, chain, description, parallelizable } = step;
  return { network, chain, description, parallelizable, message, signers };
}
