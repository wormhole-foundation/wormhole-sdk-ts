import { describe, expect, test } from "@jest/globals";
import {
  getExecutorTokenBridgeDestinationAddresses,
  getSuiTokenBridgeRelayer,
  isExecutorTokenBridgeDestinationPaused,
  suiExecutorTokenBridgeState,
} from "../src/constants/sui/executorTokenBridgeState.js";
import { executorTokenBridge } from "../src/constants/contracts/index.js";
import { chains } from "../src/constants/chains.js";
import { networks } from "../src/constants/networks.js";

const EVM_RELAYER = "0x04C98824a64d75CD1E9Bc418088b4c9A99048153";
const RETIRED_EMITTER_CAP = "0xf5dffae04382c0c14379d551696f0751310c7fc35f454cc29263a4c862c82c82";

describe("Executor Token Bridge destinations", () => {
  test("Sui on Mainnet has the deployed addresses", () => {
    expect(suiExecutorTokenBridgeState("Mainnet")).toEqual({
      relayerStateId: "0xbca728c3b261a17801e341616284a9cf9fac6198a72b7c9dcb2dc7fa8e896be1",
      relayerPackageId: "0xb1e0242df1d0f762feeed0e54a9c694fa7517babf3e9ab02547a9bac941330d7",
      ptbResolverStateId: "0x7ac9cef7a5a010823f6a20d1005225fec5301e2e19a1b938aa8845a2666b1393",
      relayerEmitterCap: "0x7b3dd80074dddf3fc83f5b999fd0d9e578df2b14085df99360f7ff80ab9a3328",
    });
  });

  test.each(["Mainnet", "Testnet"] as const)("Sui on %s uses the current relayer", (network) => {
    const { relayerEmitterCap, ptbResolverStateId } = suiExecutorTokenBridgeState(network);
    expect(getExecutorTokenBridgeDestinationAddresses(network, "Sui", EVM_RELAYER)).toEqual({
      dstTransferRecipient: relayerEmitterCap,
      dstExecutionAddress: ptbResolverStateId,
    });
  });

  test.each(["Mainnet", "Testnet"] as const)(
    "the %s contracts list the same relayer",
    (network) => {
      expect(executorTokenBridge.get(network, "Sui")?.relayer).toBe(
        suiExecutorTokenBridgeState(network).relayerPackageId,
      );
    },
  );

  test("new transfers do not name the retired relayer", () => {
    expect(suiExecutorTokenBridgeState("Mainnet").relayerEmitterCap).not.toBe(RETIRED_EMITTER_CAP);
  });

  test("other chains use the relayer address for both", () => {
    expect(getExecutorTokenBridgeDestinationAddresses("Mainnet", "Arbitrum", EVM_RELAYER)).toEqual({
      dstTransferRecipient: EVM_RELAYER,
      dstExecutionAddress: EVM_RELAYER,
    });
  });
});

describe("getSuiTokenBridgeRelayer", () => {
  test.each(["Mainnet", "Testnet"] as const)("finds the current relayer on %s", (network) => {
    const { relayerEmitterCap, relayerPackageId, relayerStateId } =
      suiExecutorTokenBridgeState(network);
    expect(getSuiTokenBridgeRelayer(network, relayerEmitterCap)).toMatchObject({
      relayerPackageId,
      relayerStateId,
    });
  });

  test("finds the retired relayer", () => {
    expect(getSuiTokenBridgeRelayer("Mainnet", RETIRED_EMITTER_CAP)).toMatchObject({
      relayerPackageId: "0x9b68b36399a3cd87680878d72253b3e8fdf82edb8ed74f7ec440b8bddd51f85d",
      relayerStateId: "0x7f777663622c2570ca6168d68caa56403efc6b97cb9cb314939b7f7701136e0d",
    });
  });

  test("throws for an unknown relayer", () => {
    expect(() => getSuiTokenBridgeRelayer("Mainnet", `0x${"11".repeat(32)}`)).toThrow(
      "Unknown Sui Token Bridge relayer",
    );
    expect(() => getSuiTokenBridgeRelayer("Testnet", RETIRED_EMITTER_CAP)).toThrow(
      "Unknown Sui Token Bridge relayer",
    );
    expect(() => getSuiTokenBridgeRelayer("Devnet", RETIRED_EMITTER_CAP)).toThrow(
      "Unknown Sui Token Bridge relayer",
    );
  });
});

test("no Executor Token Bridge destination is paused", () => {
  const paused = networks.flatMap((network) =>
    chains.filter((chain) => isExecutorTokenBridgeDestinationPaused(network, chain)),
  );
  expect(paused).toEqual([]);
});
