import { expect, test } from '@jest/globals';
import {
  blockhash,
  compileTransaction,
  decompileTransactionMessage,
  getCompiledTransactionMessageDecoder,
} from '@solana/kit';
import {
  AddressLookupTableAccount,
  ComputeBudgetProgram,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js';
import { prepareSolanaV1Message } from '../../src/kit.js';
import { SolanaUnsignedTransaction } from '../../src/unsignedTransaction.js';

const key = (n: number) => new PublicKey(new Uint8Array(32).fill(n));
const payer = key(1);
const to = key(2);
const options = {
  lifetime: {
    blockhash: blockhash(key(3).toBase58()),
    lastValidBlockHeight: 55n,
  },
  computeUnitLimit: 100_001,
  loadedAccountsDataSizeLimit: 8_000_000,
  microLamports: 50_000,
};

const transfer = SystemProgram.transfer({
  fromPubkey: payer,
  toPubkey: to,
  lamports: 5,
});
function step(
  transaction: Transaction | VersionedTransaction,
  signers?: Keypair[],
) {
  return new SolanaUnsignedTransaction(
    { transaction, signers },
    'Testnet',
    'Solana',
    'Solana.Transfer',
    true,
  );
}

test('keeps the protocol instructions, step metadata and extra signers intact', () => {
  const signer = Keypair.generate();
  const tx = new Transaction({ feePayer: payer }).add(
    SystemProgram.transfer({
      fromPubkey: signer.publicKey,
      toPubkey: to,
      lamports: 2,
    }),
    transfer,
  );
  const input = step(tx, [signer]);
  const result = prepareSolanaV1Message(input, options);
  expect(result.description).toEqual(input.description);
  expect(result.parallelizable).toBe(true);
  expect(result.signers?.[0]).toBe(signer);
  const wire = compileTransaction(result.message);
  expect(Object.keys(wire.signatures)).toEqual([
    payer.toBase58(),
    signer.publicKey.toBase58(),
  ]);
  const decoded = decompileTransactionMessage(
    getCompiledTransactionMessageDecoder().decode(wire.messageBytes),
  );
  if (decoded.version !== 1) throw new Error('Expected V1');
  expect(decoded.config).toEqual({
    computeUnitLimit: 100_001,
    loadedAccountsDataSizeLimit: 8_000_000,
    priorityFeeLamports: 5001n,
  });
  expect(decoded.instructions.map((ix) => ix.data)).toEqual(
    tx.instructions.map((ix) => Uint8Array.from(ix.data)),
  );
  expect(tx.recentBlockhash).toBeUndefined();
});

test('inlines lookup accounts without modifying the original message', () => {
  const table = new AddressLookupTableAccount({
    key: key(4),
    state: {
      addresses: [to],
      deactivationSlot: 0xffffffffffffffffn,
      lastExtendedSlot: 1,
      lastExtendedSlotStartIndex: 0,
    },
  });
  const v0 = new TransactionMessage({
    payerKey: payer,
    recentBlockhash: key(6).toBase58(),
    instructions: [transfer],
  }).compileToV0Message([table]);
  const input = step(new VersionedTransaction(v0));
  expect(() => prepareSolanaV1Message(input, options)).toThrow(/lookup/i);
  const { message } = prepareSolanaV1Message(input, {
    ...options,
    lookupTables: [table],
  });
  expect(message.instructions[0]?.accounts?.[1]?.address).toBe(to.toBase58());
  expect(v0.recentBlockhash).toBe(key(6).toBase58());
});

test('rejects signed steps, conflicting budgets and invalid limits', () => {
  const tx = new Transaction({ feePayer: payer }).add(transfer);
  expect(() =>
    prepareSolanaV1Message(step(tx), { ...options, computeUnitLimit: 0 }),
  ).toThrow(/compute/);
  expect(() =>
    prepareSolanaV1Message(step(tx), { ...options, microLamports: -1 }),
  ).toThrow(/bid/);
  tx.add(ComputeBudgetProgram.setComputeUnitLimit({ units: 1 }));
  expect(() => prepareSolanaV1Message(step(tx), options)).toThrow(/budget/);
  tx.signatures = [{ publicKey: payer, signature: Buffer.alloc(64, 1) }];
  expect(() => prepareSolanaV1Message(step(tx), options)).toThrow(/signed/);
});
