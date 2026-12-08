/// <reference path="../../platforms/canton/src/index.ts" />
import type { CantonPlatformOptions } from "@wormhole-foundation/sdk-canton";
import type { PlatformDefinition } from "./index.js";
const canton = async (): Promise<PlatformDefinition<"Canton">> =>
  (await import("./platforms/canton.js")).default;

/**
 * A Canton platform loader with CantonPlatformOptions bound, for
 * `wormhole(network, [cantonWithOptions({ ... })], config)`: the token provider, the disclosure
 * source or the URL of the core disclosure service, the readers of a transaction, the pinned
 * wormhole-core package ids.
 */
export const cantonWithOptions =
  (options: CantonPlatformOptions) => async (): Promise<PlatformDefinition<"Canton">> =>
    (await import("./platforms/canton.js")).cantonWithOptions(options);

export default canton;
