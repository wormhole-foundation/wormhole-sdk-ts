import { describe, expect, test } from "@jest/globals";
import type { Chain, Network } from "@wormhole-foundation/sdk-base";
import type { Address, TokenId } from "@wormhole-foundation/sdk-definitions";
import { UniversalAddress, nativeTokenId } from "@wormhole-foundation/sdk-definitions";
import type { RouteTransferRequest } from "../src/routes/request.js";
import { RouteResolver } from "../src/routes/resolver.js";
import type { RouteConstructor } from "../src/routes/route.js";
import type { TokenDetails } from "../src/routes/token.js";
import { Wormhole } from "../src/wormhole.js";

const WETH = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";
const USDC = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
const SOURCE_TOKEN = "0xD8369C2EDA18dD6518eABb1F85BD60606dEb39Ec";

// minimal native address, so the test does not need a platform package
class TestAddress implements Address {
  constructor(private readonly address: string) {}
  unwrap() {
    return this.address;
  }
  toString() {
    return this.address;
  }
  toNative() {
    return this;
  }
  toUint8Array() {
    return this.toUniversalAddress().toUint8Array();
  }
  toUniversalAddress() {
    return new UniversalAddress(this.address);
  }
}

const token = (chain: Chain, address: string) =>
  ({ chain, address: new TestAddress(address) }) as unknown as TokenId;

function mockRoute(
  name: string,
  destinationTokens: () => Promise<TokenId[]>,
  chains: Chain[] = ["Arbitrum", "Ethereum"],
): RouteConstructor {
  return class {
    static meta = { name };
    static supportedNetworks = (): Network[] => ["Mainnet"];
    static supportedChains = (): Chain[] => chains;
    static supportedDestinationTokens = destinationTokens;
  } as unknown as RouteConstructor;
}

function request(destination: TokenDetails): RouteTransferRequest<"Mainnet"> {
  return {
    fromChain: { chain: "Arbitrum" },
    toChain: { chain: "Ethereum" },
    source: { id: token("Arbitrum", SOURCE_TOKEN), decimals: 18 },
    destination,
  } as unknown as RouteTransferRequest<"Mainnet">;
}

const nativeEth: TokenDetails = {
  id: nativeTokenId("Ethereum"),
  decimals: 18,
  wrapped: token("Ethereum", WETH),
};
const usdc: TokenDetails = { id: token("Ethereum", USDC), decimals: 6 };

async function findRouteNames(routes: RouteConstructor[], destination: TokenDetails) {
  const resolver = new RouteResolver(new Wormhole("Mainnet", []), routes);
  const found = await resolver.findRoutes(request(destination));
  return found.map((route) => (route.constructor as RouteConstructor).meta.name);
}

describe("RouteResolver.findRoutes", () => {
  test("finds a route that returns the native token for a native destination", async () => {
    const route = mockRoute("Native", async () => [nativeTokenId("Ethereum")]);
    expect(await findRouteNames([route], nativeEth)).toEqual(["Native"]);
  });

  test("finds a route that returns the wrapped native token for a native destination", async () => {
    const route = mockRoute("Wrapped", async () => [token("Ethereum", WETH)]);
    expect(await findRouteNames([route], nativeEth)).toEqual(["Wrapped"]);
  });

  test("finds a native route when the wrapped native token is unknown", async () => {
    const route = mockRoute("Native", async () => [nativeTokenId("Ethereum")]);
    const destination = { id: nativeTokenId("Ethereum"), decimals: 18 };
    expect(await findRouteNames([route], destination)).toEqual(["Native"]);
  });

  test("finds a route for a non-native destination token", async () => {
    const route = mockRoute("Usdc", async () => [token("Ethereum", USDC)]);
    expect(await findRouteNames([route], usdc)).toEqual(["Usdc"]);
  });

  test("does not match a different destination token", async () => {
    const routes = [
      mockRoute("Native", async () => [nativeTokenId("Ethereum")]),
      mockRoute("Wrapped", async () => [token("Ethereum", WETH)]),
    ];
    expect(await findRouteNames(routes, usdc)).toEqual([]);
    const route = mockRoute("Usdc", async () => [token("Ethereum", USDC)]);
    expect(await findRouteNames([route], nativeEth)).toEqual([]);
  });

  test("keeps only matching routes, in order, once each", async () => {
    const routes = [
      mockRoute("Empty", async () => []),
      mockRoute("Native", async () => [nativeTokenId("Ethereum"), nativeTokenId("Ethereum")]),
      mockRoute("Throws", async () => {
        throw new Error("no tokens");
      }),
      mockRoute("Wrong chain", async () => [nativeTokenId("Ethereum")], ["Arbitrum", "Base"]),
      mockRoute("Wrapped", async () => [token("Ethereum", USDC), token("Ethereum", WETH)]),
    ];
    expect(await findRouteNames(routes, nativeEth)).toEqual(["Native", "Wrapped"]);
  });
});
