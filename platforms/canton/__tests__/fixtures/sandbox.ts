// Responses recorded from a Canton 3.7.3 sandbox (dpm sandbox, JSON Ledger API) by the opt-in
// integration test of the core protocol (protocols/core/__tests__/integration/sandbox.test.ts,
// CANTON_FIXTURE_OUT), with wormhole-core 0.15.0 (package 1c9e2ffa). Recorded 2026-12-07. The
// parties are throwaway sandbox parties; the guardian key is a test key.

/** The guardianGovernance party of the recorded core */
export const SANDBOX_GG =
  "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a";
/** The fee recipient (feeCustody), the second CoreState signatory */
export const SANDBOX_FEE =
  "fee-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a";
/** The publisher: owner of the recorded Emitter, not a CoreState stakeholder */
export const SANDBOX_PUBLISHER =
  "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a";
/** The one guardian of set 0 */
export const SANDBOX_GUARDIAN_ADDRESS = "befa429d57cd18b7f8a4d91a2da9ab4af05d0fbe";

/** The CoreState as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_CORE_STATE = {
  role: "CoreState",
  templateId:
    "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225:Wormhole.Core.State:CoreState",
  contractId:
    "00b68f825e542486504bf81f8cff44f2f1acc35e6f439ba1722c64c5b4445f759cca1212209aefefd371be69cf588b1a6172aa249eae5442f7d82f9e3ddbeb3b7188ec3742",
  createdEventBlob:
    "CgMyLjES0QgKRQC2j4JeVCSGUEv4H4z/RPLxrMNeb0OboXIsZMW0RF91nMoSEiCa7+/Tcb5pz1iLGmFyqiSerlRC99gvnj3b6ztxiOw3QhINd29ybWhvbGUtY29yZRpkCkAxYzllMmZmYWRlYzE2MzdjOGY5MDg2ODg2NDM5NDhhNzE1MjdhNThjMDBhNDE5NjRmYjBjYTY1MGFjZmIwMjI1EghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaCUNvcmVTdGF0ZSK2BWqzBQpVClM6UWdnLW14ZGhnMjYyOjoxMjIwNTJlMjA0YTA4NjE1ZTQwZGMzMWRhYmEyN2IxNTlhYzA5NGJmZTlmY2QyYmY2ZDZkZDdkOWE0ZjgyNjUyMTM4YQoFCgMYlgEKBAoCGAIKWApWclQKDkVtaXR0ZXJBZGRyZXNzEkJCQDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDQKBAoCGAAKjwIKjAJiiQIKhgIKAhgAEv8BavwBCvkBCvYBWvMBCvABau0BCkEKP3I9Cg9HdWFyZGlhbkFkZHJlc3MSKkIoYmVmYTQyOWQ1N2NkMThiN2Y4YTRkOTFhMmRhOWFiNGFmMDVkMGZiZQqnAQqkAVKhAQqeAXKbAQoRR3VhcmRpYW5QdWJsaWNLZXkShQFCggEwNGQ0YTQ2Mjk5NzlmMGM5ZmEwZjBiYjU0ZWRmMzNmODdjOGM1YTFmNDJjMDM1MGEzMGQ2OGY3ZTk2NzAyM2UzNGU0OTVhOGViZjUxMDEwMzZkMGZkNjZlM2IwYThjN2M2MWI2NWZjZWVhZjQ4N2FiM2NkMWI1YjdiNTBiZWI3OTcwCgQKAhgACgQKAlIACnEKb2ptCl0KWzpZaW5zdHJ1bWVudC1teGRoZzI2Mjo6MTIyMDUyZTIwNGEwODYxNWU0MGRjMzFkYWJhMjdiMTU5YWMwOTRiZmU5ZmNkMmJmNmQ2ZGQ3ZDlhNGY4MjY1MjEzOGEKDAoKQghUZXN0Q29pbgpWClQ6UmZlZS1teGRoZzI2Mjo6MTIyMDUyZTIwNGEwODYxNWU0MGRjMzFkYWJhMjdiMTU5YWMwOTRiZmU5ZmNkMmJmNmQ2ZGQ3ZDlhNGY4MjY1MjEzOGEKBAoCGAAqUmZlZS1teGRoZzI2Mjo6MTIyMDUyZTIwNGEwODYxNWU0MGRjMzFkYWJhMjdiMTU5YWMwOTRiZmU5ZmNkMmJmNmQ2ZGQ3ZDlhNGY4MjY1MjEzOGEqUWdnLW14ZGhnMjYyOjoxMjIwNTJlMjA0YTA4NjE1ZTQwZGMzMWRhYmEyN2IxNTlhYzA5NGJmZTlmY2QyYmY2ZDZkZDdkOWE0ZjgyNjUyMTM4YTl3qUSxDWIGAEIqCiYKJAgBEiAZQJZ+52ShrCRZS+VE81pvjLsztOrhvzwa86lDgDmiIRAe",
  synchronizerId:
    "synchronizer-1::12209a692e805c48eafa334a737bffa17e6784168198110b2f01499fa355bdecff56",
  payload: {
    guardianGovernance:
      "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
    chainId: "75",
    governanceChainId: "1",
    governanceContract: {
      tag: "EmitterAddress",
      value: "0000000000000000000000000000000000000000000000000000000000000004",
    },
    guardianSetIndex: "0",
    guardianSets: [
      [
        "0",
        {
          members: [
            {
              address: {
                tag: "GuardianAddress",
                value: "befa429d57cd18b7f8a4d91a2da9ab4af05d0fbe",
              },
              publicKey: {
                tag: "GuardianPublicKey",
                value:
                  "04d4a4629979f0c9fa0f0bb54edf33f87c8c5a1f42c0350a30d68f7e967023e34e495a8ebf5101036d0fd66e3b0a8c7c61b65fceeaf487ab3cd1b5b7b50beb7970",
              },
            },
          ],
        },
      ],
    ],
    messageFee: "0",
    messageFeeGovernanceTimestampSeconds: null,
    feeInstrument: {
      admin:
        "instrument-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
      id: "TestCoin",
    },
    feeRecipient:
      "fee-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
    genesisGuardianSetIndex: "0",
  },
} as const;

/** The EmitterRegistry as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_EMITTER_REGISTRY = {
  role: "EmitterRegistry",
  templateId:
    "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225:Wormhole.Core.State:EmitterRegistry",
  contractId:
    "00438ddc287acc7a5353a16399a904bf04d88eb33d3dc0c072bbbad059e322801bca121220ce5d230144c683a3b4122a0ed08e9e6765a064707f7870d73ae595c25442d1b1",
  createdEventBlob:
    "CgMyLjESkgQKRQBDjdwoesx6U1OhY5mpBL8E2I6zPT3AwHK7utBZ4yKAG8oSEiDOXSMBRMaDo7QSKg7Qjp5nZaBkcH94cNc65ZXCVELRsRINd29ybWhvbGUtY29yZRpqCkAxYzllMmZmYWRlYzE2MzdjOGY5MDg2ODg2NDM5NDhhNzE1MjdhNThjMDBhNDE5NjRmYjBjYTY1MGFjZmIwMjI1EghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaD0VtaXR0ZXJSZWdpc3RyeSLFAWrCAQpVClM6UWdnLW14ZGhnMjYyOjoxMjIwNTJlMjA0YTA4NjE1ZTQwZGMzMWRhYmEyN2IxNTlhYzA5NGJmZTlmY2QyYmY2ZDZkZDdkOWE0ZjgyNjUyMTM4YQpdCls6WWluc3RydW1lbnQtbXhkaGcyNjI6OjEyMjA1MmUyMDRhMDg2MTVlNDBkYzMxZGFiYTI3YjE1OWFjMDk0YmZlOWZjZDJiZjZkNmRkN2Q5YTRmODI2NTIxMzhhCgQKAhgCCgQKAhgAKlFnZy1teGRoZzI2Mjo6MTIyMDUyZTIwNGEwODYxNWU0MGRjMzFkYWJhMjdiMTU5YWMwOTRiZmU5ZmNkMmJmNmQ2ZGQ3ZDlhNGY4MjY1MjEzOGE5qehLsQ1iBgBCKgomCiQIARIgqvNU0v8pPii3Z5hTahB/tdS3OsGojVKEuWc1g8bH0NQQHg==",
  synchronizerId:
    "synchronizer-1::12209a692e805c48eafa334a737bffa17e6784168198110b2f01499fa355bdecff56",
  payload: {
    guardianGovernance:
      "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
    onboardingFeeAdmin:
      "instrument-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
    registrationFee: "1",
    nextId: "0",
  },
} as const;

/** POST /v2/state/active-contracts for the publisher, template filter #wormhole-core:...:Emitter */
export const SANDBOX_EMITTER_ACTIVE_CONTRACTS = [
  {
    workflowId: "",
    contractEntry: {
      JsActiveContract: {
        createdEvent: {
          offset: 237,
          nodeId: 10,
          contractId:
            "00decb6526a05fc09f6f89af375c104167e7d8d55df5e9d81e086ac83a7f12260cca121220b36fe84b9fd61345e28c1db8ec0c32acc66cd2bd66857ced68e97b4f55d944cd",
          templateId:
            "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225:Wormhole.Core.State:Emitter",
          contractKey: null,
          contractKeyHash: "",
          createArgument: {
            guardianGovernance:
              "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
            owner:
              "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
            emitterId: "0",
            emitterAddress: {
              tag: "EmitterAddress",
              value: "5db8c03028c2bc4f9ec3bbcea584339f9dcbab758f0d2b4136fd4bcdefceaf1e",
            },
            sequence: "0",
          },
          createdEventBlob: "",
          interfaceViews: [],
          witnessParties: [
            "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
          ],
          signatories: [
            "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
            "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
          ],
          observers: [],
          createdAt: "2026-12-07T16:26:51.466100Z",
          packageName: "wormhole-core",
          representativePackageId:
            "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225",
          acsDelta: true,
        },
        synchronizerId:
          "synchronizer-1::12209a692e805c48eafa334a737bffa17e6784168198110b2f01499fa355bdecff56",
        reassignmentCounter: 0,
      },
    },
    streamContinuationToken: "CgMItAESBMDUYWc=",
  },
];

/** POST /v2/updates/update-by-id of a publish (ledger effects, read as the publisher) */
export const SANDBOX_PUBLISH_UPDATE = {
  update: {
    Transaction: {
      value: {
        updateId: "1220195c11b38d65f1d1428cf803ab525f70bd93cb78a794577f66057d562ae0c553",
        commandId: "wormhole-sdk-8efc818b2fca1534de248811f5342051a33416a7764c69254158e8cd534068b5",
        workflowId: "",
        effectiveAt: "2026-12-07T16:26:52.068260Z",
        events: [
          {
            ExercisedEvent: {
              offset: 240,
              nodeId: 0,
              contractId:
                "00decb6526a05fc09f6f89af375c104167e7d8d55df5e9d81e086ac83a7f12260cca121220b36fe84b9fd61345e28c1db8ec0c32acc66cd2bd66857ced68e97b4f55d944cd",
              templateId:
                "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225:Wormhole.Core.State:Emitter",
              interfaceId: null,
              choice: "PublishMessage",
              choiceArgument: {
                nonce: "7",
                payload: {
                  tag: "MessagePayload",
                  value: "63616e746f6e2073646b20696e746567726174696f6e",
                },
                consistencyLevel: "1",
                coreStateCid:
                  "00b68f825e542486504bf81f8cff44f2f1acc35e6f439ba1722c64c5b4445f759cca1212209aefefd371be69cf588b1a6172aa249eae5442f7d82f9e3ddbeb3b7188ec3742",
                payer:
                  "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              },
              actingParties: [
                "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              ],
              consuming: true,
              witnessParties: [
                "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              ],
              lastDescendantNodeId: 3,
              exerciseResult: {
                _1: "009728eb28ec535d2548b800285590db6d469f934dcebf373fa475aaf4a4c4269eca1212206c58187c39c1a83b1f2487efbeb8ea5cf75ccac456b8ef3bb63a18f837ad5b4e",
                _2: {
                  registrar:
                    "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
                  owner:
                    "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
                  emitterId: "0",
                  sequence: "0",
                  nonce: "7",
                  consistencyLevel: "1",
                  payload: {
                    tag: "MessagePayload",
                    value: "63616e746f6e2073646b20696e746567726174696f6e",
                  },
                },
              },
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: true,
            },
          },
          {
            ExercisedEvent: {
              offset: 240,
              nodeId: 1,
              contractId:
                "00b68f825e542486504bf81f8cff44f2f1acc35e6f439ba1722c64c5b4445f759cca1212209aefefd371be69cf588b1a6172aa249eae5442f7d82f9e3ddbeb3b7188ec3742",
              templateId:
                "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "GetGuardianGovernance",
              choiceArgument: {
                reader:
                  "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              },
              actingParties: [
                "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              ],
              lastDescendantNodeId: 1,
              exerciseResult:
                "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: false,
            },
          },
          {
            ExercisedEvent: {
              offset: 240,
              nodeId: 2,
              contractId:
                "00b68f825e542486504bf81f8cff44f2f1acc35e6f439ba1722c64c5b4445f759cca1212209aefefd371be69cf588b1a6172aa249eae5442f7d82f9e3ddbeb3b7188ec3742",
              templateId:
                "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "ChargeMessageFee",
              choiceArgument: {
                payer:
                  "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              },
              actingParties: [
                "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              ],
              lastDescendantNodeId: 2,
              exerciseResult:
                "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: false,
            },
          },
          {
            CreatedEvent: {
              offset: 240,
              nodeId: 3,
              contractId:
                "009728eb28ec535d2548b800285590db6d469f934dcebf373fa475aaf4a4c4269eca1212206c58187c39c1a83b1f2487efbeb8ea5cf75ccac456b8ef3bb63a18f837ad5b4e",
              templateId:
                "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225:Wormhole.Core.State:Emitter",
              contractKey: null,
              contractKeyHash: "",
              createArgument: {
                guardianGovernance:
                  "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
                owner:
                  "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
                emitterId: "0",
                emitterAddress: {
                  tag: "EmitterAddress",
                  value: "5db8c03028c2bc4f9ec3bbcea584339f9dcbab758f0d2b4136fd4bcdefceaf1e",
                },
                sequence: "1",
              },
              createdEventBlob: "",
              interfaceViews: [],
              witnessParties: [
                "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              ],
              signatories: [
                "gg-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
                "publisher-mxdhg262::122052e204a08615e40dc31daba27b159ac094bfe9fcd2bf6d6dd7d9a4f82652138a",
              ],
              observers: [],
              createdAt: "2026-12-07T16:26:52.068260Z",
              packageName: "wormhole-core",
              representativePackageId:
                "1c9e2ffadec1637c8f908688643948a71527a58c00a41964fb0ca650acfb0225",
              acsDelta: true,
            },
          },
        ],
        offset: 240,
        synchronizerId:
          "synchronizer-1::12209a692e805c48eafa334a737bffa17e6784168198110b2f01499fa355bdecff56",
        traceContext: {
          traceparent: "00-ba4eee5884a44feb23960ebda5fb68ae-f5ac163cf483bc9c-03",
          tracestate: null,
        },
        recordTime: "2026-12-07T16:26:52.115703Z",
        externalTransactionHash: null,
        paidTrafficCost: 0,
        transactionHash: null,
      },
    },
  },
};
