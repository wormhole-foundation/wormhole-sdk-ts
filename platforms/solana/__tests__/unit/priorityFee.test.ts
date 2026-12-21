import { jest } from '@jest/globals';
import { type Connection, Transaction } from '@solana/web3.js';
import { determinePriorityFee } from '../../src/signer.js';

const transaction = new Transaction();

function rpcWithFees(fees: number[]) {
  return {
    getRecentPrioritizationFees: async () =>
      fees.map((prioritizationFee, slot) => ({ prioritizationFee, slot })),
  } as unknown as Connection;
}

describe('determinePriorityFee nearest rank', () => {
  test.each([
    { percentile: 0, expected: 10 },
    { percentile: 0.5, expected: 20 },
    { percentile: 1, expected: 40 },
  ])(
    'selects the sorted sample at $percentile',
    async ({ percentile, expected }) => {
      const rpc = rpcWithFees([40, 10, 30, 20]);
      await expect(
        determinePriorityFee(rpc, transaction, percentile),
      ).resolves.toBe(expected);
      await expect(
        determinePriorityFee(rpcWithFees([77]), transaction, percentile),
      ).resolves.toBe(77);
    },
  );

  test('keeps the minimum for an empty response', async () => {
    await expect(
      determinePriorityFee(rpcWithFees([]), transaction, 0.5, 1, 7),
    ).resolves.toBe(7);
  });

  test('keeps the minimum when the RPC fails', async () => {
    const rpc = rpcWithFees([]);
    jest
      .spyOn(rpc, 'getRecentPrioritizationFees')
      .mockRejectedValue(new Error('offline'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await expect(
        determinePriorityFee(rpc, transaction, 0.5, 1, 7),
      ).resolves.toBe(7);
    } finally {
      log.mockRestore();
    }
  });

  test('applies the multiplier and maximum cap after selection', async () => {
    const rpc = rpcWithFees([10, 20]);
    await expect(
      determinePriorityFee(rpc, transaction, 1, 3, 1, 25),
    ).resolves.toBe(25);
  });
});
