import type { ChainsConfig, Network } from "@wormhole-foundation/sdk-connect";
import {
  Wormhole,
  createVAA,
  encoding,
  networkPlatformConfigs,
} from "@wormhole-foundation/sdk-connect";
import type {
  CantonUnsignedTransaction,
  DisclosedContract,
  DisclosureSource,
} from "@wormhole-foundation/sdk-canton";
import {
  CORE_PACKAGE_ID,
  CantonLedgerClient,
  CantonLocalSigner,
  CantonPlatform,
  StaticDisclosureSource,
  emitterAddress,
} from "@wormhole-foundation/sdk-canton";
import type { CantonFeeAllocation } from "../../src/coreContracts.js";
import { ExtraArgs } from "../../src/coreContracts.js";
import type { CantonWormholeCoreOptions } from "../../src/core.js";
import { CantonWormholeCore } from "../../src/core.js";
// Registers the protocol, for the test that goes through a Wormhole instance.
import "../../src/index.js";
import type { MockReply } from "../../../../__tests__/mocks/ledger.js";
import { mockFetch } from "../../../../__tests__/mocks/ledger.js";
import {
  SANDBOX_CORE_STATE,
  SANDBOX_EMITTER_ACTIVE_CONTRACTS,
  SANDBOX_EMITTER_REGISTRY,
  SANDBOX_GG,
  SANDBOX_GUARDIAN_ADDRESS,
  SANDBOX_PUBLISHER,
  SANDBOX_PUBLISH_UPDATE,
} from "../../../../__tests__/fixtures/sandbox.js";

const ROGUE = `rogue::1220${"cc".repeat(32)}`;
const OTHER_OWNER = `other-owner::1220${"dd".repeat(32)}`;
const OTHER_PACKAGE = "ab".repeat(32);
const UPDATE_ID = (SANDBOX_PUBLISH_UPDATE as any).update.Transaction.value.updateId as string;

const clone = <T>(value: T): any => JSON.parse(JSON.stringify(value));
const coreState = (): DisclosedContract => clone(SANDBOX_CORE_STATE);
const emitterRegistry = (): DisclosedContract => clone(SANDBOX_EMITTER_REGISTRY);
const withoutPayload = ({ payload: _payload, ...entry }: DisclosedContract) => entry;
const REGISTRY_CONTEXT_CONTRACT = {
  templateId: `${"cd".repeat(32)}:Registry.Rules:Rules`,
  contractId: `00${"a2".repeat(32)}`,
  createdEventBlob: "AAAA",
  synchronizerId: SANDBOX_CORE_STATE.synchronizerId,
};
const FEE_ALLOCATION: CantonFeeAllocation = {
  allocationContractId: `00${"a1".repeat(32)}`,
  extraArgs: new ExtraArgs({
    context: {
      values: { rules: { tag: "AV_ContractId", value: REGISTRY_CONTEXT_CONTRACT.contractId } },
    },
    meta: { values: {} },
  }),
  disclosedContracts: [REGISTRY_CONTEXT_CONTRACT],
};

/** An ACS entry of an Emitter of the publisher (or of overrides.owner), derived from the recorded one */
function emitterEntry(
  emitterId: number,
  overrides: {
    contractId?: string;
    gg?: string;
    owner?: string;
    signatories?: string[];
    address?: string;
  } = {},
) {
  const entry = clone(SANDBOX_EMITTER_ACTIVE_CONTRACTS[0]);
  const created = entry.contractEntry.JsActiveContract.createdEvent;
  const gg = overrides.gg ?? SANDBOX_GG;
  const owner = overrides.owner ?? SANDBOX_PUBLISHER;
  created.contractId = overrides.contractId ?? `00${emitterId.toString(16).padStart(64, "0")}`;
  created.createArgument.guardianGovernance = gg;
  created.createArgument.owner = owner;
  created.createArgument.emitterId = String(emitterId);
  created.createArgument.emitterAddress.value =
    overrides.address ?? encoding.hex.encode(emitterAddress(gg, owner, emitterId).toUint8Array());
  created.signatories = overrides.signatories ?? [gg, owner].sort();
  return entry;
}

function acsReplies(...responses: unknown[][]): Record<string, MockReply[]> {
  return {
    "/v2/state/ledger-end": responses.map(() => ({ json: { offset: 9 } })),
    "/v2/state/active-contracts": responses.map((json) => ({ json })),
  };
}

function setup(
  replies: Record<string, MockReply[]> = {},
  entries: DisclosedContract[] = [coreState(), emitterRegistry()],
  options: CantonWormholeCoreOptions & { coreBridge?: string; network?: Network } = {},
) {
  const { fetchFunction, requests } = mockFetch(replies);
  const ledger = new CantonLedgerClient({
    baseUrl: "https://participant.test",
    fetch: fetchFunction,
  });
  const { coreBridge, network, ...coreOptions } = options;
  const core = CantonWormholeCore.withOptions(
    network ?? "Devnet",
    "Canton",
    ledger,
    { coreBridge: coreBridge ?? SANDBOX_GG },
    { disclosureSource: new StaticDisclosureSource({ core: entries }), ...coreOptions },
  );
  return { core, ledger, requests };
}

async function collect<T>(generator: AsyncGenerator<T>): Promise<T[]> {
  const items: T[] = [];
  for await (const item of generator) items.push(item);
  return items;
}

const exerciseOf = (tx: CantonUnsignedTransaction<Network, "Canton">) =>
  (tx.transaction.commands[0] as any).ExerciseCommand;

describe("construction", () => {
  it("needs the guardianGovernance party and a pinned package", () => {
    const ledger = new CantonLedgerClient({ baseUrl: "https://participant.test" });
    expect(() => new CantonWormholeCore("Devnet", "Canton", ledger, {})).toThrow(
      /No guardianGovernance party \(contracts.coreBridge\)/,
    );
    expect(() => new CantonWormholeCore("Devnet", "Canton", ledger, { coreBridge: "gg" })).toThrow(
      /Invalid Canton party id/,
    );
    expect(
      () => new CantonWormholeCore("Mainnet", "Canton", ledger, { coreBridge: SANDBOX_GG }),
    ).toThrow(/No wormhole-core package id is known for Canton Mainnet/);
    const core = new CantonWormholeCore("Devnet", "Canton", ledger, { coreBridge: SANDBOX_GG });
    expect(core.packageIds).toEqual([CORE_PACKAGE_ID]);
  });

  it("fromRpc takes network, chain and contracts from the one configured chain", async () => {
    const ledger = new CantonLedgerClient({ baseUrl: "https://participant.test" });
    const config = networkPlatformConfigs("Devnet", "Canton");
    const core = await CantonWormholeCore.fromRpc(ledger, {
      Canton: { ...config.Canton!, contracts: { coreBridge: SANDBOX_GG } },
    });
    expect([core.network, core.chain, core.guardianGovernance]).toEqual([
      "Devnet",
      "Canton",
      SANDBOX_GG,
    ]);
    await expect(CantonWormholeCore.fromRpc(ledger, {})).rejects.toThrow(
      /exactly one configured Canton chain, found 0/,
    );
  });

  it("fromRpc ignores the chains of other platforms in the config", async () => {
    const ledger = new CantonLedgerClient({ baseUrl: "https://participant.test" });
    const canton = {
      ...networkPlatformConfigs("Devnet", "Canton").Canton!,
      contracts: { coreBridge: SANDBOX_GG },
    };
    const others = {
      ...networkPlatformConfigs("Devnet", "Evm"),
      ...networkPlatformConfigs("Devnet", "Solana"),
    };
    expect(Object.keys(others).length).toBeGreaterThan(1);
    const core = await CantonWormholeCore.fromRpc(ledger, { ...others, Canton: canton } as never);
    expect([core.chain, core.guardianGovernance]).toEqual(["Canton", SANDBOX_GG]);
    await expect(CantonWormholeCore.fromRpc(ledger, others as never)).rejects.toThrow(
      /exactly one configured Canton chain, found 0/,
    );
  });

  it("serves chain.parseTransaction of a Wormhole instance, read as the platform's readers", async () => {
    const { fetchFunction, requests } = mockFetch({
      "/v2/updates/update-by-id": [{ json: clone(SANDBOX_PUBLISH_UPDATE) }],
    });
    // A Wormhole instance gives the platform the config of every chain of the network.
    class Platform<N extends Network> extends CantonPlatform<N> {
      constructor(network: N, chains?: ChainsConfig<N, "Canton">) {
        super(network, chains, { fetch: fetchFunction, readAs: [SANDBOX_PUBLISHER] });
      }
    }
    const wh = new Wormhole("Devnet", [Platform], {
      chains: {
        Canton: { rpc: "https://participant.test", contracts: { coreBridge: SANDBOX_GG } },
      },
    });
    const ids = await wh.getChain("Canton").parseTransaction(UPDATE_ID);
    expect(ids).toHaveLength(1);
    expect(ids[0]!.emitter.equals(emitterAddress(SANDBOX_GG, SANDBOX_PUBLISHER, 0))).toBe(true);
    const eventFormat = (requests[0]!.body as any).updateFormat.includeTransactions.eventFormat;
    expect(Object.keys(eventFormat.filtersByParty)).toEqual([SANDBOX_PUBLISHER]);
    expect(eventFormat.filtersForAnyParty).toBeUndefined();
  });

  it("takes the disclosure source from the options, the connection, or the network", () => {
    const source: DisclosureSource = new StaticDisclosureSource({ core: [] });
    const ledger = new CantonLedgerClient({
      baseUrl: "https://participant.test",
      disclosureSource: source,
    });
    expect(
      new CantonWormholeCore("Devnet", "Canton", ledger, {
        coreBridge: SANDBOX_GG,
      }).disclosureSource(),
    ).toBe(source);
    const other = new StaticDisclosureSource({ core: [] });
    expect(
      CantonWormholeCore.withOptions(
        "Devnet",
        "Canton",
        ledger,
        { coreBridge: SANDBOX_GG },
        {
          disclosureSource: other,
        },
      ).disclosureSource(),
    ).toBe(other);
    const bare = new CantonLedgerClient({ baseUrl: "https://participant.test" });
    expect(() =>
      new CantonWormholeCore("Devnet", "Canton", bare, {
        coreBridge: SANDBOX_GG,
      }).disclosureSource(),
    ).toThrow(/Devnet has no core disclosure service URL/);
  });
});

describe("pinned package ids of the connection", () => {
  it("uses the ids of the connection where the network has none, as fromRpc needs", async () => {
    const contracts = { coreBridge: SANDBOX_GG };
    const bare = new CantonLedgerClient({ baseUrl: "https://participant.test" });
    expect(() => new CantonWormholeCore("Mainnet", "Canton", bare, contracts)).toThrow(
      /No wormhole-core package id is known for Canton Mainnet/,
    );
    const deadline = "2026-12-08T00:00:00Z";
    const connection = new CantonLedgerClient({
      baseUrl: "https://participant.test",
      corePackageIds: {
        current: OTHER_PACKAGE,
        retiring: CORE_PACKAGE_ID,
        retiringAcceptedBefore: deadline,
      },
    });
    const core = new CantonWormholeCore("Mainnet", "Canton", connection, contracts);
    expect(core.packageIds).toEqual([OTHER_PACKAGE, CORE_PACKAGE_ID]);
    expect(core.retiringPackage).toEqual({
      packageId: CORE_PACKAGE_ID,
      acceptedBefore: new Date(deadline),
    });
    // The client's own option comes first.
    const own = CantonWormholeCore.withOptions("Mainnet", "Canton", connection, contracts, {
      corePackageIds: { current: CORE_PACKAGE_ID },
    });
    expect(own.packageIds).toEqual([CORE_PACKAGE_ID]);
    expect(own.retiringPackage).toBeUndefined();
    // Through the platform, as chain.getWormholeCore() builds it.
    const platform = new CantonPlatform(
      "Mainnet",
      {
        Canton: {
          ...networkPlatformConfigs("Mainnet", "Canton").Canton!,
          rpc: "https://participant.test",
          contracts,
        },
      },
      { corePackageIds: { current: OTHER_PACKAGE } },
    );
    const fromRpc = await CantonWormholeCore.fromRpc(platform.getRpc("Canton"), platform.config);
    expect(fromRpc.packageIds).toEqual([OTHER_PACKAGE]);
  });
});

describe("getters", () => {
  it.each([
    ["a served payload", [coreState(), emitterRegistry()]],
    [
      "the created event blob only",
      [withoutPayload(coreState()), withoutPayload(emitterRegistry())],
    ],
  ])("read fee and guardian set from %s", async (_name, entries) => {
    const { core } = setup({}, entries);
    expect(await core.getMessageFee()).toBe(0n);
    expect(await core.getGuardianSetIndex()).toBe(0);
    expect(await core.getGuardianSet(0)).toEqual({
      index: 0,
      keys: [`0x${SANDBOX_GUARDIAN_ADDRESS}`],
      expiry: 0n,
    });
    await expect(core.getGuardianSet(3)).rejects.toThrow(
      /Guardian set 3 is not stored in the CoreState; stored: 0/,
    );
  });

  it("returns the expiry of a previous set in seconds", async () => {
    const entry = coreState();
    const payload = entry.payload as any;
    const set = payload.guardianSets[0][1];
    payload.guardianSets = [
      ["0", { ...set, expirationTime: "2026-11-25T10:00:00.900Z" }],
      ["1", set],
    ];
    payload.guardianSetIndex = "1";
    const { core } = setup({}, [entry]);
    expect((await core.getGuardianSet(0)).expiry).toBe(
      BigInt(Date.parse("2026-11-25T10:00:00Z") / 1000),
    );
    expect(await core.getGuardianSetIndex()).toBe(1);
  });

  it("rejects a rogue CoreState whose envelope lacks the configured guardianGovernance", async () => {
    for (const entries of [[coreState()], [withoutPayload(coreState())]]) {
      const { core } = setup({}, entries, { coreBridge: ROGUE });
      await expect(core.getMessageFee()).rejects.toThrow(
        new RegExp(`CoreState ${SANDBOX_CORE_STATE.contractId} is not signed by ${ROGUE}`),
      );
    }
  });

  it("rejects a disclosed entry with an unpinned package id", async () => {
    const entry = coreState();
    entry.templateId = entry.templateId.replace(CORE_PACKAGE_ID, OTHER_PACKAGE);
    await expect(setup({}, [entry]).core.getMessageFee()).rejects.toThrow(
      /has package abab.*; pinned: 1c9e2ffa/,
    );
    const pinnedElsewhere = setup({}, [coreState()], {
      corePackageIds: { current: OTHER_PACKAGE },
    });
    await expect(pinnedElsewhere.core.getMessageFee()).rejects.toThrow(/pinned: abab/);
  });

  it("accepts the retiring package id during an upgrade window", async () => {
    const { core } = setup({}, [coreState()], {
      corePackageIds: { current: OTHER_PACKAGE, retiring: CORE_PACKAGE_ID },
    });
    expect(await core.getMessageFee()).toBe(0n);
  });

  it("rejects a served payload that names another guardianGovernance", async () => {
    const entry = coreState();
    (entry.payload as any).guardianGovernance = ROGUE;
    await expect(setup({}, [entry]).core.getMessageFee()).rejects.toThrow(
      /The CoreState payload names guardianGovernance rogue::/,
    );
  });

  it("rejects a source without exactly one entry per role, or with the wrong template", async () => {
    await expect(setup({}, [emitterRegistry()]).core.getMessageFee()).rejects.toThrow(
      /returned 0 CoreState entries; expected one/,
    );
    await expect(setup({}, [coreState(), coreState()]).core.getMessageFee()).rejects.toThrow(
      /returned 2 CoreState entries/,
    );
    const mislabelled = { ...emitterRegistry(), role: "CoreState" };
    await expect(setup({}, [mislabelled]).core.getMessageFee()).rejects.toThrow(
      /has template .*EmitterRegistry, expected Wormhole.Core.State:CoreState/,
    );
    const many = Array.from({ length: 17 }, () => emitterRegistry());
    await expect(setup({}, many).core.getMessageFee()).rejects.toThrow(/at most 16/);
  });
});

describe("emitters", () => {
  it("reads the owner's Emitters under guardianGovernance, sorted by id", async () => {
    const { core, requests } = setup(
      acsReplies([
        emitterEntry(4),
        emitterEntry(1),
        emitterEntry(2, { gg: ROGUE }),
        emitterEntry(3, { signatories: [SANDBOX_PUBLISHER] }),
      ]),
    );
    const emitters = await core.getEmitters(SANDBOX_PUBLISHER);
    expect(emitters.map((emitter) => emitter.emitterId)).toEqual([1n, 4n]);
    expect(emitters[0]!.address.equals(emitterAddress(SANDBOX_GG, SANDBOX_PUBLISHER, 1))).toBe(
      true,
    );
    const filter = (requests[1]!.body as any).eventFormat.filtersByParty[SANDBOX_PUBLISHER];
    expect(filter.cumulative[0].identifierFilter.TemplateFilter.value.templateId).toBe(
      "#wormhole-core:Wormhole.Core.State:Emitter",
    );
  });

  it("rejects an Emitter whose stored address is not the derived one", async () => {
    const { core } = setup(acsReplies([emitterEntry(1, { address: "00".repeat(32) })]));
    await expect(core.getEmitters(SANDBOX_PUBLISHER)).rejects.toThrow(/stores address 0000/);
  });
});

describe("publishMessage", () => {
  it("fails without an emitter: no auto-registration", async () => {
    const { core } = setup(acsReplies([]));
    await expect(collect(core.publishMessage(SANDBOX_PUBLISHER, "hi", 0, 0))).rejects.toThrow(
      /has no Emitter under this guardianGovernance; register one with registerEmitter first/,
    );
  });

  it("builds one command on the only emitter, with the CoreState disclosed", async () => {
    const { core } = setup(acsReplies([emitterEntry(0)]), [withoutPayload(coreState())]);
    const [tx, ...rest] = await collect(core.publishMessage(SANDBOX_PUBLISHER, "hi", 3, 200));
    expect(rest).toHaveLength(0);
    const envelope = tx!.transaction;
    expect(exerciseOf(tx!)).toEqual({
      templateId: "#wormhole-core:Wormhole.Core.State:Emitter",
      contractId: `00${"0".repeat(64)}`,
      choice: "PublishMessage",
      choiceArgument: {
        nonce: "3",
        payload: { tag: "MessagePayload", value: encoding.hex.encode(encoding.bytes.encode("hi")) },
        consistencyLevel: "200",
        coreStateCid: SANDBOX_CORE_STATE.contractId,
        payer: SANDBOX_PUBLISHER,
        feeAllocation: null,
      },
    });
    expect(envelope.actAs).toEqual([SANDBOX_PUBLISHER]);
    expect(envelope.disclosedContracts).toEqual([
      {
        templateId: SANDBOX_CORE_STATE.templateId,
        contractId: SANDBOX_CORE_STATE.contractId,
        createdEventBlob: SANDBOX_CORE_STATE.createdEventBlob,
        synchronizerId: SANDBOX_CORE_STATE.synchronizerId,
      },
    ]);
    expect(envelope.synchronizerId).toBe(SANDBOX_CORE_STATE.synchronizerId);
    expect(envelope.packageIdSelectionPreference).toEqual([CORE_PACKAGE_ID]);
    expect(envelope.commandId).toMatch(/^wormhole-sdk-[0-9a-f]{64}$/);
    expect(tx!.description).toBe("CantonWormholeCore.publishMessage");
    expect(typeof tx!.rebuild).toBe("function");
  });

  it("requires an explicit emitter id among several emitters", async () => {
    const several = [emitterEntry(5), emitterEntry(2)];
    await expect(
      collect(setup(acsReplies(several)).core.publishMessage(SANDBOX_PUBLISHER, "x", 0, 0)),
    ).rejects.toThrow(/has 2 Emitters \(ids 2, 5\); pass the emitterId/);
    const [tx] = await collect(
      setup(acsReplies(several)).core.publishMessage(SANDBOX_PUBLISHER, "x", 0, 0, {
        emitterId: 5n,
        commandId: "my-command",
      }),
    );
    expect(exerciseOf(tx!).contractId).toBe(`00${"5".padStart(64, "0")}`);
    expect(tx!.transaction.commandId).toBe("my-command");
    await expect(
      collect(
        setup(acsReplies(several)).core.publishMessage(SANDBOX_PUBLISHER, "x", 0, 0, {
          emitterId: 9,
        }),
      ),
    ).rejects.toThrow(/has no Emitter with id 9; its emitter ids: 2, 5/);
  });

  it("refuses a fee above zero", async () => {
    const entry = coreState();
    (entry.payload as any).messageFee = "5";
    await expect(
      collect(
        setup(acsReplies([emitterEntry(0)]), [entry]).core.publishMessage(
          SANDBOX_PUBLISHER,
          "x",
          0,
          0,
        ),
      ),
    ).rejects.toThrow(/The message fee is 5 .* only a zero fee$/);
  });

  it("refuses an emitter on another synchronizer than the CoreState", async () => {
    const entry = emitterEntry(0);
    entry.contractEntry.JsActiveContract.synchronizerId = "other::1220aa";
    await expect(
      collect(setup(acsReplies([entry])).core.publishMessage(SANDBOX_PUBLISHER, "x", 0, 0)),
    ).rejects.toThrow(/is on synchronizer other::1220aa, the CoreState on synchronizer-1::/);
  });

  it("rejects a sender that is not a party", async () => {
    await expect(
      collect(setup().core.publishMessage("ab".repeat(32) as any, "x", 0, 0)),
    ).rejects.toThrow(/is not a party/);
  });

  it("rebuilds with a fresh Emitter after an inactive-contract rejection", async () => {
    const submitted = {
      transaction: { updateId: UPDATE_ID, commandId: "c", events: [] },
    };
    const replies = {
      ...acsReplies([emitterEntry(0)], [emitterEntry(0, { contractId: `00${"ee".repeat(32)}` })]),
      "/v2/commands/submit-and-wait-for-transaction": [
        {
          status: 404,
          json: { code: "CONTRACT_NOT_FOUND", cause: "Contract could not be found with id 00..." },
        },
        { json: submitted },
      ],
    };
    const { core, ledger, requests } = setup(replies);
    const txs = await collect(core.publishMessage(SANDBOX_PUBLISHER, "x", 0, 0));
    const signer = new CantonLocalSigner<Network, "Canton">("Canton", ledger, SANDBOX_PUBLISHER, {
      userId: "sdk-test",
    });
    expect(await signer.signAndSend(txs)).toEqual([UPDATE_ID]);
    const submits = requests.filter((request) => request.path.endsWith("for-transaction"));
    expect(submits).toHaveLength(2);
    const [first, second] = submits.map((request) => (request.body as any).commands);
    expect(first.commands[0].ExerciseCommand.contractId).toBe(`00${"0".repeat(64)}`);
    expect(second.commands[0].ExerciseCommand.contractId).toBe(`00${"ee".repeat(32)}`);
    expect(second.commandId).toBe(first.commandId);
    expect(second.userId).toBe("sdk-test");
  });
});

describe("registerEmitter", () => {
  it("exercises RegisterEmitter with the CoreState, the registry and the fee contracts disclosed", async () => {
    const { core } = setup({}, [coreState(), withoutPayload(emitterRegistry())]);
    const [tx] = await collect(core.registerEmitter(SANDBOX_PUBLISHER, FEE_ALLOCATION));
    expect(exerciseOf(tx!)).toEqual({
      templateId: "#wormhole-core:Wormhole.Core.State:EmitterRegistry",
      contractId: SANDBOX_EMITTER_REGISTRY.contractId,
      choice: "RegisterEmitter",
      choiceArgument: {
        requester: SANDBOX_PUBLISHER,
        payer: SANDBOX_PUBLISHER,
        coreStateCid: SANDBOX_CORE_STATE.contractId,
        feeAllocation: {
          _1: FEE_ALLOCATION.allocationContractId,
          _2: FEE_ALLOCATION.extraArgs.toJson(),
        },
        expectedGuardianGovernance: SANDBOX_GG,
      },
    });
    expect(tx!.transaction.actAs).toEqual([SANDBOX_PUBLISHER]);
    expect(tx!.transaction.disclosedContracts.map((entry) => entry.contractId)).toEqual([
      SANDBOX_EMITTER_REGISTRY.contractId,
      SANDBOX_CORE_STATE.contractId,
      REGISTRY_CONTEXT_CONTRACT.contractId,
    ]);
    expect(tx!.transaction.synchronizerId).toBe(SANDBOX_EMITTER_REGISTRY.synchronizerId);
  });

  it("takes a fee allocation without registry contracts to disclose", async () => {
    const { disclosedContracts: _disclosed, ...allocation } = FEE_ALLOCATION;
    const [tx] = await collect(setup().core.registerEmitter(SANDBOX_PUBLISHER, allocation));
    expect(tx!.transaction.disclosedContracts.map((entry) => entry.contractId)).toEqual([
      SANDBOX_EMITTER_REGISTRY.contractId,
      SANDBOX_CORE_STATE.contractId,
    ]);
  });

  it("refuses a rogue registry", async () => {
    await expect(
      collect(
        setup({}, [coreState(), emitterRegistry()], { coreBridge: ROGUE }).core.registerEmitter(
          SANDBOX_PUBLISHER,
          FEE_ALLOCATION,
        ),
      ),
    ).rejects.toThrow(/is not signed by rogue::/);
  });

  it("refuses contracts on another synchronizer than the EmitterRegistry", async () => {
    const movedCoreState = coreState();
    movedCoreState.synchronizerId = "other::1220aa";
    await expect(
      collect(
        setup({}, [movedCoreState, emitterRegistry()]).core.registerEmitter(
          SANDBOX_PUBLISHER,
          FEE_ALLOCATION,
        ),
      ),
    ).rejects.toThrow(
      /The CoreState is on synchronizer other::1220aa, the EmitterRegistry on synchronizer-1::/,
    );
    await expect(
      collect(
        setup().core.registerEmitter(SANDBOX_PUBLISHER, {
          ...FEE_ALLOCATION,
          disclosedContracts: [{ ...REGISTRY_CONTEXT_CONTRACT, synchronizerId: "other::1220aa" }],
        }),
      ),
    ).rejects.toThrow(
      /Fee contract 00a2a2.* is on synchronizer other::1220aa, the EmitterRegistry on synchronizer-1::/,
    );
  });

  it("refuses a malformed fee allocation before any read", async () => {
    const { core, requests } = setup();
    await expect(
      collect(
        core.registerEmitter(SANDBOX_PUBLISHER, {
          ...FEE_ALLOCATION,
          extraArgs: { context: { values: {} } } as any,
        }),
      ),
    ).rejects.toThrow(/extraArgs must be an ExtraArgs/);
    expect(requests).toHaveLength(0);
  });

  it("refuses guardianGovernance as the requester before any read", async () => {
    let disclosureReads = 0;
    const countingSource: DisclosureSource = {
      core: async () => {
        disclosureReads += 1;
        return [coreState(), emitterRegistry()];
      },
    };
    const { core, requests } = setup({}, [], { disclosureSource: countingSource });
    await expect(collect(core.registerEmitter(SANDBOX_GG, FEE_ALLOCATION))).rejects.toThrow(
      new RegExp(
        `^The requester ${SANDBOX_GG} is guardianGovernance; guardianGovernance cannot register an Emitter$`,
      ),
    );
    expect(disclosureReads).toBe(0);
    expect(requests).toHaveLength(0);
    const [tx] = await collect(core.registerEmitter(SANDBOX_PUBLISHER, FEE_ALLOCATION));
    expect(tx!.transaction.actAs).toEqual([SANDBOX_PUBLISHER]);
    expect(disclosureReads).toBe(2);
  });

  it("discloses a contract once when the fee allocation discloses a core contract too", async () => {
    const [tx] = await collect(
      setup().core.registerEmitter(SANDBOX_PUBLISHER, {
        ...FEE_ALLOCATION,
        disclosedContracts: [
          REGISTRY_CONTEXT_CONTRACT,
          withoutPayload(coreState()),
          REGISTRY_CONTEXT_CONTRACT,
        ],
      }),
    );
    expect(tx!.transaction.disclosedContracts.map((entry) => entry.contractId)).toEqual([
      SANDBOX_EMITTER_REGISTRY.contractId,
      SANDBOX_CORE_STATE.contractId,
      REGISTRY_CONTEXT_CONTRACT.contractId,
    ]);
  });

  const conflictingDisclosures: Array<[string, Record<string, string>, RegExp]> = [
    [
      "another created event blob",
      { createdEventBlob: "BBBB" },
      /Contract 00[0-9a-f]+ is disclosed twice with different createdEventBlob/,
    ],
    [
      "another template id",
      { templateId: `${"cd".repeat(32)}:Registry.Rules:Other` },
      /Contract 00[0-9a-f]+ is disclosed twice with different templateId/,
    ],
  ];
  it.each(conflictingDisclosures)(
    "refuses one contract id disclosed twice with %s",
    async (_name, override, pattern) => {
      await expect(
        collect(
          setup().core.registerEmitter(SANDBOX_PUBLISHER, {
            ...FEE_ALLOCATION,
            disclosedContracts: [
              REGISTRY_CONTEXT_CONTRACT,
              { ...REGISTRY_CONTEXT_CONTRACT, ...override },
            ],
          }),
        ),
      ).rejects.toThrow(pattern);
    },
  );
});

describe("retireEmitter", () => {
  it("exercises RetireEmitter on the named emitter with its derived address, nothing disclosed", async () => {
    const { core } = setup(acsReplies([emitterEntry(2), emitterEntry(7)]));
    const [tx, ...rest] = await collect(core.retireEmitter(SANDBOX_PUBLISHER, 7n));
    expect(rest).toHaveLength(0);
    const envelope = tx!.transaction;
    expect(exerciseOf(tx!)).toEqual({
      templateId: "#wormhole-core:Wormhole.Core.State:Emitter",
      contractId: `00${"7".padStart(64, "0")}`,
      choice: "RetireEmitter",
      choiceArgument: {
        emitterAddressToRetire: {
          tag: "EmitterAddress",
          value: encoding.hex.encode(
            emitterAddress(SANDBOX_GG, SANDBOX_PUBLISHER, 7).toUint8Array(),
          ),
        },
      },
    });
    expect(envelope.actAs).toEqual([SANDBOX_PUBLISHER]);
    expect(envelope.disclosedContracts).toEqual([]);
    expect(envelope.synchronizerId).toBe(
      SANDBOX_EMITTER_ACTIVE_CONTRACTS[0]!.contractEntry.JsActiveContract.synchronizerId,
    );
    expect(envelope.packageIdSelectionPreference).toEqual([CORE_PACKAGE_ID]);
    expect(tx!.description).toBe("CantonWormholeCore.retireEmitter");
    expect(typeof tx!.rebuild).toBe("function");
  });

  it.each([
    ["an unknown emitter id", [emitterEntry(2)], 9, /has no Emitter with id 9; its emitter ids: 2/],
    ["no emitter at all", [], 0, /has no Emitter with id 0; its emitter ids: none/],
    [
      "an emitter under another guardianGovernance",
      [emitterEntry(3, { gg: ROGUE })],
      3,
      /has no Emitter with id 3; its emitter ids: none/,
    ],
    [
      "an emitter of another owner",
      [emitterEntry(2), emitterEntry(4, { owner: OTHER_OWNER })],
      4,
      /has no Emitter with id 4; its emitter ids: 2$/,
    ],
  ])("refuses %s", async (_name, entries, emitterId, pattern) => {
    await expect(
      collect(setup(acsReplies(entries)).core.retireEmitter(SANDBOX_PUBLISHER, emitterId)),
    ).rejects.toThrow(pattern);
  });

  it("refuses guardianGovernance as the owner before any read", async () => {
    const { core, requests } = setup();
    await expect(collect(core.retireEmitter(SANDBOX_GG, 0))).rejects.toThrow(
      new RegExp(
        `^The owner ${SANDBOX_GG} is guardianGovernance; guardianGovernance cannot retire an Emitter$`,
      ),
    );
    expect(requests).toHaveLength(0);
  });

  it("rejects an owner that is not a party", async () => {
    await expect(collect(setup().core.retireEmitter("ab".repeat(32) as any, 0))).rejects.toThrow(
      /is not a party/,
    );
  });

  it("rebuilds with a fresh Emitter after an inactive-contract rejection", async () => {
    const { core } = setup(
      acsReplies([emitterEntry(1)], [emitterEntry(1, { contractId: `00${"ee".repeat(32)}` })]),
    );
    const [tx] = await collect(core.retireEmitter(SANDBOX_PUBLISHER, 1));
    expect(exerciseOf(tx!).contractId).toBe(`00${"1".padStart(64, "0")}`);
    const rebuilt = await tx!.rebuild!();
    expect((rebuilt.commands[0] as any).ExerciseCommand.contractId).toBe(`00${"ee".repeat(32)}`);
  });
});

describe("verifyMessage", () => {
  it("exercises ParseAndVerifyVAA with the sender as verifier", async () => {
    const vaa = createVAA("Uint8Array", {
      guardianSet: 0,
      timestamp: 1,
      nonce: 2,
      emitterChain: "Canton",
      emitterAddress: emitterAddress(SANDBOX_GG, SANDBOX_PUBLISHER, 0),
      sequence: 3n,
      consistencyLevel: 0,
      signatures: [],
      payload: new Uint8Array([1, 2]),
    });
    const [tx] = await collect(setup().core.verifyMessage(SANDBOX_PUBLISHER, vaa));
    const exercise = exerciseOf(tx!);
    expect(exercise.templateId).toBe("#wormhole-core:Wormhole.Core.State:CoreState");
    expect(exercise.contractId).toBe(SANDBOX_CORE_STATE.contractId);
    expect(exercise.choice).toBe("ParseAndVerifyVAA");
    expect(exercise.choiceArgument.verifier).toBe(SANDBOX_PUBLISHER);
    expect(exercise.choiceArgument.encodedVAA.tag).toBe("EncodedVaa");
    expect(exercise.choiceArgument.encodedVAA.value).toMatch(/^01000000000000000001/);

    // The choice is nonconsuming, so a second verification is the same command content. Each
    // call has its own command id, or the participant would reject the second as a duplicate.
    const { core } = setup();
    const [first] = await collect(core.verifyMessage(SANDBOX_PUBLISHER, vaa));
    const [second] = await collect(core.verifyMessage(SANDBOX_PUBLISHER, vaa));
    expect(second!.transaction.commands).toEqual(first!.transaction.commands);
    expect(second!.transaction.commandId).not.toBe(first!.transaction.commandId);
    // A rebuild of one call keeps its id; a caller's id is used as given.
    expect((await first!.rebuild!()).commandId).toBe(first!.transaction.commandId);
    const [named] = await collect(
      core.verifyMessage(SANDBOX_PUBLISHER, vaa, { commandId: "verify-1" }),
    );
    expect(named!.transaction.commandId).toBe("verify-1");
  });
});

describe("parseTransaction and parseMessages", () => {
  const update = () => clone(SANDBOX_PUBLISH_UPDATE);
  const replyWith = (json: unknown) => ({ "/v2/updates/update-by-id": [{ json }] });

  it("finds the recorded publish and derives the emitter as the watcher does", async () => {
    const { core, requests } = setup(replyWith(update()));
    const ids = await core.parseTransaction(UPDATE_ID, SANDBOX_PUBLISHER);
    expect(ids).toHaveLength(1);
    expect(ids[0]!.chain).toBe("Canton");
    expect(ids[0]!.sequence).toBe(0n);
    expect(ids[0]!.emitter.equals(emitterAddress(SANDBOX_GG, SANDBOX_PUBLISHER, 0))).toBe(true);
    const eventFormat = (requests[0]!.body as any).updateFormat.includeTransactions.eventFormat;
    expect(Object.keys(eventFormat.filtersByParty)).toEqual([SANDBOX_PUBLISHER]);
  });

  it("reads as the configured readers, else as any party", async () => {
    const configured = setup(replyWith(update()), undefined, { readAs: [SANDBOX_GG] });
    await configured.core.parseTransaction(UPDATE_ID);
    expect(
      Object.keys(
        (configured.requests[0]!.body as any).updateFormat.includeTransactions.eventFormat
          .filtersByParty,
      ),
    ).toEqual([SANDBOX_GG]);
    // The readers of the connection (CantonPlatformOptions.readAs) come after the client's own.
    const { fetchFunction, requests } = mockFetch({
      "/v2/updates/update-by-id": [{ json: update() }, { json: update() }],
    });
    const connection = new CantonLedgerClient({
      baseUrl: "https://participant.test",
      fetch: fetchFunction,
      readAs: [SANDBOX_PUBLISHER],
    });
    const source = new StaticDisclosureSource({ core: [coreState(), emitterRegistry()] });
    const contracts = { coreBridge: SANDBOX_GG };
    await new CantonWormholeCore("Devnet", "Canton", connection, contracts).parseTransaction(
      UPDATE_ID,
    );
    await CantonWormholeCore.withOptions("Devnet", "Canton", connection, contracts, {
      disclosureSource: source,
      readAs: [SANDBOX_GG],
    }).parseTransaction(UPDATE_ID);
    expect(
      requests.map((request) =>
        Object.keys(
          (request.body as any).updateFormat.includeTransactions.eventFormat.filtersByParty,
        ),
      ),
    ).toEqual([[SANDBOX_PUBLISHER], [SANDBOX_GG]]);
    const anyParty = setup(replyWith(update()));
    await anyParty.core.parseTransaction(UPDATE_ID);
    expect(
      (anyParty.requests[0]!.body as any).updateFormat.includeTransactions.eventFormat
        .filtersForAnyParty,
    ).toBeDefined();
  });

  it("finds PublishMessage exercises nested in other choices", async () => {
    const recorded = update();
    const transaction = recorded.update.Transaction.value;
    const publish = transaction.events[0].ExercisedEvent;
    const second = clone(publish);
    second.nodeId = 7;
    second.exerciseResult._2.sequence = "1";
    second.exerciseResult._2.emitterId = "3";
    transaction.events = [
      {
        ExercisedEvent: {
          ...clone(publish),
          nodeId: 0,
          lastDescendantNodeId: 9,
          templateId: `${"cd".repeat(32)}:Wormhole.Ntt.Manager:NttManager`,
          choice: "Transfer",
          consuming: false,
          exerciseResult: { sequence: "0" },
        },
      },
      { ExercisedEvent: { ...publish, nodeId: 1, lastDescendantNodeId: 4 } },
      ...transaction.events.slice(1),
      { ExercisedEvent: second },
    ];
    const ids = await setup(replyWith(recorded)).core.parseTransaction(
      UPDATE_ID,
      SANDBOX_PUBLISHER,
    );
    expect(ids.map((id) => id.sequence)).toEqual([0n, 1n]);
    expect(ids[1]!.emitter.equals(emitterAddress(SANDBOX_GG, SANDBOX_PUBLISHER, 3))).toBe(true);
  });

  it("drops a message whose registrar is not guardianGovernance, as the watcher does", async () => {
    const rogueOnly = update();
    rogueOnly.update.Transaction.value.events[0].ExercisedEvent.exerciseResult._2.registrar = ROGUE;
    await expect(
      setup(replyWith(rogueOnly)).core.parseTransaction(UPDATE_ID, SANDBOX_PUBLISHER),
    ).rejects.toThrow(
      /1 PublishMessage exercise\(s\) that the guardians drop: node 0 has registrar rogue::/,
    );

    const mixed = update();
    const events = mixed.update.Transaction.value.events;
    const rogue = clone(events[0]);
    rogue.ExercisedEvent.exerciseResult._2.registrar = ROGUE;
    events.push(rogue);
    const ids = await setup(replyWith(mixed)).core.parseTransaction(UPDATE_ID, SANDBOX_PUBLISHER);
    expect(ids).toHaveLength(1);
  });

  it("drops a publish of an unpinned package or a non-consuming exercise", async () => {
    const unpinned = update();
    const exercised = unpinned.update.Transaction.value.events[0].ExercisedEvent;
    exercised.templateId = exercised.templateId.replace(CORE_PACKAGE_ID, OTHER_PACKAGE);
    await expect(
      setup(replyWith(unpinned)).core.parseTransaction(UPDATE_ID, SANDBOX_PUBLISHER),
    ).rejects.toThrow(/executes package abab.*, which is not pinned/);
    const nonConsuming = update();
    nonConsuming.update.Transaction.value.events[0].ExercisedEvent.consuming = false;
    await expect(
      setup(replyWith(nonConsuming)).core.parseTransaction(UPDATE_ID, SANDBOX_PUBLISHER),
    ).rejects.toThrow(/is not a consuming exercise/);
  });

  it("counts a publish of the retiring package only before its deadline", async () => {
    // The recorded transaction has record time 2026-12-07T16:26:52.115703Z.
    const retiring = (retiringAcceptedBefore?: string | Date) => ({
      corePackageIds: {
        current: OTHER_PACKAGE,
        retiring: CORE_PACKAGE_ID,
        ...(retiringAcceptedBefore !== undefined ? { retiringAcceptedBefore } : {}),
      },
    });
    const parse = (options: CantonWormholeCoreOptions, json: unknown = update()) =>
      setup(replyWith(json), undefined, options).core.parseTransaction(
        UPDATE_ID,
        SANDBOX_PUBLISHER,
      );
    expect(await parse(retiring("2026-12-07T16:26:53Z"))).toHaveLength(1);
    expect(await parse(retiring(new Date("2026-12-07T16:26:52.116Z")))).toHaveLength(1);
    // The deadline is exclusive, and a record time in the deadline's millisecond is refused.
    await expect(parse(retiring("2026-12-07T16:26:52.115Z"))).rejects.toThrow(
      /executes the retiring package 1c9e2ffa.*: the record time 2026-12-07T16:26:52.115703Z is not before the deadline 2026-12-07T16:26:52.115Z/,
    );
    await expect(parse(retiring("2026-12-01T00:00:00Z"))).rejects.toThrow(
      /is not before the deadline/,
    );
    // As the watcher does: no record time, no publish under the retiring package.
    const withoutRecordTime = update();
    delete withoutRecordTime.update.Transaction.value.recordTime;
    await expect(parse(retiring("2026-12-08T00:00:00Z"), withoutRecordTime)).rejects.toThrow(
      /the transaction has no record time/,
    );
    // Without a configured deadline the SDK cannot tell: the publish counts.
    expect(await parse(retiring(), withoutRecordTime)).toHaveLength(1);
    // The deadline does not apply to the current package.
    expect(
      await parse({
        corePackageIds: {
          current: CORE_PACKAGE_ID,
          retiring: OTHER_PACKAGE,
          retiringAcceptedBefore: "2026-12-01T00:00:00Z",
        },
      }),
    ).toHaveLength(1);
  });

  it("returns no message for a transaction without a publish", async () => {
    const none = update();
    none.update.Transaction.value.events = none.update.Transaction.value.events.slice(1);
    expect(
      await setup(replyWith(none)).core.parseTransaction(UPDATE_ID, SANDBOX_PUBLISHER),
    ).toEqual([]);
  });

  it("rejects an id that is not an update id", async () => {
    await expect(setup().core.parseTransaction("0xabc")).rejects.toThrow(/is an update id/);
  });

  it("builds unsigned VAAs with the effective time and the current guardian set", async () => {
    const recorded = update();
    const [vaa] = await setup(replyWith(recorded)).core.parseMessages(UPDATE_ID, SANDBOX_PUBLISHER);
    expect(vaa!.timestamp).toBe(
      Math.floor(Date.parse(recorded.update.Transaction.value.effectiveAt) / 1000),
    );
    expect(vaa!.guardianSet).toBe(0);
    expect(vaa!.emitterChain).toBe("Canton");
    expect(vaa!.nonce).toBe(7);
    expect(vaa!.consistencyLevel).toBe(1);
    expect(vaa!.sequence).toBe(0n);
    expect(vaa!.signatures).toEqual([]);
    expect(encoding.bytes.decode(vaa!.payload)).toBe("canton sdk integration");
  });
});
