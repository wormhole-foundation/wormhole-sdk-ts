import { applyChainsConfigConfigOverrides } from "@wormhole-foundation/sdk-connect";
import type { PlatformDefinition } from "../index.js";
import * as _canton from "@wormhole-foundation/sdk-canton";

function definition(
  Platform: typeof _canton.CantonPlatform,
): PlatformDefinition<typeof _canton._platform> {
  return {
    Address: _canton.CantonAddress,
    Platform,
    getSigner: _canton.getCantonSigner,
    protocols: {
      WormholeCore: () => import("@wormhole-foundation/sdk-canton-core"),
    },
    getChain: (network, chain, overrides?) =>
      new _canton.CantonChain(
        chain,
        new Platform(
          network,
          applyChainsConfigConfigOverrides(network, _canton._platform, {
            [chain]: overrides,
          }),
        ),
      ),
  };
}

export const canton: PlatformDefinition<typeof _canton._platform> = definition(
  _canton.CantonPlatform,
);

/**
 * The Canton platform definition with CantonPlatformOptions bound: the token provider, the
 * disclosure source or the URL of the core disclosure service, the readers of a transaction, the
 * pinned wormhole-core package ids. The chain config has no field for them, and a Wormhole
 * instance constructs each platform from the chain config alone.
 */
export function cantonWithOptions(
  options: _canton.CantonPlatformOptions,
): PlatformDefinition<typeof _canton._platform> {
  return definition(_canton.cantonPlatformWithOptions(options));
}

export default canton;
