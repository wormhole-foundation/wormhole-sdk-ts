import { jest } from '@jest/globals';
import {
  AddressLookupTableAccount,
  ComputeBudgetProgram,
  type Connection,
  Keypair,
  SystemProgram,
  Transaction,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js';
import { SolanaPlatform } from '../../src/platform.js';
import {
  createPriorityFeeInstructions,
  SolanaSendSigner,
} from '../../src/signer.js';
import { SolanaUnsignedTransaction } from '../../src/unsignedTransaction.js';

const payer = Keypair.generate();
const recipient = Keypair.generate().publicKey;
const table = new AddressLookupTableAccount({
  key: Keypair.generate().publicKey,
  state: {
    deactivationSlot: 2n ** 64n - 1n,
    lastExtendedSlot: 1,
    lastExtendedSlotStartIndex: 0,
    addresses: [recipient],
  },
});
const blockhash = Keypair.generate().publicKey.toBase58();
const transfer = SystemProgram.transfer({
  fromPubkey: payer.publicKey,
  toPubkey: recipient,
  lamports: 1,
});

function setup() {
  const getAddressLookupTable = jest.fn(async () => ({ value: table }));
  const getRecentPrioritizationFees = jest.fn(async () => [
    { prioritizationFee: 4, slot: 1 },
    { prioritizationFee: 4, slot: 2 },
  ]);
  const rpc = {
    getLatestBlockhash: async () => ({ blockhash, lastValidBlockHeight: 123 }),
    confirmTransaction: async () => ({ value: { err: null } }),
    simulateTransaction: async () => ({ value: { unitsConsumed: 100000 } }),
    getAddressLookupTable,
    getRecentPrioritizationFees,
  } as unknown as Connection;
  const signer = new SolanaSendSigner(rpc, 'Solana', payer, false, {
    percentile: 0.5,
  });
  const send = jest.spyOn(SolanaPlatform, 'sendTxWithRetry').mockResolvedValue({
    signature: 'mock',
    response: { context: { slot: 1 }, value: { err: null } },
  });
  const sign = async (transaction: VersionedTransaction) => {
    await signer.signAndSend([
      new SolanaUnsignedTransaction(
        { transaction },
        'Testnet',
        'Solana',
        'transfer',
      ),
    ]);
    return VersionedTransaction.deserialize(send.mock.calls[0]![1]);
  };
  return { sign, getAddressLookupTable, getRecentPrioritizationFees };
}

afterEach(() => {
  jest.restoreAllMocks();
});

test('preserves V0 lookups when adding priority fees', async () => {
  const { sign, getAddressLookupTable, getRecentPrioritizationFees } = setup();
  const original = new TransactionMessage({
    recentBlockhash: blockhash,
    payerKey: payer.publicKey,
    instructions: [transfer],
  }).compileToV0Message([table]);
  const { message } = await sign(new VersionedTransaction(original));
  expect(message.version).toBe(0);
  expect(message.addressTableLookups).toEqual(original.addressTableLookups);
  const decoded = TransactionMessage.decompile(message, {
    addressLookupTableAccounts: [table],
  });
  expect(decoded.instructions[0]).toEqual(transfer);
  expect(decoded.instructions).toHaveLength(3);
  expect(getAddressLookupTable).toHaveBeenCalledTimes(1);
  expect(getRecentPrioritizationFees).toHaveBeenCalledWith({
    lockedWritableAccounts: [payer.publicKey, recipient],
  });
});

test('preserves a wrapped legacy message and its explicit CU price', async () => {
  const { sign, getAddressLookupTable, getRecentPrioritizationFees } = setup();
  const price = ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 12 });
  const legacy = new TransactionMessage({
    recentBlockhash: blockhash,
    payerKey: payer.publicKey,
    instructions: [price, transfer],
  }).compileToLegacyMessage();
  const { message } = await sign(new VersionedTransaction(legacy));
  expect(message.version).toBe('legacy');
  expect(TransactionMessage.decompile(message).instructions).toEqual([
    price,
    transfer,
    ComputeBudgetProgram.setComputeUnitLimit({ units: 120000 }),
  ]);
  expect(getAddressLookupTable).not.toHaveBeenCalled();
  expect(getRecentPrioritizationFees).not.toHaveBeenCalled();
});

test('only estimates missing budget fields for a legacy transaction', async () => {
  const simulateTransaction = jest.fn();
  const getRecentPrioritizationFees = jest.fn(async () => [
    { slot: 1, prioritizationFee: 4 },
    { slot: 2, prioritizationFee: 4 },
  ]);
  const rpc = {
    simulateTransaction,
    getRecentPrioritizationFees,
  } as unknown as Connection;
  const tx = new Transaction().add(
    ComputeBudgetProgram.setComputeUnitLimit({ units: 80000 }),
    transfer,
  );
  expect(await createPriorityFeeInstructions(rpc, tx)).toEqual([
    ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 4 }),
  ]);
  tx.add(ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 0 }));
  expect(await createPriorityFeeInstructions(rpc, tx)).toEqual([]);
  expect(simulateTransaction).not.toHaveBeenCalled();
  expect(getRecentPrioritizationFees).toHaveBeenCalledTimes(1);
});

test('does not downgrade newer message versions to V0', async () => {
  const { sign, getRecentPrioritizationFees } = setup();
  const message = new TransactionMessage({
    recentBlockhash: blockhash,
    payerKey: payer.publicKey,
    instructions: [transfer],
  }).compileToV0Message();
  // The pinned web3.js can only construct legacy and V0 messages.
  Object.defineProperty(message, 'version', { value: 1 });
  const tx = new VersionedTransaction(message);
  await expect(sign(tx)).rejects.toThrow('legacy or V0');
  expect(tx.message).toBe(message);
  expect(getRecentPrioritizationFees).not.toHaveBeenCalled();
});
