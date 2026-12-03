// Responses recorded from a Canton 3.7.3 sandbox (dpm sandbox, JSON Ledger API) by the opt-in
// integration test of the core protocol (protocols/core/__tests__/integration/sandbox.test.ts,
// CANTON_FIXTURE_OUT), with wormhole-core 0.12.5 (package f70f3e6a). Recorded 2026-12-03. The parties are throwaway
// sandbox parties; the guardian key is a test key.

/** The guardianGovernance party of the recorded core */
export const SANDBOX_GG =
  "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652";
/** The fee recipient (feeCustody), the second CoreState signatory */
export const SANDBOX_FEE =
  "fee-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652";
/** The publisher: owner of the recorded Emitter, not a CoreState stakeholder */
export const SANDBOX_PUBLISHER =
  "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652";
/** The one guardian of set 0 */
export const SANDBOX_GUARDIAN_ADDRESS = "befa429d57cd18b7f8a4d91a2da9ab4af05d0fbe";

/** The CoreState as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_CORE_STATE = {
  role: "CoreState",
  templateId:
    "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16:Wormhole.Core.State:CoreState",
  contractId:
    "008e3361eabb01c9e3c0c63fee0bb6fd5e8c47d1d0577d777e5dfbeab06126911cca121220b20b0cfa36cb1352e29e971c395a1b5ec11db9556ff650a703e915f6294ef54b",
  createdEventBlob:
    "CgMyLjES0QgKRQCOM2HquwHJ48DGP+4Ltv1ejEfR0Fd9d35d++qwYSaRHMoSEiCyCwz6NssTUuKelxw5WhtewR25VW/2UKcD6RX2KU71SxINd29ybWhvbGUtY29yZRpkCkBmNzBmM2U2YTEyMWQ5YmYyNmZkMzAxOGEyMTFlNTQwMDUzNjcxMjkwMmZmYmNkYmE0NThkOTgxMzU3YTQxYTE2EghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaCUNvcmVTdGF0ZSK2BWqzBQpVClM6UWdnLW14N244aXNpOjoxMjIwN2E5YzAyZWI0ZjZmZmZmOWFmMjlkZjdjNzZiNzllN2IyZjlkNDE4MjViNDNjNjJiN2M0YzAzYjM4M2YzODY1MgoFCgMYlgEKBAoCGAIKWApWclQKDkVtaXR0ZXJBZGRyZXNzEkJCQDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDQKBAoCGAAKjwIKjAJiiQIKhgIKAhgAEv8BavwBCvkBCvYBWvMBCvABau0BCkEKP3I9Cg9HdWFyZGlhbkFkZHJlc3MSKkIoYmVmYTQyOWQ1N2NkMThiN2Y4YTRkOTFhMmRhOWFiNGFmMDVkMGZiZQqnAQqkAVKhAQqeAXKbAQoRR3VhcmRpYW5QdWJsaWNLZXkShQFCggEwNGQ0YTQ2Mjk5NzlmMGM5ZmEwZjBiYjU0ZWRmMzNmODdjOGM1YTFmNDJjMDM1MGEzMGQ2OGY3ZTk2NzAyM2UzNGU0OTVhOGViZjUxMDEwMzZkMGZkNjZlM2IwYThjN2M2MWI2NWZjZWVhZjQ4N2FiM2NkMWI1YjdiNTBiZWI3OTcwCgQKAhgACgQKAlIACnEKb2ptCl0KWzpZaW5zdHJ1bWVudC1teDduOGlzaTo6MTIyMDdhOWMwMmViNGY2ZmZmZjlhZjI5ZGY3Yzc2Yjc5ZTdiMmY5ZDQxODI1YjQzYzYyYjdjNGMwM2IzODNmMzg2NTIKDAoKQghUZXN0Q29pbgpWClQ6UmZlZS1teDduOGlzaTo6MTIyMDdhOWMwMmViNGY2ZmZmZjlhZjI5ZGY3Yzc2Yjc5ZTdiMmY5ZDQxODI1YjQzYzYyYjdjNGMwM2IzODNmMzg2NTIKBAoCYgAqUmZlZS1teDduOGlzaTo6MTIyMDdhOWMwMmViNGY2ZmZmZjlhZjI5ZGY3Yzc2Yjc5ZTdiMmY5ZDQxODI1YjQzYzYyYjdjNGMwM2IzODNmMzg2NTIqUWdnLW14N244aXNpOjoxMjIwN2E5YzAyZWI0ZjZmZmZmOWFmMjlkZjdjNzZiNzllN2IyZjlkNDE4MjViNDNjNjJiN2M0YzAzYjM4M2YzODY1MjmOE7J7u2EGAEIqCiYKJAgBEiDNv7N20CDhsiQBjkSP8VhkV5WQrYeH2NNOfSv9tUaIZhAe",
  synchronizerId:
    "synchronizer-1::1220295b11fc9d9543067f15cbb9e6394f24c64a7e0dc9055a95fd3aa82220c7f0de",
  payload: {
    guardianGovernance:
      "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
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
        "instrument-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
      id: "TestCoin",
    },
    feeRecipient:
      "fee-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
    consumedGovernance: [],
  },
} as const;

/** The EmitterRegistry as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_EMITTER_REGISTRY = {
  role: "EmitterRegistry",
  templateId:
    "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16:Wormhole.Core.State:EmitterRegistry",
  contractId:
    "00d27797c13d9e56417b0a71c8b8abd65b329204f08b30944e3e980f3cb54df4bfca121220fd479a3d92b0627675306e2ccf4021d9f2721af3dee7b1acc8ad354d5a033358",
  createdEventBlob:
    "CgMyLjESkgQKRQDSd5fBPZ5WQXsKcci4q9ZbMpIE8IswlE4+mA88tU30v8oSEiD9R5o9krBidnUwbizPQCHZ8nIa897nsazIrTVNWgMzWBINd29ybWhvbGUtY29yZRpqCkBmNzBmM2U2YTEyMWQ5YmYyNmZkMzAxOGEyMTFlNTQwMDUzNjcxMjkwMmZmYmNkYmE0NThkOTgxMzU3YTQxYTE2EghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaD0VtaXR0ZXJSZWdpc3RyeSLFAWrCAQpVClM6UWdnLW14N244aXNpOjoxMjIwN2E5YzAyZWI0ZjZmZmZmOWFmMjlkZjdjNzZiNzllN2IyZjlkNDE4MjViNDNjNjJiN2M0YzAzYjM4M2YzODY1MgpdCls6WWluc3RydW1lbnQtbXg3bjhpc2k6OjEyMjA3YTljMDJlYjRmNmZmZmY5YWYyOWRmN2M3NmI3OWU3YjJmOWQ0MTgyNWI0M2M2MmI3YzRjMDNiMzgzZjM4NjUyCgQKAhgCCgQKAhgAKlFnZy1teDduOGlzaTo6MTIyMDdhOWMwMmViNGY2ZmZmZjlhZjI5ZGY3Yzc2Yjc5ZTdiMmY5ZDQxODI1YjQzYzYyYjdjNGMwM2IzODNmMzg2NTI5p0PHe7thBgBCKgomCiQIARIgG4zDh1iR3wofW07i5Iuku5rh0XkYv++nLOOjJmQeju8QHg==",
  synchronizerId:
    "synchronizer-1::1220295b11fc9d9543067f15cbb9e6394f24c64a7e0dc9055a95fd3aa82220c7f0de",
  payload: {
    guardianGovernance:
      "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
    onboardingFeeAdmin:
      "instrument-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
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
          offset: 51,
          nodeId: 7,
          contractId:
            "00d63f698f05985e8e79e89d4691c8cd2d0f4c409c0a4dc25ef9f756432c81cb01ca121220883df38ffb6eaa9b70c611739134a525a2919bc8c2c96fb5fffa4aa0ac91a986",
          templateId:
            "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16:Wormhole.Core.State:Emitter",
          contractKey: null,
          contractKeyHash: "",
          createArgument: {
            guardianGovernance:
              "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
            owner:
              "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
            emitterId: "0",
            emitterAddress: {
              tag: "EmitterAddress",
              value: "c098a717709130a8cbe16129d712586b8ba92f450005031b6d7e149e71bb8ebc",
            },
            sequence: "0",
          },
          createdEventBlob: "",
          interfaceViews: [],
          witnessParties: [
            "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
          ],
          signatories: [
            "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
            "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
          ],
          observers: [],
          createdAt: "2026-12-03T14:22:06.269743Z",
          packageName: "wormhole-core",
          representativePackageId:
            "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16",
          acsDelta: true,
        },
        synchronizerId:
          "synchronizer-1::1220295b11fc9d9543067f15cbb9e6394f24c64a7e0dc9055a95fd3aa82220c7f0de",
        reassignmentCounter: 0,
      },
    },
    streamContinuationToken: "CgIIFhIEt08MwA==",
  },
];

/** POST /v2/updates/update-by-id of a publish (ledger effects, read as the publisher) */
export const SANDBOX_PUBLISH_UPDATE = {
  update: {
    Transaction: {
      value: {
        updateId: "122047a047def464a8829a83af0b0311e3aa3763f8ed262bb429ecc566bc13ee8566",
        commandId: "wormhole-sdk-4fb0e6e56c93a5539bac613a2d4d3eaf0f3cb69b1931da96d517d46cf1b49f3e",
        workflowId: "",
        effectiveAt: "2026-12-03T14:22:06.779080Z",
        events: [
          {
            ExercisedEvent: {
              offset: 54,
              nodeId: 0,
              contractId:
                "00d63f698f05985e8e79e89d4691c8cd2d0f4c409c0a4dc25ef9f756432c81cb01ca121220883df38ffb6eaa9b70c611739134a525a2919bc8c2c96fb5fffa4aa0ac91a986",
              templateId:
                "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16:Wormhole.Core.State:Emitter",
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
                  "008e3361eabb01c9e3c0c63fee0bb6fd5e8c47d1d0577d777e5dfbeab06126911cca121220b20b0cfa36cb1352e29e971c395a1b5ec11db9556ff650a703e915f6294ef54b",
                payer:
                  "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              },
              actingParties: [
                "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              ],
              consuming: true,
              witnessParties: [
                "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              ],
              lastDescendantNodeId: 3,
              exerciseResult: {
                _1: "007679e37935ba8b432231cacfbb4d243b2659e26f3b027152cb2398e1179290e8ca1212209a4b8e8d0ffeb3c30855578159ba7f106a421c1ec6fab79b2a5f8a63e12cecb5",
                _2: {
                  registrar:
                    "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
                  owner:
                    "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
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
              offset: 54,
              nodeId: 1,
              contractId:
                "008e3361eabb01c9e3c0c63fee0bb6fd5e8c47d1d0577d777e5dfbeab06126911cca121220b20b0cfa36cb1352e29e971c395a1b5ec11db9556ff650a703e915f6294ef54b",
              templateId:
                "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "GetGuardianGovernance",
              choiceArgument: {
                reader:
                  "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              },
              actingParties: [
                "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              ],
              lastDescendantNodeId: 1,
              exerciseResult:
                "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: false,
            },
          },
          {
            ExercisedEvent: {
              offset: 54,
              nodeId: 2,
              contractId:
                "008e3361eabb01c9e3c0c63fee0bb6fd5e8c47d1d0577d777e5dfbeab06126911cca121220b20b0cfa36cb1352e29e971c395a1b5ec11db9556ff650a703e915f6294ef54b",
              templateId:
                "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "ChargeMessageFee",
              choiceArgument: {
                payer:
                  "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              },
              actingParties: [
                "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              ],
              lastDescendantNodeId: 2,
              exerciseResult:
                "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: false,
            },
          },
          {
            CreatedEvent: {
              offset: 54,
              nodeId: 3,
              contractId:
                "007679e37935ba8b432231cacfbb4d243b2659e26f3b027152cb2398e1179290e8ca1212209a4b8e8d0ffeb3c30855578159ba7f106a421c1ec6fab79b2a5f8a63e12cecb5",
              templateId:
                "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16:Wormhole.Core.State:Emitter",
              contractKey: null,
              contractKeyHash: "",
              createArgument: {
                guardianGovernance:
                  "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
                owner:
                  "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
                emitterId: "0",
                emitterAddress: {
                  tag: "EmitterAddress",
                  value: "c098a717709130a8cbe16129d712586b8ba92f450005031b6d7e149e71bb8ebc",
                },
                sequence: "1",
              },
              createdEventBlob: "",
              interfaceViews: [],
              witnessParties: [
                "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              ],
              signatories: [
                "gg-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
                "publisher-mx7n8isi::12207a9c02eb4f6ffff9af29df7c76b79e7b2f9d41825b43c62b7c4c03b383f38652",
              ],
              observers: [],
              createdAt: "2026-12-03T14:22:06.779080Z",
              packageName: "wormhole-core",
              representativePackageId:
                "f70f3e6a121d9bf26fd3018a211e5400536712902ffbcdba458d981357a41a16",
              acsDelta: true,
            },
          },
        ],
        offset: 54,
        synchronizerId:
          "synchronizer-1::1220295b11fc9d9543067f15cbb9e6394f24c64a7e0dc9055a95fd3aa82220c7f0de",
        traceContext: {
          traceparent: "00-c2e45d7254c4cba05121cd316432be5b-bb50e65ca04be164-03",
          tracestate: null,
        },
        recordTime: "2026-12-03T14:22:06.798448Z",
        externalTransactionHash: null,
        paidTrafficCost: 0,
        transactionHash: null,
      },
    },
  },
};
