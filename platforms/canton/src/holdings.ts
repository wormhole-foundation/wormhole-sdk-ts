// CIP-0056 holdings, read through the Holding interface view.
import {
  DAML_DECIMAL_SCALE,
  HOLDING_INTERFACE_ID,
  HOLDING_INTERFACE_MODULE_AND_ENTITY,
  HOLDINGS_MAX,
  INPUT_HOLDINGS_MAX,
} from "./constants.js";
import { decodeTime } from "./codec.js";
import type { CantonLedgerClient } from "./ledger.js";
import type { CantonInstrumentId } from "./types.js";
import { parseCantonContractId, parseCantonPartyId } from "./types.js";

/** One holding of a party, from its Holding interface view */
export interface CantonHolding {
  contractId: string;
  owner: string;
  instrumentId: CantonInstrumentId;
  /** The Daml Decimal amount as text */
  amount: string;
  /**
   * True when the holding has a lock that has not expired. A holding whose lock has expired
   * counts as unlocked: CIP-0056 registries should accept it as a transfer input.
   */
  locked: boolean;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function interfaceModuleAndEntity(interfaceId: string): string {
  const parts = interfaceId.split(":");
  return parts.length === 3 ? `${parts[1]}:${parts[2]}` : "";
}

/** Microseconds of a RelTime ({ microseconds: "<int>" }), or undefined when it is not one */
function relTimeMicroseconds(value: unknown): bigint | undefined {
  const microseconds = isObject(value) ? value["microseconds"] : undefined;
  if (typeof microseconds === "number" && Number.isSafeInteger(microseconds))
    return BigInt(microseconds);
  if (typeof microseconds === "string" && /^-?\d+$/.test(microseconds)) return BigInt(microseconds);
  return undefined;
}

function timeOrUndefined(value: unknown): Date | undefined {
  try {
    return decodeTime(value);
  } catch {
    return undefined;
  }
}

/**
 * True when the lock of a Holding view holds at `now`. A lock expires at `expiresAt` (an
 * inclusive deadline) or `expiresAfter` after the holding was created, whichever is earlier. A
 * lock with neither never expires. A deadline that cannot be read counts as not reached, so the
 * holding stays locked.
 */
export function lockIsActive(lock: unknown, createdAt: unknown, now: Date): boolean {
  if (lock === null || lock === undefined) return false;
  if (!isObject(lock)) return true;
  const nowMs = now.getTime();
  const expiresAt = lock["expiresAt"];
  if (expiresAt !== null && expiresAt !== undefined) {
    const deadline = timeOrUndefined(expiresAt);
    if (deadline && deadline.getTime() <= nowMs) return false;
  }
  const expiresAfter = lock["expiresAfter"];
  if (expiresAfter !== null && expiresAfter !== undefined) {
    const microseconds = relTimeMicroseconds(expiresAfter);
    const created = timeOrUndefined(createdAt);
    // Round the duration up to a millisecond: decodeTime drops what is below one.
    if (
      microseconds !== undefined &&
      created &&
      BigInt(created.getTime()) + (microseconds + 999n) / 1000n + 1n <= BigInt(nowMs)
    )
      return false;
  }
  return true;
}

/**
 * Holdings owned by the party, from an active-contracts response read with the Holding interface
 * filter and its view. Entries without a Holding view or owned by another party are skipped.
 * `now` decides whether a lock has expired; it defaults to the local clock. The ledger decides by
 * ledger time, so a transfer that uses a holding whose lock expired a moment ago can still be
 * rejected and succeed on a retry.
 */
export function parseHoldings(
  activeContracts: unknown,
  owner: string,
  now: Date = new Date(),
): CantonHolding[] {
  if (!Array.isArray(activeContracts)) throw new Error("active-contracts response is not an array");
  if (activeContracts.length > HOLDINGS_MAX)
    throw new Error(`the party has more than ${HOLDINGS_MAX} holdings; merge holdings first`);
  const holdings: CantonHolding[] = [];
  for (const entry of activeContracts) {
    const contractEntry = isObject(entry) ? entry["contractEntry"] : undefined;
    const active = isObject(contractEntry) ? contractEntry["JsActiveContract"] : undefined;
    const createdEvent = isObject(active) ? active["createdEvent"] : undefined;
    if (!isObject(createdEvent)) continue;
    const views = Array.isArray(createdEvent["interfaceViews"])
      ? createdEvent["interfaceViews"]
      : [];
    const holdingView = views.find(
      (view: unknown) =>
        isObject(view) &&
        typeof view["interfaceId"] === "string" &&
        interfaceModuleAndEntity(view["interfaceId"]) === HOLDING_INTERFACE_MODULE_AND_ENTITY,
    ) as Record<string, unknown> | undefined;
    const viewValue = holdingView?.["viewValue"];
    if (!isObject(viewValue) || viewValue["owner"] !== owner) continue;
    const instrumentId = viewValue["instrumentId"];
    if (
      typeof viewValue["amount"] !== "string" ||
      !isObject(instrumentId) ||
      typeof instrumentId["admin"] !== "string" ||
      typeof instrumentId["id"] !== "string"
    )
      continue;
    holdings.push({
      contractId: parseCantonContractId(String(createdEvent["contractId"])),
      owner,
      instrumentId: { admin: parseCantonPartyId(instrumentId["admin"]), id: instrumentId["id"] },
      amount: viewValue["amount"],
      locked: lockIsActive(viewValue["lock"], createdEvent["createdAt"], now),
    });
  }
  return holdings;
}

/**
 * Reads the CIP-0056 holdings the party owns, through the Holding interface view. The request has
 * no paging: a party with more holdings (of all instruments) than the participant's
 * `http-list-max-elements-limit` (default 200) gets an error that says so, never a partial list.
 */
export async function readHoldings(
  ledger: CantonLedgerClient,
  owner: string,
  now: Date = new Date(),
): Promise<CantonHolding[]> {
  const response = await ledger.activeContractsResponse(owner, {
    kind: "interface",
    interfaceId: HOLDING_INTERFACE_ID,
    includeInterfaceView: true,
  });
  return parseHoldings(response, owner, now);
}

export function sameInstrument(left: CantonInstrumentId, right: CantonInstrumentId): boolean {
  return left.admin === right.admin && left.id === right.id;
}

/**
 * Daml Decimal text to raw units of `decimals` digits. A non-zero digit past `decimals` is
 * rejected; a negative amount is rejected.
 */
export function holdingAmountRaw(
  amountDecimal: string,
  decimals: number = DAML_DECIMAL_SCALE,
): bigint {
  if (!Number.isInteger(decimals) || decimals < 0) throw new Error(`invalid decimals ${decimals}`);
  const match = /^(\d+)(?:\.(\d+))?$/.exec(amountDecimal);
  if (!match) throw new Error(`holding amount "${amountDecimal}" is not a non-negative Decimal`);
  const fractionDigits = match[2] ?? "";
  if (/[^0]/.test(fractionDigits.slice(decimals)))
    throw new Error(`holding amount "${amountDecimal}" exceeds ${decimals} decimals`);
  return BigInt(match[1]! + fractionDigits.slice(0, decimals).padEnd(decimals, "0"));
}

/** True when the Daml Decimal text has no non-zero digit past `decimals` fractional digits */
function fitsDecimals(amountDecimal: string, decimals: number): boolean {
  const fractionDigits = /^\d+(?:\.(\d+))?$/.exec(amountDecimal)?.[1] ?? "";
  return !/[^0]/.test(fractionDigits.slice(decimals));
}

/**
 * Unlocked holdings of the instrument, largest first (contract id order among equal amounts),
 * until their sum covers the amount. Largest first uses the fewest inputs, so small holdings
 * cannot crowd a sufficient one out of the `maxInputs` limit. A holding with a non-zero digit
 * past `decimals` is never selected, so one such holding cannot block the others. Throws when
 * the `maxInputs` largest eligible holdings do not cover the amount.
 */
export function selectInputHoldings(
  holdings: readonly CantonHolding[],
  instrumentId: CantonInstrumentId,
  rawAmount: bigint,
  decimals: number,
  maxInputs: number = INPUT_HOLDINGS_MAX,
): string[] {
  const unlocked = holdings.filter(
    (holding) => !holding.locked && sameInstrument(holding.instrumentId, instrumentId),
  );
  // The order compares amounts at the full scale of a Daml Decimal, which every holding amount
  // fits; a selected holding must fit `decimals`.
  const candidates = unlocked
    .filter((holding) => fitsDecimals(holding.amount, decimals))
    .map((holding) => ({ holding, size: holdingAmountRaw(holding.amount, DAML_DECIMAL_SCALE) }))
    .sort((left, right) =>
      left.size !== right.size
        ? left.size > right.size
          ? -1
          : 1
        : left.holding.contractId < right.holding.contractId
        ? -1
        : left.holding.contractId > right.holding.contractId
        ? 1
        : 0,
    );
  const selected: string[] = [];
  let selectedRaw = 0n;
  for (const { holding } of candidates) {
    if (selectedRaw >= rawAmount) break;
    if (selected.length === maxInputs) break;
    selected.push(holding.contractId);
    selectedRaw += holdingAmountRaw(holding.amount, decimals);
  }
  if (selectedRaw < rawAmount) {
    const skipped = unlocked.length - candidates.length;
    throw new Error(
      `unlocked holdings of ${instrumentId.id} (admin ${instrumentId.admin}) cover ${selectedRaw} raw in ${maxInputs} holdings or fewer; ${rawAmount} raw needed` +
        (skipped > 0
          ? `; ${skipped} holding(s) with more than ${decimals} decimals were not used`
          : ""),
    );
  }
  return selected;
}

/** Sum of the unlocked holdings of the instrument, in raw units of `decimals` digits */
export function unlockedBalance(
  holdings: readonly CantonHolding[],
  instrumentId: CantonInstrumentId,
  decimals: number = DAML_DECIMAL_SCALE,
): bigint {
  return holdings
    .filter((holding) => !holding.locked && sameInstrument(holding.instrumentId, instrumentId))
    .reduce((sum, holding) => sum + holdingAmountRaw(holding.amount, decimals), 0n);
}
