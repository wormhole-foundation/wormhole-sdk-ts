import { describe, expect, test } from "@jest/globals";
import type { WormholeConfigOverrides } from "../src/config.js";
import {
  CONFIG,
  applyChainsConfigConfigOverrides,
  applyWormholeConfigOverrides,
} from "../src/config.js";
import { Wormhole } from "../src/wormhole.js";

const RPC = "https://rpc.override.example";
const API = "https://api.override.example";

// take a deep copy before any test runs, to check CONFIG never changes
const original = structuredClone(CONFIG);

describe("config overrides", () => {
  test("do not change the global CONFIG", () => {
    applyWormholeConfigOverrides("Mainnet", {
      api: API,
      chains: { Ethereum: { rpc: RPC, contracts: { coreBridge: "0x1" } } },
    });
    applyChainsConfigConfigOverrides("Mainnet", "Evm", { Ethereum: { rpc: RPC } });
    new Wormhole("Mainnet", [], { api: API, chains: { Solana: { rpc: RPC } } });

    expect(CONFIG).toEqual(original);
  });

  test("two instances keep their own values", () => {
    const a = new Wormhole("Mainnet", [], { api: API });
    const b = new Wormhole("Mainnet", [], { api: "https://other.example" });
    const c = new Wormhole("Mainnet", []);

    expect(a.config.api).toBe(API);
    expect(b.config.api).toBe("https://other.example");
    expect(c.config.api).toBe(original.Mainnet.api);
  });

  test("a nested chain rpc override does not leak", () => {
    const a = new Wormhole("Mainnet", [], { chains: { Ethereum: { rpc: RPC } } });
    const b = new Wormhole("Mainnet", []);

    expect(a.config.chains.Ethereum!.rpc).toBe(RPC);
    expect(b.config.chains.Ethereum!.rpc).toBe(original.Mainnet.chains.Ethereum!.rpc);

    const evm = applyChainsConfigConfigOverrides("Mainnet", "Evm", { Ethereum: { rpc: RPC } });
    expect(evm.Ethereum!.rpc).toBe(RPC);
    expect(new Wormhole("Mainnet", []).config.chains.Ethereum!.rpc).toBe(
      original.Mainnet.chains.Ethereum!.rpc,
    );
  });

  test("keeps function values", () => {
    const getCapabilities = async () => ({});
    const config = applyWormholeConfigOverrides("Mainnet", {
      executor: { getCapabilities },
    } as WormholeConfigOverrides<"Mainnet">) as any;

    expect(config.executor.getCapabilities).toBe(getCapabilities);
    expect((CONFIG.Mainnet as any).executor).toBeUndefined();
  });

  test("a single instance gets the same config as before", () => {
    const { Ethereum, ...otherChains } = original.Mainnet.chains;
    const wh = new Wormhole("Mainnet", [], {
      api: API,
      chains: { Ethereum: { rpc: RPC, contracts: { coreBridge: "0x1" } } },
    });

    expect(wh.config).toEqual({
      ...original.Mainnet,
      api: API,
      chains: {
        ...otherChains,
        Ethereum: {
          ...Ethereum,
          rpc: RPC,
          contracts: { ...Ethereum!.contracts, coreBridge: "0x1" },
        },
      },
    });
  });

  test("without overrides the base config is returned", () => {
    expect(applyWormholeConfigOverrides("Mainnet")).toBe(CONFIG.Mainnet);
    expect(applyWormholeConfigOverrides("Testnet", {})).toEqual(original.Testnet);
    expect(applyChainsConfigConfigOverrides("Mainnet", "Evm", {})).toEqual(
      applyChainsConfigConfigOverrides("Mainnet", "Evm"),
    );
  });
});
