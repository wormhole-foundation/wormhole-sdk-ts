import type { LfType } from "@wormhole-foundation/sdk-canton";
import {
  createArgumentToJson,
  lfType,
  readCreatedEventBlob,
} from "@wormhole-foundation/sdk-canton";
import {
  CORE_STATE_LAYOUT,
  EMITTER_REGISTRY_LAYOUT,
  ExtraArgs,
  decodeCoreState,
  decodeEmitter,
  decodeEmitterRegistry,
  decodePublishMessageResult,
  claimReplayRootArgument,
  feeAllocationArgument,
  parseAndVerifyVaaArgument,
  publishMessageArgument,
  registerEmitterArgument,
} from "../../src/coreContracts.js";
import {
  SANDBOX_CORE_STATE,
  SANDBOX_EMITTER_ACTIVE_CONTRACTS,
  SANDBOX_EMITTER_REGISTRY,
  SANDBOX_FEE,
  SANDBOX_GG,
  SANDBOX_GUARDIAN_ADDRESS,
  SANDBOX_PUBLISHER,
  SANDBOX_PUBLISH_UPDATE,
} from "../../../../__tests__/fixtures/sandbox.js";

const blobArgument = (blob: string) => readCreatedEventBlob(blob).createArgument;
const EMPTY_EXTRA_ARGS_JSON = { context: { values: {} }, meta: { values: {} } };
const FEE_ALLOCATION = {
  allocationContractId: `00${"a1".repeat(32)}`,
  extraArgs: new ExtraArgs(EMPTY_EXTRA_ARGS_JSON),
};
const ENCODED_FEE_ALLOCATION = {
  _1: FEE_ALLOCATION.allocationContractId,
  _2: EMPTY_EXTRA_ARGS_JSON,
};
const clone = <T>(value: T): any => JSON.parse(JSON.stringify(value));

describe("record layouts against recorded blobs", () => {
  it("reads the CoreState blob as the JSON Ledger API serves its payload", () => {
    const fromBlob = createArgumentToJson(
      blobArgument(SANDBOX_CORE_STATE.createdEventBlob),
      CORE_STATE_LAYOUT,
    );
    // The JSON Ledger API omits the trailing None fields; the reader sets them to null.
    const payload = clone(SANDBOX_CORE_STATE.payload);
    payload.guardianSets[0][1].expirationTime = null;
    expect(fromBlob).toEqual(payload);
    expect(decodeCoreState(fromBlob)).toEqual(decodeCoreState(SANDBOX_CORE_STATE.payload));
  });

  it("decodes the recorded CoreState", () => {
    const state = decodeCoreState(SANDBOX_CORE_STATE.payload);
    expect(state).toEqual({
      guardianGovernance: SANDBOX_GG,
      chainId: 75n,
      guardianSetIndex: 0,
      guardianSets: new Map([[0, { addresses: [SANDBOX_GUARDIAN_ADDRESS] }]]),
      messageFee: 0n,
      feeRecipient: SANDBOX_FEE,
    });
  });

  const governanceTimestamps: Array<[string, string | undefined, number | undefined]> = [
    ["absent before the first SetMessageFee", undefined, undefined],
    ["zero", "0", 0],
    ["the maximum VAA timestamp", "4294967295", 4294967295],
  ];
  it.each(governanceTimestamps)(
    "decodes a message fee governance timestamp that is %s",
    (_name, encoded, expected) => {
      const payload = clone(SANDBOX_CORE_STATE.payload);
      if (encoded !== undefined) payload.messageFeeGovernanceTimestampSeconds = encoded;
      const state = decodeCoreState(payload);
      expect(state.messageFeeGovernanceTimestampSeconds).toBe(expected);
      expect("messageFeeGovernanceTimestampSeconds" in state).toBe(expected !== undefined);
    },
  );

  const malformedGovernanceTimestamps: Array<[string, string, RegExp]> = [
    [
      "above the maximum VAA timestamp",
      "4294967296",
      /messageFeeGovernanceTimestampSeconds: expected 0 to 4294967295, got 4294967296/,
    ],
    ["negative", "-1", /messageFeeGovernanceTimestampSeconds: expected 0 to 4294967295, got -1/],
  ];
  it.each(malformedGovernanceTimestamps)(
    "rejects a message fee governance timestamp that is %s",
    (_name, encoded, pattern) => {
      const payload = clone(SANDBOX_CORE_STATE.payload);
      payload.messageFeeGovernanceTimestampSeconds = encoded;
      expect(() => decodeCoreState(payload)).toThrow(pattern);
    },
  );

  it("reads the EmitterRegistry blob as its payload", () => {
    const fromBlob = createArgumentToJson(
      blobArgument(SANDBOX_EMITTER_REGISTRY.createdEventBlob),
      EMITTER_REGISTRY_LAYOUT,
    );
    expect(fromBlob).toEqual(SANDBOX_EMITTER_REGISTRY.payload);
    expect(decodeEmitterRegistry(fromBlob)).toEqual({
      guardianGovernance: SANDBOX_GG,
      registrationFee: 1n,
      nextId: 0n,
    });
  });

  it("rejects a registration fee outside minimumRegistrationFee .. maxOnboardingFee", () => {
    const payload = clone(SANDBOX_EMITTER_REGISTRY.payload);
    payload.registrationFee = "0";
    expect(() => decodeEmitterRegistry(payload)).toThrow(
      /registrationFee: expected 1 to 10000000000000000, got 0/,
    );
    payload.registrationFee = "10000000000000001";
    expect(() => decodeEmitterRegistry(payload)).toThrow(/registrationFee: expected 1 to/);
    payload.registrationFee = "10000000000000000";
    expect(decodeEmitterRegistry(payload).registrationFee).toBe(10000000000000000n);
  });

  // A layout that disagrees with the Daml source must fail, never shift fields.
  const fields = (CORE_STATE_LAYOUT as Extract<LfType, { kind: "record" }>).fields;
  const variants: Array<[string, LfType, RegExp]> = [
    [
      "a layout that lacks the last stored field",
      lfType.record("CoreState", fields.slice(0, 10)),
      /CoreState has 10 fields, found 11/,
    ],
    [
      "a layout with two fields swapped",
      lfType.record("CoreState", [fields[1]!, fields[0]!, ...fields.slice(2)]),
      /CoreState.chainId: expected an Int, found party/,
    ],
    [
      "a layout with a field inserted",
      lfType.record("CoreState", [fields[0]!, ["extra", lfType.int64], ...fields.slice(1)]),
      /CoreState.governanceChainId: expected an Int, found variant/,
    ],
    [
      "the wormhole-core 0.12.4 layout, without messageFeeGovernanceTimestampSeconds",
      lfType.record(
        "CoreState",
        fields.filter(([name]) => name !== "messageFeeGovernanceTimestampSeconds"),
      ),
      /CoreState has 10 fields, found 11/,
    ],
    [
      "the wormhole-core 0.12.6 layout, with the bounded governance digest map",
      lfType.record("CoreState", [
        ...fields.slice(0, 10),
        ["consumedGovernance", lfType.map(lfType.bytes("VaaDigest"), lfType.int64)],
        ["evictedGovernanceMaxTimestampSeconds", lfType.optional(lfType.int64)],
      ]),
      /CoreState.consumedGovernance: expected/,
    ],
    [
      "a layout with a mandatory field the blob does not have",
      lfType.record("CoreState", [...fields.slice(0, 11), ["required", lfType.int64]]),
      /field required is missing and only trailing Optional fields may be omitted/,
    ],
  ];
  it.each(variants)("fails closed on %s", (_name, layout, pattern) => {
    expect(() =>
      createArgumentToJson(blobArgument(SANDBOX_CORE_STATE.createdEventBlob), layout),
    ).toThrow(pattern);
  });
});

describe("payload decoders", () => {
  const state = () => clone(SANDBOX_CORE_STATE.payload);

  it("rejects a CoreState without its current guardian set", () => {
    const payload = state();
    payload.guardianSetIndex = "1";
    expect(() => decodeCoreState(payload)).toThrow(/current guardian set 1 is not stored/);
  });

  it("rejects out-of-range CoreState fields", () => {
    const negativeFee = state();
    negativeFee.messageFee = "-1";
    expect(() => decodeCoreState(negativeFee)).toThrow(/messageFee: expected 0 to/);
    const noMembers = state();
    noMembers.guardianSets[0][1].members = [];
    expect(() => decodeCoreState(noMembers)).toThrow(/expected 1 to 255 members, got 0/);
    const fiveSets = state();
    fiveSets.guardianSets = [0, 1, 2, 3, 4].map((index) => [
      String(index),
      state().guardianSets[0][1],
    ]);
    expect(() => decodeCoreState(fiveSets)).toThrow(/at most 4 guardian sets, got 5/);
    expect(() => decodeCoreState([])).toThrow(/CoreState: expected an object/);
  });

  it("reads a guardian set expiry", () => {
    const payload = state();
    payload.guardianSets = [
      ["0", { ...payload.guardianSets[0][1], expirationTime: "2026-11-25T00:00:00.5Z" }],
      ["1", payload.guardianSets[0][1]],
    ];
    payload.guardianSetIndex = "1";
    expect(decodeCoreState(payload).guardianSets.get(0)!.expirationTime).toEqual(
      new Date("2026-11-25T00:00:00.500Z"),
    );
  });

  it("decodes the recorded Emitter and PublishMessage result", () => {
    const createdEvent = (SANDBOX_EMITTER_ACTIVE_CONTRACTS[0] as any).contractEntry.JsActiveContract
      .createdEvent;
    expect(decodeEmitter(createdEvent.createArgument)).toMatchObject({
      guardianGovernance: SANDBOX_GG,
      owner: SANDBOX_PUBLISHER,
      emitterId: 0n,
      sequence: 0n,
    });
    const exercised = (SANDBOX_PUBLISH_UPDATE as any).update.Transaction.value.events[0]
      .ExercisedEvent;
    expect(decodePublishMessageResult(exercised.exerciseResult)).toEqual({
      registrar: SANDBOX_GG,
      owner: SANDBOX_PUBLISHER,
      emitterId: 0n,
      sequence: 0n,
      nonce: 7,
      consistencyLevel: 1,
      payload: "63616e746f6e2073646b20696e746567726174696f6e",
    });
  });

  it("rejects a PublishMessage result outside the watcher's ranges", () => {
    const exercised = clone(
      (SANDBOX_PUBLISH_UPDATE as any).update.Transaction.value.events[0].ExercisedEvent,
    );
    const result = exercised.exerciseResult;
    expect(() => decodePublishMessageResult({ _1: result._1 })).toThrow(/no _2/);
    result._2.nonce = "4294967296";
    expect(() => decodePublishMessageResult(result)).toThrow(/nonce: expected 0 to 4294967295/);
    result._2.nonce = "1";
    result._2.consistencyLevel = "256";
    expect(() => decodePublishMessageResult(result)).toThrow(/consistencyLevel/);
    result._2.consistencyLevel = "1";
    result._2.emitterId = "9007199254740992";
    expect(() => decodePublishMessageResult(result)).toThrow(/emitterId/);
  });
});

describe("choice arguments", () => {
  const coreStateCid = SANDBOX_CORE_STATE.contractId;

  it("builds PublishMessage at fee zero with the owner as payer", () => {
    expect(
      publishMessageArgument({
        owner: SANDBOX_PUBLISHER,
        coreStateContractId: coreStateCid,
        nonce: 4294967295,
        consistencyLevel: 255,
        payload: new Uint8Array([0xab, 0x01]),
      }),
    ).toEqual({
      nonce: "4294967295",
      payload: { tag: "MessagePayload", value: "ab01" },
      consistencyLevel: "255",
      coreStateCid,
      payer: SANDBOX_PUBLISHER,
      feeAllocation: null,
    });
  });

  it("rejects a nonce or consistency level the core rejects", () => {
    const input = {
      owner: SANDBOX_PUBLISHER,
      coreStateContractId: coreStateCid,
      nonce: 0,
      consistencyLevel: 0,
      payload: new Uint8Array(),
    };
    expect(() => publishMessageArgument({ ...input, nonce: 2 ** 32 })).toThrow(/nonce/);
    expect(() => publishMessageArgument({ ...input, nonce: -1 })).toThrow(/nonce/);
    expect(() => publishMessageArgument({ ...input, consistencyLevel: 256 })).toThrow(
      /consistencyLevel/,
    );
    expect(() => publishMessageArgument({ ...input, consistencyLevel: 1.5 })).toThrow(
      /consistencyLevel/,
    );
  });

  it("builds RegisterEmitter with the CoreState and a fee allocation", () => {
    expect(
      registerEmitterArgument({
        requester: SANDBOX_PUBLISHER,
        guardianGovernance: SANDBOX_GG,
        coreStateContractId: coreStateCid,
        feeAllocation: FEE_ALLOCATION,
      }),
    ).toEqual({
      requester: SANDBOX_PUBLISHER,
      payer: SANDBOX_PUBLISHER,
      coreStateCid,
      feeAllocation: ENCODED_FEE_ALLOCATION,
      expectedGuardianGovernance: SANDBOX_GG,
    });
  });

  it("encodes a fee allocation as the (ContractId Allocation, ExtraArgs) tuple", () => {
    expect(feeAllocationArgument(FEE_ALLOCATION)).toEqual(ENCODED_FEE_ALLOCATION);
    const context = {
      values: { "amulet-rules": { tag: "AV_ContractId", value: `00${"a2".repeat(32)}` } },
    };
    expect(
      feeAllocationArgument({
        ...FEE_ALLOCATION,
        extraArgs: new ExtraArgs({ context, meta: { values: { note: "x" } } }),
      })._2,
    ).toEqual({ context, meta: { values: { note: "x" } } });
  });

  it("keeps ExtraArgs as constructed when the caller mutates its input or output", () => {
    const input = { context: { values: {} as Record<string, any> }, meta: { values: {} } };
    const extraArgs = new ExtraArgs(input);
    input.context.values["late"] = 1;
    (extraArgs.toJson() as any).meta.values.late = 2;
    expect(extraArgs.toJson()).toEqual(EMPTY_EXTRA_ARGS_JSON);
  });

  const malformedExtraArgs: Array<[string, unknown, RegExp]> = [
    ["a list", [], /ExtraArgs: expected an object/],
    [
      "no context",
      { meta: { values: {} } },
      /ExtraArgs: expected the fields context, meta; got meta/,
    ],
    [
      "a context without values",
      { context: {}, meta: { values: {} } },
      /ExtraArgs.context: expected the fields values; got $/,
    ],
    [
      "context values that are not an object",
      { context: { values: [] }, meta: { values: {} } },
      /ExtraArgs.context.values: expected an object/,
    ],
    [
      "metadata values that are not text",
      { context: { values: {} }, meta: { values: { key: 1 } } },
      /ExtraArgs.meta.values.key: expected a string/,
    ],
    [
      "an extra field",
      { ...EMPTY_EXTRA_ARGS_JSON, extra: {} },
      /ExtraArgs: expected the fields context, meta; got context, meta, extra/,
    ],
  ];
  it.each(malformedExtraArgs)("refuses to construct ExtraArgs from %s", (_name, json, pattern) => {
    expect(() => new ExtraArgs(json as any)).toThrow(pattern);
  });

  const malformedFeeAllocations: Array<[string, unknown, RegExp]> = [
    [
      "a contract id that is not one",
      { ...FEE_ALLOCATION, allocationContractId: "allocation" },
      /ContractId: "allocation" is not a contract id/,
    ],
    [
      "extraArgs that are plain JSON, not ExtraArgs",
      { ...FEE_ALLOCATION, extraArgs: EMPTY_EXTRA_ARGS_JSON },
      /extraArgs must be an ExtraArgs; construct it with new ExtraArgs/,
    ],
  ];
  it.each(malformedFeeAllocations)("rejects a fee allocation with %s", (_name, input, pattern) => {
    expect(() => feeAllocationArgument(input as any)).toThrow(pattern);
    expect(() =>
      registerEmitterArgument({
        requester: SANDBOX_PUBLISHER,
        guardianGovernance: SANDBOX_GG,
        coreStateContractId: coreStateCid,
        feeAllocation: input as any,
      }),
    ).toThrow(pattern);
  });

  it("builds ClaimReplayRoot with the CoreState, a fee allocation and the claimed-roots node", () => {
    const claimedRootsNodeContractId = `00${"c1".repeat(32)}`;
    expect(
      claimReplayRootArgument({
        consumer: SANDBOX_PUBLISHER,
        namespace: "ntt:inbound",
        payer: SANDBOX_FEE,
        guardianGovernance: SANDBOX_GG,
        coreStateContractId: coreStateCid,
        feeAllocation: FEE_ALLOCATION,
        claimedRootsNodeContractId,
      }),
    ).toEqual({
      consumer: SANDBOX_PUBLISHER,
      namespace: "ntt:inbound",
      payer: SANDBOX_FEE,
      coreStateCid,
      feeAllocation: ENCODED_FEE_ALLOCATION,
      expectedGuardianGovernance: SANDBOX_GG,
      claimedRootsNodeCid: claimedRootsNodeContractId,
    });
  });

  it("rejects a replay namespace the core rejects", () => {
    const input = {
      consumer: SANDBOX_PUBLISHER,
      payer: SANDBOX_PUBLISHER,
      guardianGovernance: SANDBOX_GG,
      coreStateContractId: coreStateCid,
      feeAllocation: FEE_ALLOCATION,
      claimedRootsNodeContractId: `00${"c1".repeat(32)}`,
    };
    expect(() => claimReplayRootArgument({ ...input, namespace: "" })).toThrow(
      /namespace must be 1 to 128 characters, got 0/,
    );
    expect(() => claimReplayRootArgument({ ...input, namespace: "n".repeat(129) })).toThrow(
      /namespace must be 1 to 128 characters, got 129/,
    );
    expect(
      (claimReplayRootArgument({ ...input, namespace: "\u{1F600}".repeat(128) }) as any).namespace,
    ).toBe("\u{1F600}".repeat(128));
    expect(() =>
      claimReplayRootArgument({ ...input, namespace: "wormhole-core:replay-roots" }),
    ).toThrow(/namespace wormhole-core:replay-roots is reserved for the core/);
  });

  it("refuses a ClaimReplayRoot whose consumer is guardianGovernance", () => {
    const input = {
      namespace: "ntt:inbound",
      payer: SANDBOX_PUBLISHER,
      guardianGovernance: SANDBOX_GG,
      coreStateContractId: coreStateCid,
      feeAllocation: FEE_ALLOCATION,
      claimedRootsNodeContractId: `00${"c1".repeat(32)}`,
    };
    expect(() => claimReplayRootArgument({ ...input, consumer: SANDBOX_GG })).toThrow(
      /The consumer .* is guardianGovernance; a guardianGovernance trie takes ClaimGuardianGovernanceReplayRoot/,
    );
    expect(
      (claimReplayRootArgument({ ...input, consumer: SANDBOX_PUBLISHER }) as any).consumer,
    ).toBe(SANDBOX_PUBLISHER);
  });

  it("builds ParseAndVerifyVAA and rejects bytes too short for a VAA", () => {
    const vaa = new Uint8Array(57).fill(1);
    expect(parseAndVerifyVaaArgument(SANDBOX_PUBLISHER, vaa)).toEqual({
      verifier: SANDBOX_PUBLISHER,
      encodedVAA: { tag: "EncodedVaa", value: "01".repeat(57) },
    });
    expect(() => parseAndVerifyVaaArgument(SANDBOX_PUBLISHER, vaa.slice(1))).toThrow(
      /at least 57 bytes/,
    );
  });
});
