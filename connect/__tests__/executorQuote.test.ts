import { describe, expect, test } from "@jest/globals";
import type { Chain, Network } from "@wormhole-foundation/sdk-base";
import { suiExecutorTokenBridgeState, toChainId } from "@wormhole-foundation/sdk-base";
import type { ChainContext } from "@wormhole-foundation/sdk-definitions";
import type { Wormhole } from "./../src/index.js";
import { TokenTransfer } from "./../src/index.js";

const { relayerPackageId } = suiExecutorTokenBridgeState("Mainnet");
const OTHER_RELAYER = `0x${"11".repeat(32)}`;

const ctx = (chain: Chain) => ({ chain }) as unknown as ChainContext<Network>;

async function requestsQuote(
  network: Network,
  chain: Chain,
  requestPrefixes?: string[],
  executorTokenBridgeRelayer?: string,
) {
  let quoteRequested = false;
  const limits = { gasDropOffLimit: "0", maxGasLimit: "1", maxMsgValue: "0" };
  const wh = {
    network,
    getExecutorCapabilities: async () => ({
      [toChainId("Solana")]: { requestPrefixes: ["ERV1"], ...limits },
      ...(requestPrefixes && {
        [toChainId(chain)]: { requestPrefixes, executorTokenBridgeRelayer, ...limits },
      }),
    }),
    getExecutorQuote: async () => {
      quoteRequested = true;
      return { signedQuote: "0x" };
    },
  } as unknown as Wormhole<Network>;
  await expect(
    TokenTransfer.getExecutorQuote(wh, ctx("Solana"), ctx(chain), 1n, 0n),
  ).rejects.toThrow();
  return quoteRequested;
}

describe("Executor Token Bridge quote", () => {
  test.each([
    ["the relayer of this SDK", ["ERC1", "ERN1"], relayerPackageId, true],
    ["a different relayer", ["ERC1", "ERN1"], OTHER_RELAYER, false],
    ["no relayer", ["ERC1", "ERN1"], undefined, false],
    ["no relayer but ERV1", ["ERV1"], undefined, false],
  ])("Mainnet Sui with %s", async (_, prefixes, relayer, expected) => {
    expect(await requestsQuote("Mainnet", "Sui", prefixes, relayer)).toBe(expected);
  });

  test.each<[Network, Chain, string[] | undefined, boolean]>([
    ["Mainnet", "Sui", undefined, false],
    ["Testnet", "Sui", ["ERC1", "ERN1"], false],
    ["Testnet", "Sui", ["ERV1"], true],
    ["Mainnet", "Ethereum", ["ERC1", "ERN1"], false],
    ["Mainnet", "Ethereum", ["ERV1"], true],
  ])("%s %s with prefixes %s: requested = %s", async (network, chain, prefixes, expected) => {
    expect(await requestsQuote(network, chain, prefixes)).toBe(expected);
  });
});
