import { describe, expect, test } from "@jest/globals";
import type { SuiGrpcClient } from "@mysten/sui/grpc";
import { getTokenCoinType } from "@wormhole-foundation/sdk-sui-tokenbridge";

const STATE_ID = "0x1";

const providerWithCoinType = (coinType: string) =>
  ({
    getObject: async ({ objectId }: { objectId: string }) => ({
      object:
        objectId === STATE_ID
          ? { type: "0x3::state::State", json: { token_registry: { coin_types: { id: "0x4" } } } }
          : { json: { value: coinType } },
    }),
    getDynamicField: async () => ({ dynamicField: { fieldId: "0x5" } }),
  }) as unknown as SuiGrpcClient;

describe("getTokenCoinType", () => {
  // The token registry stores coin types without 0x, which the gRPC API rejects as type arguments.
  test.each([
    `${"2".padStart(64, "0")}::sui::SUI`,
    "1e8b532cca6569cab9f9b9ebc73f8c13885012ade714729aa3b450e0339ac766::coin::COIN",
    "0ee60b2540f5373903679500d0f88710cbb106d47c6dae028fb9c4795a835dda::coin::COIN",
  ])("adds the 0x prefix to %s", async (coinType) => {
    const provider = providerWithCoinType(coinType);
    expect(await getTokenCoinType(provider, STATE_ID, new Uint8Array(32), 21)).toBe(
      `0x${coinType}`,
    );
  });
});
