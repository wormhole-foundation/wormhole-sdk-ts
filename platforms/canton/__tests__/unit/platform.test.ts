import { readFileSync } from "node:fs";
import { Wormhole, networkPlatformConfigs } from "@wormhole-foundation/sdk-connect";
import { CantonAddress } from "../../src/address.js";
import { CantonChain } from "../../src/chain.js";
import { CORE_PACKAGE_ID, pinnedCorePackageIds, retiringCorePackage } from "../../src/constants.js";
import { GuardianDisclosureSource, StaticDisclosureSource } from "../../src/disclosure.js";
import { CantonLedgerClient } from "../../src/ledger.js";
import { CantonPlatform, cantonPlatformWithOptions } from "../../src/platform.js";
import { activeContractEntry, mockFetch, mockLedger } from "../mocks/ledger.js";
import { readMainPackageIdOfDar } from "../fixtures/damlArchive.js";

// The built wormhole-core DAR, whose main package id CORE_PACKAGE_ID must equal. The DAR is not in
// this repository: the check runs when CANTON_CORE_DAR names a local build.
const CORE_DAR_PATH = process.env["CANTON_CORE_DAR"];
const itWithCoreDar = CORE_DAR_PATH ? it : it.skip;

const OWNER = `alice::1220${"ab".repeat(32)}`;
const ADMIN = `token-admin::1220${"ef".repeat(32)}`;
const cid = (n: number) => `00${n.toString(16).padStart(64, "0")}`;

function configWith(rpc: string, httpHeaders?: Record<string, string>) {
  const base = networkPlatformConfigs("Devnet", "Canton");
  return { Canton: { ...base.Canton!, rpc, ...(httpHeaders ? { httpHeaders } : {}) } };
}

describe("CantonPlatform", () => {
  it("supports the Canton chain only", () => {
    expect(CantonPlatform.isSupportedChain("Canton")).toBe(true);
    expect(CantonPlatform.isSupportedChain("Ethereum")).toBe(false);
  });

  it("has the constants of the base patch", () => {
    const config = networkPlatformConfigs("Mainnet", "Canton").Canton!;
    expect(config.chainId).toBe(75);
    expect(config.nativeTokenDecimals).toBe(10);
    expect(config.rpc).toBe("");
  });

  it("has no default rpc", () => {
    const platform = new CantonPlatform("Mainnet");
    expect(() => platform.getRpc("Canton")).toThrow(/no default/);
  });

  it("builds a ledger client from the rpc and a bearer header", async () => {
    const { fetchFunction, requests } = mockFetch({
      "/v2/state/ledger-end": [{ json: { offset: 12 } }],
    });
    const platform = new CantonPlatform(
      "Devnet",
      configWith("https://participant.test", { Authorization: "Bearer abc" }),
      { fetch: fetchFunction },
    );
    const rpc = platform.getRpc("Canton");
    expect(rpc).toBeInstanceOf(CantonLedgerClient);
    expect(await CantonPlatform.getLatestBlock(rpc)).toBe(12);
    expect(requests[0]!.headers["Authorization"]).toBe("Bearer abc");
  });

  it("prefers the configured token provider", async () => {
    const { fetchFunction, requests } = mockFetch({
      "/v2/state/ledger-end": [{ json: { offset: 1 } }],
    });
    const platform = new CantonPlatform(
      "Devnet",
      configWith("https://participant.test", { Authorization: "Bearer abc" }),
      { fetch: fetchFunction, tokenProvider: async () => "oauth" },
    );
    await CantonPlatform.getLatestFinalizedBlock(platform.getRpc("Canton"));
    expect(requests[0]!.headers["Authorization"]).toBe("Bearer oauth");
  });

  it("gives chains and the disclosure source", () => {
    const source = new StaticDisclosureSource({ core: [] });
    const platform = new CantonPlatform("Devnet", configWith("https://participant.test"), {
      disclosureSource: source,
    });
    expect(platform.getChain("Canton")).toBeInstanceOf(CantonChain);
    expect(platform.disclosureSource()).toBe(source);
    expect(() => new CantonPlatform("Devnet", configWith("https://p")).disclosureSource()).toThrow(
      /No Canton disclosure source is configured and Devnet has no core disclosure service URL/,
    );
    const withUrl = new CantonPlatform("Devnet", configWith("https://p"), {
      coreDisclosureServiceUrl: "https://disclosure.test",
    });
    expect(withUrl.disclosureSource()).toBeInstanceOf(GuardianDisclosureSource);
    expect(withUrl.disclosureSource()).toBe(withUrl.disclosureSource());
  });

  it("hands a configured disclosure source to protocol clients through the connection", () => {
    const source = new StaticDisclosureSource({ core: [] });
    const configured = new CantonPlatform("Devnet", configWith("https://participant.test"), {
      disclosureSource: source,
    });
    expect(configured.getRpc("Canton").disclosureSource).toBe(source);
    const withUrl = new CantonPlatform("Devnet", configWith("https://p"), {
      coreDisclosureServiceUrl: "https://disclosure.test",
    });
    expect(withUrl.getRpc("Canton").disclosureSource).toBe(withUrl.disclosureSource());
    // Without a configured source the connection has none: the client picks the network's.
    expect(
      new CantonPlatform("Devnet", configWith("https://p")).getRpc("Canton").disclosureSource,
    ).toBe(undefined);
  });

  it("hands the configured reading parties to protocol clients through the connection", () => {
    const reader = `reader::1220${"ab".repeat(32)}`;
    const configured = new CantonPlatform("Devnet", configWith("https://participant.test"), {
      readAs: [reader],
    });
    expect(configured.getRpc("Canton").readAs).toEqual([reader]);
    expect(
      new CantonPlatform("Devnet", configWith("https://p")).getRpc("Canton").readAs,
    ).toBeUndefined();
  });

  it("registers with Wormhole", () => {
    const wh = new Wormhole("Devnet", [CantonPlatform], {
      chains: { Canton: { rpc: "https://participant.test" } },
    });
    expect(wh.getChain("Canton").config.rpc).toBe("https://participant.test");
    expect(wh.getPlatform("Canton").utils()._platform).toBe("Canton");
  });

  it("reads the unlocked balance of an instrument in 10^-10 units", async () => {
    const view = (amount: string, lock: unknown = null) => ({
      owner: OWNER,
      instrumentId: { admin: ADMIN, id: "USD" },
      amount,
      lock,
    });
    const event = (n: number, viewValue: unknown) => ({
      contractId: cid(n),
      templateId: `${"34".repeat(32)}:Token.Coin:Coin`,
      interfaceViews: [
        { interfaceId: `${"12".repeat(32)}:Splice.Api.Token.HoldingV1:Holding`, viewValue },
      ],
    });
    const { ledger } = mockLedger({
      "/v2/state/ledger-end": [{ json: { offset: 3 } }],
      "/v2/state/active-contracts": [
        {
          json: [
            activeContractEntry(event(1, view("1.5"))),
            activeContractEntry(event(2, view("0.25"))),
            activeContractEntry(event(3, view("100.0", { holders: [ADMIN] }))),
          ],
        },
      ],
    });
    const balance = await CantonPlatform.getBalance(
      "Devnet",
      "Canton",
      ledger,
      OWNER,
      new CantonAddress(`${ADMIN}/USD`),
    );
    expect(balance).toBe(17_500_000_000n);
    expect(
      await CantonPlatform.getDecimals(
        "Devnet",
        "Canton",
        ledger,
        new CantonAddress(`${ADMIN}/USD`),
      ),
    ).toBe(10);
    expect(await CantonPlatform.getDecimals("Devnet", "Canton", ledger, "native")).toBe(10);
  });

  it("uses the configured decimals of an instrument, rounding the balance down", async () => {
    const view = (amount: string) => ({
      owner: OWNER,
      instrumentId: { admin: ADMIN, id: "NTT" },
      amount,
      lock: null,
    });
    const { fetchFunction } = mockFetch({
      "/v2/state/ledger-end": [{ json: { offset: 3 } }],
      "/v2/state/active-contracts": [
        {
          json: [
            activeContractEntry({
              contractId: cid(1),
              templateId: `${"34".repeat(32)}:Token.Coin:Coin`,
              interfaceViews: [
                {
                  interfaceId: `${"12".repeat(32)}:Splice.Api.Token.HoldingV1:Holding`,
                  viewValue: view("1.123456789"),
                },
              ],
            }),
          ],
        },
      ],
    });
    const platform = new CantonPlatform("Devnet", configWith("https://participant.test"), {
      instrumentDecimals: { [`${ADMIN}/NTT`]: 8 },
      fetch: fetchFunction,
    });
    const ledger = platform.getRpc("Canton");
    const token = new CantonAddress(`${ADMIN}/NTT`);
    expect(await CantonPlatform.getDecimals("Devnet", "Canton", ledger, token)).toBe(8);
    expect(
      await CantonPlatform.getDecimals("Devnet", "Canton", ledger, new CantonAddress(`${ADMIN}/X`)),
    ).toBe(10);
    expect(await CantonPlatform.getBalance("Devnet", "Canton", ledger, OWNER, token)).toBe(
      112_345_678n,
    );
    expect(
      () =>
        new CantonLedgerClient({
          baseUrl: "https://participant.test",
          instrumentDecimals: { [`${ADMIN}/NTT`]: 11 },
        }),
    ).toThrow(/integer from 0 to 10/);
  });

  it("getBalance and getDecimals check the address kinds", async () => {
    const { ledger } = mockLedger({});
    await expect(
      CantonPlatform.getBalance("Devnet", "Canton", ledger, OWNER, new CantonAddress(OWNER)),
    ).rejects.toThrow(/not an instrument/);
    await expect(
      CantonPlatform.getBalance(
        "Devnet",
        "Canton",
        ledger,
        `${ADMIN}/USD`,
        new CantonAddress(`${ADMIN}/USD`),
      ),
    ).rejects.toThrow(/not a party/);
    await expect(
      CantonPlatform.getBalance("Devnet", "Canton", ledger, OWNER, "native"),
    ).rejects.toThrow(/needs the Canton Coin instrument/);
    await expect(
      CantonPlatform.getDecimals("Devnet", "Canton", ledger, new CantonAddress("ab".repeat(32))),
    ).rejects.toThrow(/not an instrument/);
  });

  it("maps synchronizer ids through the native chain ids", async () => {
    expect(() => CantonPlatform.chainFromChainId("global-domain::1220aa::34-0")).toThrow(
      "Unknown Canton synchronizer id global-domain::1220aa",
    );
    const { ledger } = mockLedger({
      "/v2/state/connected-synchronizers": [
        {
          json: {
            connectedSynchronizers: [
              { synchronizerAlias: "global", synchronizerId: "global-domain::1220aa" },
            ],
          },
        },
      ],
    });
    await expect(CantonPlatform.chainFromRpc(ledger)).rejects.toThrow(
      /connected to global-domain::1220aa; expected exactly one known Canton synchronizer, found 0/,
    );
  });

  it("throws a clear error for methods that are not implemented yet", async () => {
    const { ledger } = mockLedger({});
    expect(() => CantonPlatform.nativeTokenId("Devnet", "Canton")).toThrow(
      "CantonPlatform.nativeTokenId is not implemented yet: it needs the Canton Coin instrument",
    );
    expect(() =>
      CantonPlatform.isNativeTokenId("Devnet", "Canton", Wormhole.tokenId("Canton", "native")),
    ).toThrow(/needs the Canton Coin instrument/);
    await expect(CantonPlatform.sendWait("Canton", ledger, [])).rejects.toThrow(
      /needs external-party execution/,
    );
  });

  it("hands the configured core package ids to protocol clients through the connection", () => {
    const ids = { current: "aa".repeat(32) };
    const configured = new CantonPlatform("Mainnet", configWith("https://participant.test"), {
      corePackageIds: ids,
    });
    expect(configured.getRpc("Canton").corePackageIds).toEqual(ids);
    expect(
      new CantonPlatform("Mainnet", configWith("https://p")).getRpc("Canton").corePackageIds,
    ).toBeUndefined();
  });

  it("a platform class with bound options works where only (network, config) is passed", () => {
    const reader = `reader::1220${"ab".repeat(32)}`;
    const source = new StaticDisclosureSource({ core: [] });
    const BoundPlatform = cantonPlatformWithOptions({
      disclosureSource: source,
      readAs: [reader],
      corePackageIds: { current: "aa".repeat(32) },
    });
    expect(BoundPlatform._platform).toBe("Canton");
    expect(BoundPlatform.isSupportedChain("Canton")).toBe(true);
    // The Wormhole class constructs each platform as new Platform(network, config.chains).
    const wh = new Wormhole("Mainnet", [BoundPlatform], {
      chains: { Canton: { rpc: "https://participant.test" } },
    });
    const rpc = (wh.getPlatform("Canton") as CantonPlatform<"Mainnet">).getRpc("Canton");
    expect(rpc.disclosureSource).toBe(source);
    expect(rpc.readAs).toEqual([reader]);
    expect(rpc.corePackageIds).toEqual({ current: "aa".repeat(32) });
    // Options of the constructor override the bound ones.
    const overridden = new BoundPlatform("Mainnet", configWith("https://p"), { readAs: [OWNER] });
    expect(overridden.getRpc("Canton").readAs).toEqual([OWNER]);
    expect(overridden.getRpc("Canton").disclosureSource).toBe(source);
  });

  it("refuses to send a bearer token over plain http, except on Devnet or when allowed", () => {
    const headers = { Authorization: "Bearer abc" };
    expect(() =>
      new CantonPlatform("Mainnet", configWith("http://participant.test", headers)).getRpc(
        "Canton",
      ),
    ).toThrow(/plain http, which would send a credential unencrypted/);
    for (const platform of [
      new CantonPlatform("Devnet", configWith("http://participant.test", headers)),
      new CantonPlatform("Mainnet", configWith("http://participant.test", headers), {
        allowInsecureHttp: true,
      }),
      new CantonPlatform("Mainnet", configWith("http://localhost:7575", headers)),
      // No token: nothing to protect.
      new CantonPlatform("Mainnet", configWith("http://participant.test")),
    ])
      expect(platform.getRpc("Canton").baseUrl.protocol).toBe("http:");
    expect(() =>
      new CantonPlatform("Devnet", configWith("http://participant.test", headers), {
        allowInsecureHttp: false,
      }).getRpc("Canton"),
    ).toThrow(/plain http/);
  });
});

describe("pinned core package ids", () => {
  itWithCoreDar("pins the main package id of the built wormhole-core DAR", () => {
    expect(CORE_PACKAGE_ID).toBe(readMainPackageIdOfDar(readFileSync(CORE_DAR_PATH!)));
  });

  it("refuses to read a package id from bytes that are not a DAR", () => {
    expect(() => readMainPackageIdOfDar(Buffer.alloc(64))).toThrow(
      /no zip end-of-central-directory record/,
    );
  });

  it("knows Devnet (LocalNet) only, and takes an override", () => {
    expect(pinnedCorePackageIds("Devnet")).toEqual([CORE_PACKAGE_ID]);
    expect(() => pinnedCorePackageIds("Mainnet")).toThrow(/No wormhole-core package id/);
    expect(
      pinnedCorePackageIds("Mainnet", { current: "aa".repeat(32), retiring: "bb".repeat(32) }),
    ).toEqual(["aa".repeat(32), "bb".repeat(32)]);
  });

  it("reads the deadline of the retiring package", () => {
    const ids = { current: "aa".repeat(32), retiring: "bb".repeat(32) };
    expect(retiringCorePackage("Devnet")).toBeUndefined();
    expect(retiringCorePackage("Mainnet", ids)).toBeUndefined();
    expect(
      retiringCorePackage("Mainnet", { ...ids, retiringAcceptedBefore: "2026-12-08T12:00:00Z" }),
    ).toEqual({ packageId: "bb".repeat(32), acceptedBefore: new Date("2026-12-08T12:00:00Z") });
    expect(() =>
      retiringCorePackage("Mainnet", {
        current: "aa".repeat(32),
        retiringAcceptedBefore: "2026-12-08T12:00:00Z",
      }),
    ).toThrow(/no retiring package id/);
    expect(() =>
      retiringCorePackage("Mainnet", { ...ids, retiringAcceptedBefore: "soon" }),
    ).toThrow(/not a valid time/);
    expect(() =>
      retiringCorePackage("Mainnet", {
        current: "aa".repeat(32),
        retiring: "aa".repeat(32),
        retiringAcceptedBefore: new Date(),
      }),
    ).toThrow(/is the current one/);
  });
});
