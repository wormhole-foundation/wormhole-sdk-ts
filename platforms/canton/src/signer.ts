import type {
  Network,
  SignAndSendSigner,
  TxHash,
  UnsignedTransaction,
} from "@wormhole-foundation/sdk-connect";
import { SUBMIT_MAX_ATTEMPTS, SUBMIT_REBUILD_DELAY_MS } from "./constants.js";
import type { CantonLedgerClient, JsTransaction } from "./ledger.js";
import {
  CantonLedgerError,
  CantonTokenProviderError,
  isDefiniteLedgerRejection,
  isDuplicateCommandError,
  isInactiveContractError,
} from "./ledger.js";
import type { CantonChains } from "./types.js";
import { _platform, parseCantonPartyId } from "./types.js";
import type { CantonCommandEnvelope, CantonUnsignedTransaction } from "./unsignedTransaction.js";
import { checkCommandEnvelope } from "./unsignedTransaction.js";

export interface CantonLocalSignerOptions {
  /** Submissions of one transaction, rebuilds included (default 3) */
  maxAttempts?: number;
  /**
   * Milliseconds to wait before the first rebuild (default 1000); the n-th rebuild waits n times
   * as long. 0 rebuilds at once.
   */
  rebuildDelayMs?: number;
  /** User id for a token that is not a user token; set on envelopes that have none */
  userId?: string;
  /** Called with each committed transaction, e.g. to read choice results */
  onTransaction?: (transaction: JsTransaction) => void;
}

/**
 * A submission whose result is unknown: the command may have committed, or may still commit.
 * There was no answer (a timeout, a network failure, an unreadable response), or the answer was
 * neither a definite refusal nor a duplicate (see isDefiniteLedgerRejection: an HTTP 5xx, 408 or
 * 429, or an error code that does not settle the result). `cause` is the underlying error; for an
 * HTTP answer it is the CantonLedgerError.
 */
export class CantonSubmitResultUnknownError extends Error {
  constructor(
    readonly commandId: string,
    cause: unknown,
  ) {
    super(
      `Canton submit of command ${commandId}: result unknown (${
        cause instanceof Error ? cause.message : String(cause)
      }). ` +
        `The participant deduplicates a resubmission under the same command id only within its deduplication period; ` +
        `after that period, a resubmission can commit again. ` +
        `Check the ledger for command id ${commandId} before you resubmit.`,
      { cause },
    );
    this.name = "CantonSubmitResultUnknownError";
  }
}

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Signer for a party local to the participant: the participant signs, and a token with actAs
 * rights for the party authorises the submission. Each transaction goes through submit-and-wait;
 * the result is the update id. When the ledger reports an inactive or locked contract and the
 * transaction has a rebuild function, the signer waits, rebuilds it with fresh contract ids and
 * resubmits it under the first command id, a bounded number of times. A definite verdict of the
 * ledger is rethrown as its CantonLedgerError: a refusal for good, or DUPLICATE_COMMAND, which
 * says that an earlier submission under this command id was accepted (isDuplicateCommandError).
 * A failure that leaves the result open (no answer, or an answer that is not such a verdict, such
 * as HTTP 504) is a CantonSubmitResultUnknownError. A token provider failure
 * (CantonTokenProviderError) and an error thrown by onTransaction are rethrown as they are.
 */
export class CantonLocalSigner<N extends Network, C extends CantonChains>
  implements SignAndSendSigner<N, C>
{
  private readonly maxAttempts: number;
  private readonly rebuildDelayMs: number;

  constructor(
    private readonly _chain: C,
    private readonly _ledger: CantonLedgerClient,
    private readonly _party: string,
    private readonly _options: CantonLocalSignerOptions = {},
  ) {
    parseCantonPartyId(_party);
    this.maxAttempts = _options.maxAttempts ?? SUBMIT_MAX_ATTEMPTS;
    if (!Number.isInteger(this.maxAttempts) || this.maxAttempts < 1)
      throw new Error(`maxAttempts must be a positive integer, got ${this.maxAttempts}`);
    this.rebuildDelayMs = _options.rebuildDelayMs ?? SUBMIT_REBUILD_DELAY_MS;
    if (!Number.isFinite(this.rebuildDelayMs) || this.rebuildDelayMs < 0)
      throw new Error(`rebuildDelayMs must not be negative, got ${this.rebuildDelayMs}`);
  }

  chain(): C {
    return this._chain;
  }

  address(): string {
    return this._party;
  }

  async signAndSend(txs: UnsignedTransaction<N, C>[]): Promise<TxHash[]> {
    const updateIds: TxHash[] = [];
    for (const tx of txs)
      updateIds.push(await this.submitOne(tx as CantonUnsignedTransaction<N, C>));
    return updateIds;
  }

  private checkEnvelope(envelope: CantonCommandEnvelope): void {
    checkCommandEnvelope(envelope);
    if (!envelope.actAs.includes(this._party))
      throw new Error(
        `The command acts as ${envelope.actAs.join(", ")}, not as the signer ${this._party}`,
      );
  }

  private async submitOne(tx: CantonUnsignedTransaction<N, C>): Promise<TxHash> {
    let envelope = tx.transaction;
    this.checkEnvelope(envelope);
    const commandId = envelope.commandId;
    for (let attempt = 1; ; attempt++) {
      const commands = {
        ...envelope,
        commandId,
        ...(envelope.userId === undefined && this._options.userId !== undefined
          ? { userId: this._options.userId }
          : {}),
      };
      let transaction: JsTransaction;
      try {
        transaction = await this._ledger.submitAndWaitForTransaction(commands);
      } catch (err) {
        // The token provider failed before the request was sent: nothing was submitted.
        if (err instanceof CantonTokenProviderError) throw err;
        // An inactive or locked contract: the command did not commit. A rebuild resolves the
        // successor; the wait gives it time to reach the source of the rebuild, so the attempts
        // are not spent on the contract id that was just rejected.
        if (
          err instanceof CantonLedgerError &&
          isInactiveContractError(err) &&
          tx.rebuild &&
          attempt < this.maxAttempts
        ) {
          if (this.rebuildDelayMs > 0) await sleep(this.rebuildDelayMs * attempt);
          envelope = await tx.rebuild();
          this.checkEnvelope(envelope);
          continue;
        }
        // A definite refusal: the command did not and will not commit.
        if (isDefiniteLedgerRejection(err)) throw err;
        // A duplicate: an earlier submission under this command id was accepted, and this one
        // did not commit again. The result is known, so the caller gets the ledger's own error.
        if (isDuplicateCommandError(err)) throw err;
        // No answer (timeout, network failure, unreadable response), or an answer that does not
        // settle the result (HTTP 5xx, 408, 429, an unlisted error code): the command may have
        // committed, or may still commit.
        throw new CantonSubmitResultUnknownError(commandId, err);
      }
      // Outside the try: the transaction is committed, so an error of the callback is the
      // callback's own and not an unknown result of the submission.
      this._options.onTransaction?.(transaction);
      return transaction.updateId;
    }
  }
}

export interface CantonSignerOptions extends CantonLocalSignerOptions {
  chain?: CantonChains;
}

/**
 * A local-party signer. `party` is the party id the participant hosts; the ledger client's token
 * must carry actAs rights for it.
 */
export async function getCantonSigner(
  rpc: CantonLedgerClient,
  party: string,
  options: CantonSignerOptions = {},
): Promise<SignAndSendSigner<Network, CantonChains>> {
  const { chain, ...signerOptions } = options;
  return new CantonLocalSigner(chain ?? _platform, rpc, party, signerOptions);
}
