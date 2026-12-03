// Responses recorded from a Canton 3.7.3 sandbox (dpm sandbox, JSON Ledger API) by the opt-in
// integration test of the core protocol (protocols/core/__tests__/integration/sandbox.test.ts,
// CANTON_FIXTURE_OUT), with wormhole-core 0.12.6 (package 929e95ce). Recorded 2026-12-03. The parties are throwaway
// sandbox parties; the guardian key is a test key.

/** The guardianGovernance party of the recorded core */
export const SANDBOX_GG =
  "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb";
/** The fee recipient (feeCustody), the second CoreState signatory */
export const SANDBOX_FEE =
  "fee-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb";
/** The publisher: owner of the recorded Emitter, not a CoreState stakeholder */
export const SANDBOX_PUBLISHER =
  "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb";
/** The one guardian of set 0 */
export const SANDBOX_GUARDIAN_ADDRESS = "befa429d57cd18b7f8a4d91a2da9ab4af05d0fbe";

/** The CoreState as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_CORE_STATE = {
  role: "CoreState",
  templateId:
    "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee:Wormhole.Core.State:CoreState",
  contractId:
    "00e22236c61c1068a7df3a215c4b5018a965bd46cda82e465ea2c0fbb68422c86dca121220b1973d327d94e7b103ca493eb438264b887e821d2a26c33da018b99e48918b3b",
  createdEventBlob:
    "CgMyLjES0QgKRQDiIjbGHBBop986IVxLUBipZb1GzaguRl6iwPu2hCLIbcoSEiCxlz0yfZTnsQPKST60OCZLiH6CHSomwz2gGLmeSJGLOxINd29ybWhvbGUtY29yZRpkCkA5MjllOTVjZWJkM2RkNzFjM2M0NjNkOTg4NmY5NTJlMWJkMjU2ZTk5ZWNjMDQ1YzA1ZDQzZTAyODRkYzQwZWVlEghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaCUNvcmVTdGF0ZSK2BWqzBQpVClM6UWdnLW14ODI2d3I2OjoxMjIwY2JhN2JkZThkOTdhYWQwMjZiNmUxY2NiNDA0NGJhNWNhODZiOGM0ZjAzNWM4YWUwOGIwMTZhOGM1ZDAyNzBmYgoFCgMYlgEKBAoCGAIKWApWclQKDkVtaXR0ZXJBZGRyZXNzEkJCQDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDQKBAoCGAAKjwIKjAJiiQIKhgIKAhgAEv8BavwBCvkBCvYBWvMBCvABau0BCkEKP3I9Cg9HdWFyZGlhbkFkZHJlc3MSKkIoYmVmYTQyOWQ1N2NkMThiN2Y4YTRkOTFhMmRhOWFiNGFmMDVkMGZiZQqnAQqkAVKhAQqeAXKbAQoRR3VhcmRpYW5QdWJsaWNLZXkShQFCggEwNGQ0YTQ2Mjk5NzlmMGM5ZmEwZjBiYjU0ZWRmMzNmODdjOGM1YTFmNDJjMDM1MGEzMGQ2OGY3ZTk2NzAyM2UzNGU0OTVhOGViZjUxMDEwMzZkMGZkNjZlM2IwYThjN2M2MWI2NWZjZWVhZjQ4N2FiM2NkMWI1YjdiNTBiZWI3OTcwCgQKAhgACgQKAlIACnEKb2ptCl0KWzpZaW5zdHJ1bWVudC1teDgyNndyNjo6MTIyMGNiYTdiZGU4ZDk3YWFkMDI2YjZlMWNjYjQwNDRiYTVjYTg2YjhjNGYwMzVjOGFlMDhiMDE2YThjNWQwMjcwZmIKDAoKQghUZXN0Q29pbgpWClQ6UmZlZS1teDgyNndyNjo6MTIyMGNiYTdiZGU4ZDk3YWFkMDI2YjZlMWNjYjQwNDRiYTVjYTg2YjhjNGYwMzVjOGFlMDhiMDE2YThjNWQwMjcwZmIKBAoCYgAqUmZlZS1teDgyNndyNjo6MTIyMGNiYTdiZGU4ZDk3YWFkMDI2YjZlMWNjYjQwNDRiYTVjYTg2YjhjNGYwMzVjOGFlMDhiMDE2YThjNWQwMjcwZmIqUWdnLW14ODI2d3I2OjoxMjIwY2JhN2JkZThkOTdhYWQwMjZiNmUxY2NiNDA0NGJhNWNhODZiOGM0ZjAzNWM4YWUwOGIwMTZhOGM1ZDAyNzBmYjkHEd5UwWEGAEIqCiYKJAgBEiC3p0rmx+cqT1REDzkIAcgGcCGNJlewVwu3tOf8T5//nRAe",
  synchronizerId:
    "synchronizer-1::1220762efc44e55d0e6ce4b3a9ec5564e4be010a3cd364f0369ca7badeea5f7ed8fd",
  payload: {
    guardianGovernance:
      "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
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
        "instrument-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
      id: "TestCoin",
    },
    feeRecipient:
      "fee-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
    consumedGovernance: [],
  },
} as const;

/** The EmitterRegistry as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_EMITTER_REGISTRY = {
  role: "EmitterRegistry",
  templateId:
    "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee:Wormhole.Core.State:EmitterRegistry",
  contractId:
    "00ae558e67f0ac9caa8fac0b2651c487d6eda16bf119b41edef7b348410c239d55ca1212209c0b70a3fb3bd0fa16806630e6f47b5bada740dbe8178c6c8a2e4201335031ae",
  createdEventBlob:
    "CgMyLjESkgQKRQCuVY5n8Kycqo+sCyZRxIfW7aFr8Rm0Ht73s0hBDCOdVcoSEiCcC3Cj+zvQ+haAZjDm9HtbradA2+gXjGyKLkIBM1AxrhINd29ybWhvbGUtY29yZRpqCkA5MjllOTVjZWJkM2RkNzFjM2M0NjNkOTg4NmY5NTJlMWJkMjU2ZTk5ZWNjMDQ1YzA1ZDQzZTAyODRkYzQwZWVlEghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaD0VtaXR0ZXJSZWdpc3RyeSLFAWrCAQpVClM6UWdnLW14ODI2d3I2OjoxMjIwY2JhN2JkZThkOTdhYWQwMjZiNmUxY2NiNDA0NGJhNWNhODZiOGM0ZjAzNWM4YWUwOGIwMTZhOGM1ZDAyNzBmYgpdCls6WWluc3RydW1lbnQtbXg4MjZ3cjY6OjEyMjBjYmE3YmRlOGQ5N2FhZDAyNmI2ZTFjY2I0MDQ0YmE1Y2E4NmI4YzRmMDM1YzhhZTA4YjAxNmE4YzVkMDI3MGZiCgQKAhgCCgQKAhgAKlFnZy1teDgyNndyNjo6MTIyMGNiYTdiZGU4ZDk3YWFkMDI2YjZlMWNjYjQwNDRiYTVjYTg2YjhjNGYwMzVjOGFlMDhiMDE2YThjNWQwMjcwZmI5cdbtVMFhBgBCKgomCiQIARIgoGnktMYQk/EI10cpV1UfIXNvo4PssGUrRRxcwinrW7YQHg==",
  synchronizerId:
    "synchronizer-1::1220762efc44e55d0e6ce4b3a9ec5564e4be010a3cd364f0369ca7badeea5f7ed8fd",
  payload: {
    guardianGovernance:
      "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
    onboardingFeeAdmin:
      "instrument-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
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
          offset: 53,
          nodeId: 10,
          contractId:
            "00f2204777382b4b0eb972abf9cdff923bdbda303a0a0f3b1255281e1c6ef71483ca121220af546e8fa30d0b210cd685ce6d92166cc83a15c2ce639345ca2eabd4a70f0b49",
          templateId:
            "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee:Wormhole.Core.State:Emitter",
          contractKey: null,
          contractKeyHash: "",
          createArgument: {
            guardianGovernance:
              "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
            owner:
              "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
            emitterId: "0",
            emitterAddress: {
              tag: "EmitterAddress",
              value: "f1ef21722fd046f8fe7bd2431af322437fd7e1398c78e9207f499f8ce6120f7d",
            },
            sequence: "0",
          },
          createdEventBlob: "",
          interfaceViews: [],
          witnessParties: [
            "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
          ],
          signatories: [
            "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
            "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
          ],
          observers: [],
          createdAt: "2026-12-03T21:20:44.102963Z",
          packageName: "wormhole-core",
          representativePackageId:
            "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee",
          acsDelta: true,
        },
        synchronizerId:
          "synchronizer-1::1220762efc44e55d0e6ce4b3a9ec5564e4be010a3cd364f0369ca7badeea5f7ed8fd",
        reassignmentCounter: 0,
      },
    },
    streamContinuationToken: "CgIIGBIEvS4qeg==",
  },
];

/** POST /v2/updates/update-by-id of a publish (ledger effects, read as the publisher) */
export const SANDBOX_PUBLISH_UPDATE = {
  update: {
    Transaction: {
      value: {
        updateId: "1220dea91564717ddd85d8a8982b9607cd2f9b948e2b24f3c83809ffa541d12bffa9",
        commandId: "wormhole-sdk-7fcde871051556824582e49d0d8777a032587c4c4536076662f45176840c49db",
        workflowId: "",
        effectiveAt: "2026-12-03T21:20:44.713358Z",
        events: [
          {
            ExercisedEvent: {
              offset: 56,
              nodeId: 0,
              contractId:
                "00f2204777382b4b0eb972abf9cdff923bdbda303a0a0f3b1255281e1c6ef71483ca121220af546e8fa30d0b210cd685ce6d92166cc83a15c2ce639345ca2eabd4a70f0b49",
              templateId:
                "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee:Wormhole.Core.State:Emitter",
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
                  "00e22236c61c1068a7df3a215c4b5018a965bd46cda82e465ea2c0fbb68422c86dca121220b1973d327d94e7b103ca493eb438264b887e821d2a26c33da018b99e48918b3b",
                payer:
                  "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              },
              actingParties: [
                "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              ],
              consuming: true,
              witnessParties: [
                "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              ],
              lastDescendantNodeId: 3,
              exerciseResult: {
                _1: "00504b17d6840db51b479998ced96b1a1bc702816894c3cc9e230c78ff410544b9ca121220310ac69e7706ef9083c9472e732722ec6f5315701ccab869f34c096935cacc12",
                _2: {
                  registrar:
                    "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
                  owner:
                    "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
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
              offset: 56,
              nodeId: 1,
              contractId:
                "00e22236c61c1068a7df3a215c4b5018a965bd46cda82e465ea2c0fbb68422c86dca121220b1973d327d94e7b103ca493eb438264b887e821d2a26c33da018b99e48918b3b",
              templateId:
                "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "GetGuardianGovernance",
              choiceArgument: {
                reader:
                  "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              },
              actingParties: [
                "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              ],
              lastDescendantNodeId: 1,
              exerciseResult:
                "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: false,
            },
          },
          {
            ExercisedEvent: {
              offset: 56,
              nodeId: 2,
              contractId:
                "00e22236c61c1068a7df3a215c4b5018a965bd46cda82e465ea2c0fbb68422c86dca121220b1973d327d94e7b103ca493eb438264b887e821d2a26c33da018b99e48918b3b",
              templateId:
                "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "ChargeMessageFee",
              choiceArgument: {
                payer:
                  "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              },
              actingParties: [
                "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              ],
              lastDescendantNodeId: 2,
              exerciseResult:
                "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: false,
            },
          },
          {
            CreatedEvent: {
              offset: 56,
              nodeId: 3,
              contractId:
                "00504b17d6840db51b479998ced96b1a1bc702816894c3cc9e230c78ff410544b9ca121220310ac69e7706ef9083c9472e732722ec6f5315701ccab869f34c096935cacc12",
              templateId:
                "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee:Wormhole.Core.State:Emitter",
              contractKey: null,
              contractKeyHash: "",
              createArgument: {
                guardianGovernance:
                  "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
                owner:
                  "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
                emitterId: "0",
                emitterAddress: {
                  tag: "EmitterAddress",
                  value: "f1ef21722fd046f8fe7bd2431af322437fd7e1398c78e9207f499f8ce6120f7d",
                },
                sequence: "1",
              },
              createdEventBlob: "",
              interfaceViews: [],
              witnessParties: [
                "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              ],
              signatories: [
                "gg-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
                "publisher-mx826wr6::1220cba7bde8d97aad026b6e1ccb4044ba5ca86b8c4f035c8ae08b016a8c5d0270fb",
              ],
              observers: [],
              createdAt: "2026-12-03T21:20:44.713358Z",
              packageName: "wormhole-core",
              representativePackageId:
                "929e95cebd3dd71c3c463d9886f952e1bd256e99ecc045c05d43e0284dc40eee",
              acsDelta: true,
            },
          },
        ],
        offset: 56,
        synchronizerId:
          "synchronizer-1::1220762efc44e55d0e6ce4b3a9ec5564e4be010a3cd364f0369ca7badeea5f7ed8fd",
        traceContext: {
          traceparent: "00-c6cced9619249836d68cacca8133277f-a13b8d5d15702066-03",
          tracestate: null,
        },
        recordTime: "2026-12-03T21:20:44.728658Z",
        externalTransactionHash: null,
        paidTrafficCost: 0,
        transactionHash: null,
      },
    },
  },
};
