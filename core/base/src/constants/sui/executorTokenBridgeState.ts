import { constMap } from "../../utils/index.js";
import type { MapLevels } from "../../utils/index.js";
import type { Network } from "../networks.js";
import type { Chain } from "../chains.js";

export type SuiTokenBridgeRelayer = {
  // Token Bridge Relayer V4 State object ID
  readonly relayerStateId: string;
  // Token Bridge Relayer V4 Package ID
  readonly relayerPackageId: string;
  //Token Bridge Relayer V4 Emitter Cap, used as dstTransferRecipient
  readonly relayerEmitterCap: string;
};

export type SuiExecutorTokenBridgeState = SuiTokenBridgeRelayer & {
  // PTB Resolver State ID, used as dstExecutionAddress
  readonly ptbResolverStateId: string;
};

export const _suiExecutorTokenBridgeState = [
  [
    "Testnet",
    {
      relayerStateId: "0xae0d664920a60c42c89f1e7d00aee5006f0af4b4464be37c497853728f211d51",
      relayerPackageId: "0xb4b86c12d4ee0a813d976fb452b7afb325a2b381d00ccb2e54c5342f5ef2e684",
      ptbResolverStateId: "0x4e15d83d4f2de26351c85720a97a899e76b914225cb974ff500b53d40d7b6758",
      relayerEmitterCap: "0x3f58fae5151559978a9583104a5805593b94fa0e6b384085771a81ec62dad7fa",
    },
  ],
  [
    "Mainnet",
    {
      relayerStateId: "0xbca728c3b261a17801e341616284a9cf9fac6198a72b7c9dcb2dc7fa8e896be1",
      relayerPackageId: "0xb1e0242df1d0f762feeed0e54a9c694fa7517babf3e9ab02547a9bac941330d7",
      ptbResolverStateId: "0x7ac9cef7a5a010823f6a20d1005225fec5301e2e19a1b938aa8845a2666b1393",
      relayerEmitterCap: "0x7b3dd80074dddf3fc83f5b999fd0d9e578df2b14085df99360f7ff80ab9a3328",
    },
  ],
] as const satisfies MapLevels<[Network, SuiExecutorTokenBridgeState]>;

export const suiExecutorTokenBridgeState = constMap(_suiExecutorTokenBridgeState, [0, 1]);

// Only for the redemption of transfers that name these relayers.
const retiredSuiTokenBridgeRelayers: Partial<Record<Network, readonly SuiTokenBridgeRelayer[]>> = {
  Mainnet: [
    {
      relayerStateId: "0x7f777663622c2570ca6168d68caa56403efc6b97cb9cb314939b7f7701136e0d",
      relayerPackageId: "0x9b68b36399a3cd87680878d72253b3e8fdf82edb8ed74f7ec440b8bddd51f85d",
      relayerEmitterCap: "0xf5dffae04382c0c14379d551696f0751310c7fc35f454cc29263a4c862c82c82",
    },
  ],
};

export function getSuiTokenBridgeRelayer(
  network: Network,
  relayerEmitterCap: string,
): SuiTokenBridgeRelayer {
  const relayer = [
    suiExecutorTokenBridgeState.get(network),
    ...(retiredSuiTokenBridgeRelayers[network] ?? []),
  ].find((candidate) => candidate?.relayerEmitterCap === relayerEmitterCap);
  if (!relayer) {
    throw new Error(`Unknown Sui Token Bridge relayer on ${network}: ${relayerEmitterCap}`);
  }
  return relayer;
}

const pausedExecutorTokenBridgeDestinations: Partial<Record<Network, readonly Chain[]>> = {};

export function isExecutorTokenBridgeDestinationPaused(
  network: Network,
  destinationChain: Chain,
): boolean {
  return pausedExecutorTokenBridgeDestinations[network]?.includes(destinationChain) ?? false;
}

/**
 * Get the destination addresses for Executor Token Bridge transfers.
 * For Sui destinations, dstTransferRecipient (relayer emitter cap) and dstExecutionAddress (PTB resolver) are different.
 * For other chains, both addresses are the same (the relayer contract address).
 * Throws if transfers to the destination are paused.
 */
export function getExecutorTokenBridgeDestinationAddresses(
  network: "Mainnet" | "Testnet",
  destinationChain: Chain,
  dstRelayerAddress: string,
): { dstTransferRecipient: string; dstExecutionAddress: string } {
  if (isExecutorTokenBridgeDestinationPaused(network, destinationChain)) {
    throw new Error(
      `Executor Token Bridge transfers to ${destinationChain} are paused on ${network}`,
    );
  }
  if (destinationChain === "Sui") {
    const suiState = suiExecutorTokenBridgeState(network);
    return {
      dstTransferRecipient: suiState.relayerEmitterCap,
      dstExecutionAddress: suiState.ptbResolverStateId,
    };
  }
  return {
    dstTransferRecipient: dstRelayerAddress,
    dstExecutionAddress: dstRelayerAddress,
  };
}
