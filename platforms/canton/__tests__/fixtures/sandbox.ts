// Responses recorded from a Canton 3.7.3 sandbox (dpm sandbox, JSON Ledger API) by the opt-in
// integration test of the core protocol (protocols/core/__tests__/integration/sandbox.test.ts,
// CANTON_FIXTURE_OUT), with wormhole-core 0.13.0 (package 2b142817). Recorded 2026-12-04. The parties are throwaway
// sandbox parties; the guardian key is a test key.
// Re-pinned to wormhole-core 0.14.0 (package 019a56e7) by substitution of the package id in the
// template ids and created event blobs; the 0.14.0 templates have the 0.13.0 fields. The contract
// ids keep their 0.13.0 suffixes, so a ledger rejects these blobs. Re-record before a live use.

/** The guardianGovernance party of the recorded core */
export const SANDBOX_GG =
  "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f";
/** The fee recipient (feeCustody), the second CoreState signatory */
export const SANDBOX_FEE =
  "fee-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f";
/** The publisher: owner of the recorded Emitter, not a CoreState stakeholder */
export const SANDBOX_PUBLISHER =
  "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f";
/** The one guardian of set 0 */
export const SANDBOX_GUARDIAN_ADDRESS = "befa429d57cd18b7f8a4d91a2da9ab4af05d0fbe";

/** The CoreState as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_CORE_STATE = {
  role: "CoreState",
  templateId:
    "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:CoreState",
  contractId:
    "00f9fe41a2c934aa4f05e7badd06ede903b7300ee6ef10c9fc0389a93fad6b5ed9ca12122043e145563da586e1f4e772bc91c5fa7a62f20fd3dc4d859f09b513e4dff0e1c4",
  createdEventBlob:
    "CgMyLjES0QgKRQD5/kGiyTSqTwXnut0G7ekDtzAO5u8QyfwDiak/rWte2coSEiBD4UVWPaWG4fTncryRxfp6YvIP09xNhZ8JtRPk3/DhxBINd29ybWhvbGUtY29yZRpkCkAwMTlhNTZlNzI1ZWEwZjg0ZjBhNWRlOWFhNDhhMDdkYTdhMDU2YTQwMjBjNjUyNzZjYzExMGY3YTY0ZTg3ZTNhEghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaCUNvcmVTdGF0ZSK2BWqzBQpVClM6UWdnLW14OTRxcnI5OjoxMjIwMzZkZjE1ZTg0YWY1Y2MwYTQzYWE4MDc5NzFlNDA2OWQyYjExZDBjOTUyNWI0M2ViMTczNDkxMDJlOTI1MGM0ZgoFCgMYlgEKBAoCGAIKWApWclQKDkVtaXR0ZXJBZGRyZXNzEkJCQDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDQKBAoCGAAKjwIKjAJiiQIKhgIKAhgAEv8BavwBCvkBCvYBWvMBCvABau0BCkEKP3I9Cg9HdWFyZGlhbkFkZHJlc3MSKkIoYmVmYTQyOWQ1N2NkMThiN2Y4YTRkOTFhMmRhOWFiNGFmMDVkMGZiZQqnAQqkAVKhAQqeAXKbAQoRR3VhcmRpYW5QdWJsaWNLZXkShQFCggEwNGQ0YTQ2Mjk5NzlmMGM5ZmEwZjBiYjU0ZWRmMzNmODdjOGM1YTFmNDJjMDM1MGEzMGQ2OGY3ZTk2NzAyM2UzNGU0OTVhOGViZjUxMDEwMzZkMGZkNjZlM2IwYThjN2M2MWI2NWZjZWVhZjQ4N2FiM2NkMWI1YjdiNTBiZWI3OTcwCgQKAhgACgQKAlIACnEKb2ptCl0KWzpZaW5zdHJ1bWVudC1teDk0cXJyOTo6MTIyMDM2ZGYxNWU4NGFmNWNjMGE0M2FhODA3OTcxZTQwNjlkMmIxMWQwYzk1MjViNDNlYjE3MzQ5MTAyZTkyNTBjNGYKDAoKQghUZXN0Q29pbgpWClQ6UmZlZS1teDk0cXJyOTo6MTIyMDM2ZGYxNWU4NGFmNWNjMGE0M2FhODA3OTcxZTQwNjlkMmIxMWQwYzk1MjViNDNlYjE3MzQ5MTAyZTkyNTBjNGYKBAoCGAAqUmZlZS1teDk0cXJyOTo6MTIyMDM2ZGYxNWU4NGFmNWNjMGE0M2FhODA3OTcxZTQwNjlkMmIxMWQwYzk1MjViNDNlYjE3MzQ5MTAyZTkyNTBjNGYqUWdnLW14OTRxcnI5OjoxMjIwMzZkZjE1ZTg0YWY1Y2MwYTQzYWE4MDc5NzFlNDA2OWQyYjExZDBjOTUyNWI0M2ViMTczNDkxMDJlOTI1MGM0ZjnHE2Vo0GEGAEIqCiYKJAgBEiDkROEKwFIE6hnUwmX92nTzlbOC8R/5RNBh0H4tkzU51hAe",
  synchronizerId:
    "synchronizer-1::1220d5f69016d9188484ce32f8d30d5b59aeecd289134064aa48d245c41424f0adc6",
  payload: {
    guardianGovernance:
      "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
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
        "instrument-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
      id: "TestCoin",
    },
    feeRecipient:
      "fee-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
    genesisGuardianSetIndex: "0",
  },
} as const;

/** The EmitterRegistry as AcsDisclosureSource returned it, read as guardianGovernance */
export const SANDBOX_EMITTER_REGISTRY = {
  role: "EmitterRegistry",
  templateId:
    "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:EmitterRegistry",
  contractId:
    "00efeabb020791715720e909c4f7b2aacada6b611d92e20580a8dd19b341ec8396ca121220f28b77bdf93391b63025c2340f6567987fb92a1368964ff6f10f421319e361a2",
  createdEventBlob:
    "CgMyLjESkgQKRQDv6rsCB5FxVyDpCcT3sqrK2mthHZLiBYCo3RmzQeyDlsoSEiDyi3e9+TORtjAlwjQPZWeYf7kqE2iWT/bxD0ITGeNhohINd29ybWhvbGUtY29yZRpqCkAwMTlhNTZlNzI1ZWEwZjg0ZjBhNWRlOWFhNDhhMDdkYTdhMDU2YTQwMjBjNjUyNzZjYzExMGY3YTY0ZTg3ZTNhEghXb3JtaG9sZRIEQ29yZRIFU3RhdGUaD0VtaXR0ZXJSZWdpc3RyeSLFAWrCAQpVClM6UWdnLW14OTRxcnI5OjoxMjIwMzZkZjE1ZTg0YWY1Y2MwYTQzYWE4MDc5NzFlNDA2OWQyYjExZDBjOTUyNWI0M2ViMTczNDkxMDJlOTI1MGM0ZgpdCls6WWluc3RydW1lbnQtbXg5NHFycjk6OjEyMjAzNmRmMTVlODRhZjVjYzBhNDNhYTgwNzk3MWU0MDY5ZDJiMTFkMGM5NTI1YjQzZWIxNzM0OTEwMmU5MjUwYzRmCgQKAhgCCgQKAhgAKlFnZy1teDk0cXJyOTo6MTIyMDM2ZGYxNWU4NGFmNWNjMGE0M2FhODA3OTcxZTQwNjlkMmIxMWQwYzk1MjViNDNlYjE3MzQ5MTAyZTkyNTBjNGY5zOV2aNBhBgBCKgomCiQIARIgJDWbxbCujFL34CFxmlBVzyJKC0wP0TEi1sURp/iinOcQHg==",
  synchronizerId:
    "synchronizer-1::1220d5f69016d9188484ce32f8d30d5b59aeecd289134064aa48d245c41424f0adc6",
  payload: {
    guardianGovernance:
      "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
    onboardingFeeAdmin:
      "instrument-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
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
          nodeId: 10,
          contractId:
            "0064c59bc9f72c39ee110f4f27bc9a1873c21eab49063cb212c0617cb7f4e1cbfaca1212205d2b3b4a9cf59f202e961fdd2d60b1c3034e544388471c7dc414374070c4325d",
          templateId:
            "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:Emitter",
          contractKey: null,
          contractKeyHash: "",
          createArgument: {
            guardianGovernance:
              "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
            owner:
              "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
            emitterId: "0",
            emitterAddress: {
              tag: "EmitterAddress",
              value: "10c30f12d23c17732e689a904b22403cb02215cdddb8c783417995e3c5d07df6",
            },
            sequence: "0",
          },
          createdEventBlob: "",
          interfaceViews: [],
          witnessParties: [
            "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
          ],
          signatories: [
            "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
            "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
          ],
          observers: [],
          createdAt: "2026-12-04T15:19:56.317152Z",
          packageName: "wormhole-core",
          representativePackageId:
            "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a",
          acsDelta: true,
        },
        synchronizerId:
          "synchronizer-1::1220d5f69016d9188484ce32f8d30d5b59aeecd289134064aa48d245c41424f0adc6",
        reassignmentCounter: 0,
      },
    },
    streamContinuationToken: "CgIIGBIEssWNxA==",
  },
];

/** POST /v2/updates/update-by-id of a publish (ledger effects, read as the publisher) */
export const SANDBOX_PUBLISH_UPDATE = {
  update: {
    Transaction: {
      value: {
        updateId: "122058ac3131092215e7de3b84accdf1d6210209bfd23f3aa7d2624672441804a396",
        commandId: "wormhole-sdk-e242d2dd3034e2570536d866a31fc3f083d905f2d01c0e2c00352d9cd31dafe8",
        workflowId: "",
        effectiveAt: "2026-12-04T15:19:56.831570Z",
        events: [
          {
            ExercisedEvent: {
              offset: 54,
              nodeId: 0,
              contractId:
                "0064c59bc9f72c39ee110f4f27bc9a1873c21eab49063cb212c0617cb7f4e1cbfaca1212205d2b3b4a9cf59f202e961fdd2d60b1c3034e544388471c7dc414374070c4325d",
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
                  "00f9fe41a2c934aa4f05e7badd06ede903b7300ee6ef10c9fc0389a93fad6b5ed9ca12122043e145563da586e1f4e772bc91c5fa7a62f20fd3dc4d859f09b513e4dff0e1c4",
                payer:
                  "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              },
              actingParties: [
                "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              ],
              consuming: true,
              witnessParties: [
                "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              ],
              lastDescendantNodeId: 3,
              exerciseResult: {
                _1: "002167fe6feb94454af641f410682c733a1dd6458666412f7e7e386bb24ca9a1d1ca12122020c30b065c8db115ac5edcca571717f70e48b247879ec9580e9986cc2d00e2ff",
                _2: {
                  registrar:
                    "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
                  owner:
                    "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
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
                "00f9fe41a2c934aa4f05e7badd06ede903b7300ee6ef10c9fc0389a93fad6b5ed9ca12122043e145563da586e1f4e772bc91c5fa7a62f20fd3dc4d859f09b513e4dff0e1c4",
              templateId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "GetGuardianGovernance",
              choiceArgument: {
                reader:
                  "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              },
              actingParties: [
                "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              ],
              lastDescendantNodeId: 1,
              exerciseResult:
                "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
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
                "00f9fe41a2c934aa4f05e7badd06ede903b7300ee6ef10c9fc0389a93fad6b5ed9ca12122043e145563da586e1f4e772bc91c5fa7a62f20fd3dc4d859f09b513e4dff0e1c4",
              templateId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:CoreState",
              interfaceId: null,
              choice: "ChargeMessageFee",
              choiceArgument: {
                payer:
                  "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              },
              actingParties: [
                "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              ],
              consuming: false,
              witnessParties: [
                "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              ],
              lastDescendantNodeId: 2,
              exerciseResult:
                "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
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
                "002167fe6feb94454af641f410682c733a1dd6458666412f7e7e386bb24ca9a1d1ca12122020c30b065c8db115ac5edcca571717f70e48b247879ec9580e9986cc2d00e2ff",
              templateId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a:Wormhole.Core.State:Emitter",
              contractKey: null,
              contractKeyHash: "",
              createArgument: {
                guardianGovernance:
                  "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
                owner:
                  "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
                emitterId: "0",
                emitterAddress: {
                  tag: "EmitterAddress",
                  value: "10c30f12d23c17732e689a904b22403cb02215cdddb8c783417995e3c5d07df6",
                },
                sequence: "1",
              },
              createdEventBlob: "",
              interfaceViews: [],
              witnessParties: [
                "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              ],
              signatories: [
                "gg-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
                "publisher-mx94qrr9::122036df15e84af5cc0a43aa807971e4069d2b11d0c9525b43eb17349102e9250c4f",
              ],
              observers: [],
              createdAt: "2026-12-04T15:19:56.831570Z",
              packageName: "wormhole-core",
              representativePackageId:
                "019a56e725ea0f84f0a5de9aa48a07da7a056a4020c65276cc110f7a64e87e3a",
              acsDelta: true,
            },
          },
        ],
        offset: 54,
        synchronizerId:
          "synchronizer-1::1220d5f69016d9188484ce32f8d30d5b59aeecd289134064aa48d245c41424f0adc6",
        traceContext: {
          traceparent: "00-177d2017a9b122f0cf52685a86d5aa69-4e2e3635323cbf0a-03",
          tracestate: null,
        },
        recordTime: "2026-12-04T15:19:56.848331Z",
        externalTransactionHash: null,
        paidTrafficCost: 0,
        transactionHash: null,
      },
    },
  },
};
