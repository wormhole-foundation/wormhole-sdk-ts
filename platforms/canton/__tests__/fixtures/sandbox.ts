// Responses recorded from a Canton 3.7.3 sandbox (dpm sandbox, JSON Ledger API) by the opt-in
// integration test of the core protocol (protocols/core/__tests__/integration/sandbox.test.ts,
// CANTON_FIXTURE_OUT), with wormhole-core 0.14.0 (package 019a56e7). Recorded 2026-12-07. The
// parties are throwaway sandbox parties; the guardian key is a test key.

/** The guardianGovernance party of the recorded core */
export const SANDBOX_GG =
  "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba";
/** The fee recipient (feeCustody), the second CoreState signatory */
export const SANDBOX_FEE =
  "fee-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba";
/** The publisher: owner of the recorded Emitter, not a CoreState stakeholder */
export const SANDBOX_PUBLISHER =
  "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba";
/** The one guardian of set 0 */
export const SANDBOX_GUARDIAN_ADDRESS = "befa429d57cd18b7f8a4d91a2da9ab4af05d0fbe";

/** The CoreState as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_CORE_STATE = {
  role: "CoreState",
  templateId:
    "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:CoreState",
  contractId:
    "0097aa66591b847db947cf27f937cb8149986225a7068b7384551162db374e3476ca12122014265f9ef6709e267862855778bd150ed4007e8e1dc6fe70515ebf28c25968d8",
  createdEventBlob:
    "CgMyLjES0QgKRQCXqmZZG4R9uUfPJ/k3y4FJmGIlpwaLc4RVEWLbN040dsoSEiAUJl+e9nCeJnhihVd4vRUO1AB+jh3G/nBRXr8owllo2BINd29ybWhvbGUtY29yZRpkCkAwMTlhNTZlNzI1ZWEwZjg0ZjBhNWRlOWFhNDhhMDdkYTdhMDU2YTQwMjBjNjUyNzZjYzExMGY3YTY0ZTg3ZTNhEghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaCUNvcmVTdGF0ZSK2BWqzBQpVClM6UWdnLW14ZGNqYzU2OjoxMjIwYTU0NDMwM2E5NGJlZjRkYWJiYmU5ZWMyZDM1ZTQ2MTJlY2EyNjBkZGMzYWY1MTIxOGQ0NThmOGQ2MjAwZTJiYQoFCgMYlgEKBAoCGAIKWApWclQKDkVtaXR0ZXJBZGRyZXNzEkJCQDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDQKBAoCGAAKjwIKjAJiiQIKhgIKAhgAEv8BavwBCvkBCvYBWvMBCvABau0BCkEKP3I9Cg9HdWFyZGlhbkFkZHJlc3MSKkIoYmVmYTQyOWQ1N2NkMThiN2Y4YTRkOTFhMmRhOWFiNGFmMDVkMGZiZQqnAQqkAVKhAQqeAXKbAQoRR3VhcmRpYW5QdWJsaWNLZXkShQFCggEwNGQ0YTQ2Mjk5NzlmMGM5ZmEwZjBiYjU0ZWRmMzNmODdjOGM1YTFmNDJjMDM1MGEzMGQ2OGY3ZTk2NzAyM2UzNGU0OTVhOGViZjUxMDEwMzZkMGZkNjZlM2IwYThjN2M2MWI2NWZjZWVhZjQ4N2FiM2NkMWI1YjdiNTBiZWI3OTcwCgQKAhgACgQKAlIACnEKb2ptCl0KWzpZaW5zdHJ1bWVudC1teGRjamM1Njo6MTIyMGE1NDQzMDNhOTRiZWY0ZGFiYmJlOWVjMmQzNWU0NjEyZWNhMjYwZGRjM2FmNTEyMThkNDU4ZjhkNjIwMGUyYmEKDAoKQghUZXN0Q29pbgpWClQ6UmZlZS1teGRjamM1Njo6MTIyMGE1NDQzMDNhOTRiZWY0ZGFiYmJlOWVjMmQzNWU0NjEyZWNhMjYwZGRjM2FmNTEyMThkNDU4ZjhkNjIwMGUyYmEKBAoCGAAqUmZlZS1teGRjamM1Njo6MTIyMGE1NDQzMDNhOTRiZWY0ZGFiYmJlOWVjMmQzNWU0NjEyZWNhMjYwZGRjM2FmNTEyMThkNDU4ZjhkNjIwMGUyYmEqUWdnLW14ZGNqYzU2OjoxMjIwYTU0NDMwM2E5NGJlZjRkYWJiYmU5ZWMyZDM1ZTQ2MTJlY2EyNjBkZGMzYWY1MTIxOGQ0NThmOGQ2MjAwZTJiYTnRLdLEC2IGAEIqCiYKJAgBEiDHfPw0DfrDMv8lfhOY8qidqJVtzEeHITFiZBYLl6MxOBAe",
  synchronizerId:
    "synchronizer-1::12203211a0c5e0ccb8d536f4060d9c2088a2af11e6c7db759d7ad742d39fc15445ae",
  payload: {
    guardianGovernance:
      "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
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
        "instrument-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
      id: "TestCoin",
    },
    feeRecipient:
      "fee-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
    genesisGuardianSetIndex: "0",
  },
} as const;

/** The EmitterRegistry as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_EMITTER_REGISTRY = {
  role: "EmitterRegistry",
  templateId:
    "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:EmitterRegistry",
  contractId:
    "002e2f6c3b2f7574a9149443f013c8f86b72ea1cdef29ef46be79958233588a784ca1212204ae061b2bad730209d13dc90b18e9e2979be2b2969342a58bb2bd3cab0084682",
  createdEventBlob:
    "CgMyLjESkgQKRQAuL2w7L3V0qRSUQ/ATyPhrcuoc3vKe9GvnmVgjNYinhMoSEiBK4GGyutcwIJ0T3JCxjp4peb4rKWk0Kli7K9PKsAhGghINd29ybWhvbGUtY29yZRpqCkAwMTlhNTZlNzI1ZWEwZjg0ZjBhNWRlOWFhNDhhMDdkYTdhMDU2YTQwMjBjNjUyNzZjYzExMGY3YTY0ZTg3ZTNhEghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaD0VtaXR0ZXJSZWdpc3RyeSLFAWrCAQpVClM6UWdnLW14ZGNqYzU2OjoxMjIwYTU0NDMwM2E5NGJlZjRkYWJiYmU5ZWMyZDM1ZTQ2MTJlY2EyNjBkZGMzYWY1MTIxOGQ0NThmOGQ2MjAwZTJiYQpdCls6WWluc3RydW1lbnQtbXhkY2pjNTY6OjEyMjBhNTQ0MzAzYTk0YmVmNGRhYmJiZTllYzJkMzVlNDYxMmVjYTI2MGRkYzNhZjUxMjE4ZDQ1OGY4ZDYyMDBlMmJhCgQKAhgCCgQKAhgAKlFnZy1teGRjamM1Njo6MTIyMGE1NDQzMDNhOTRiZWY0ZGFiYmJlOWVjMmQzNWU0NjEyZWNhMjYwZGRjM2FmNTEyMThkNDU4ZjhkNjIwMGUyYmE5RiLXxAtiBgBCKgomCiQIARIg3qLyi4KE0WXg6ZUX/paU94tskcv3cv1JIvmBl4XfSRsQHg==",
  synchronizerId:
    "synchronizer-1::12203211a0c5e0ccb8d536f4060d9c2088a2af11e6c7db759d7ad742d39fc15445ae",
  payload: {
    guardianGovernance:
      "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
    onboardingFeeAdmin:
      "instrument-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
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
          offset: 686,
          nodeId: 10,
          contractId:
            "006cd5846fa6502a10d6cbd034ea016ff3fafd499e35b68ca73a484ebb94e501dcca121220207f53f8fbfcfb2365a5b6be092958a49d230be4c36ff493b39252226f1b0411",
          templateId:
            "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:Emitter",
          contractKey: null,
          contractKeyHash: "",
          createArgument: {
            guardianGovernance:
              "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
            owner:
              "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
            emitterId: "0",
            emitterAddress: {
              tag: "EmitterAddress",
              value: "13d84ee6853d9ec95e65a2ef226d9f40bb985834bf5c090bb0ef9583c346248d",
            },
            sequence: "0",
          },
          createdEventBlob: "",
          interfaceViews: [],
          witnessParties: [
            "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
          ],
          signatories: [
            "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
            "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
          ],
          observers: [],
          createdAt: "2026-12-07T14:09:08.684940Z",
          packageName: "wormhole-core",
          representativePackageId:
            "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a",
          acsDelta: true,
        },
        synchronizerId:
          "synchronizer-1::12203211a0c5e0ccb8d536f4060d9c2088a2af11e6c7db759d7ad742d39fc15445ae",
        reassignmentCounter: 0,
      },
    },
    streamContinuationToken: "CgMI5AcSBBOD9g4=",
  },
];

/** POST /v2/updates/update-by-id of a publish (ledger effects, read as the publisher) */
export const SANDBOX_PUBLISH_UPDATE = {
  update: {
    Transaction: {
      value: {
        updateId: "12203960fb1c25081b8f98819d7c89f6324485b834bad54476b293044cf1947265ed",
        commandId: "wormhole-sdk-589499a0f8cdbfbd7a2e11673f5635f8059f3252843b0ddd34444f8d4a17f762",
        workflowId: "",
        effectiveAt: "2026-12-07T14:09:09.048042Z",
        events: [
          {
            ExercisedEvent: {
              offset: 689,
              nodeId: 0,
              contractId:
                "006cd5846fa6502a10d6cbd034ea016ff3fafd499e35b68ca73a484ebb94e501dcca121220207f53f8fbfcfb2365a5b6be092958a49d230be4c36ff493b39252226f1b0411",
              templateId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:Emitter",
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
                  "0097aa66591b847db947cf27f937cb8149986225a7068b7384551162db374e3476ca12122014265f9ef6709e267862855778bd150ed4007e8e1dc6fe70515ebf28c25968d8",
                payer:
                  "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              },
              actingParties: [
                "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              ],
              consuming: true,
              witnessParties: [
                "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              ],
              lastDescendantNodeId: 3,
              exerciseResult: {
                _1: "00a3bf55e61b1dbe52b8de3b7182f78e5b1bbce47bcdc2b8ee01de2bda4d9d68eeca12122024e78535551b696dbfa8ce03ea1a6fa0854fbd8d8f1b70915dc2cf54316701e9",
                _2: {
                  registrar:
                    "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
                  owner:
                    "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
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
              offset: 689,
              nodeId: 1,
              contractId:
                "0097aa66591b847db947cf27f937cb8149986225a7068b7384551162db374e3476ca12122014265f9ef6709e267862855778bd150ed4007e8e1dc6fe70515ebf28c25968d8",
              templateId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "GetGuardianGovernance",
              choiceArgument: {
                reader:
                  "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              },
              actingParties: [
                "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              ],
              lastDescendantNodeId: 1,
              exerciseResult:
                "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: false,
            },
          },
          {
            ExercisedEvent: {
              offset: 689,
              nodeId: 2,
              contractId:
                "0097aa66591b847db947cf27f937cb8149986225a7068b7384551162db374e3476ca12122014265f9ef6709e267862855778bd150ed4007e8e1dc6fe70515ebf28c25968d8",
              templateId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "ChargeMessageFee",
              choiceArgument: {
                payer:
                  "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              },
              actingParties: [
                "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              ],
              lastDescendantNodeId: 2,
              exerciseResult:
                "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              packageName: "wormhole-core",
              implementedInterfaces: [],
              acsDelta: false,
            },
          },
          {
            CreatedEvent: {
              offset: 689,
              nodeId: 3,
              contractId:
                "00a3bf55e61b1dbe52b8de3b7182f78e5b1bbce47bcdc2b8ee01de2bda4d9d68eeca12122024e78535551b696dbfa8ce03ea1a6fa0854fbd8d8f1b70915dc2cf54316701e9",
              templateId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:Emitter",
              contractKey: null,
              contractKeyHash: "",
              createArgument: {
                guardianGovernance:
                  "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
                owner:
                  "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
                emitterId: "0",
                emitterAddress: {
                  tag: "EmitterAddress",
                  value: "13d84ee6853d9ec95e65a2ef226d9f40bb985834bf5c090bb0ef9583c346248d",
                },
                sequence: "1",
              },
              createdEventBlob: "",
              interfaceViews: [],
              witnessParties: [
                "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              ],
              signatories: [
                "gg-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
                "publisher-mxdcjc56::1220a544303a94bef4dabbbe9ec2d35e4612eca260ddc3af51218d458f8d6200e2ba",
              ],
              observers: [],
              createdAt: "2026-12-07T14:09:09.048042Z",
              packageName: "wormhole-core",
              representativePackageId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a",
              acsDelta: true,
            },
          },
        ],
        offset: 689,
        synchronizerId:
          "synchronizer-1::12203211a0c5e0ccb8d536f4060d9c2088a2af11e6c7db759d7ad742d39fc15445ae",
        traceContext: {
          traceparent: "00-77b3a3ab5f8bf54e2cbcb31c11cfbd67-15133a53411653e3-03",
          tracestate: null,
        },
        recordTime: "2026-12-07T14:09:09.058668Z",
        externalTransactionHash: null,
        paidTrafficCost: 0,
        transactionHash: null,
      },
    },
  },
};
