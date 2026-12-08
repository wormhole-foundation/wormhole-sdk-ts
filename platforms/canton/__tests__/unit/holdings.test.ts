import type { CantonHolding } from "../../src/holdings.js";
import {
  holdingAmountRaw,
  lockIsActive,
  parseHoldings,
  readHoldings,
  selectInputHoldings,
  unlockedBalance,
} from "../../src/holdings.js";
import { activeContractEntry, mockLedger } from "../mocks/ledger.js";

const OWNER = `alice::1220${"ab".repeat(32)}`;
const OTHER = `bob::1220${"cd".repeat(32)}`;
const ADMIN = `token-admin::1220${"ef".repeat(32)}`;
const OTHER_ADMIN = `other-admin::1220${"ef".repeat(32)}`;
const INSTRUMENT = { admin: ADMIN, id: "USD" };
const cid = (n: number) => `00${n.toString(16).padStart(64, "0")}`;
const HOLDING_INTERFACE = `${"12".repeat(32)}:Splice.Api.Token.HoldingV1:Holding`;

function holdingEvent(n: number, view: Record<string, unknown>, interfaceId = HOLDING_INTERFACE) {
  return {
    contractId: cid(n),
    templateId: `${"34".repeat(32)}:Token.Coin:Coin`,
    interfaceViews: [{ interfaceId, viewStatus: { code: 0 }, viewValue: view }],
  };
}

const view = (amount: string, extra: Record<string, unknown> = {}) => ({
  owner: OWNER,
  instrumentId: INSTRUMENT,
  amount,
  lock: null,
  meta: { values: {} },
  ...extra,
});

describe("parseHoldings", () => {
  it("reads the Holding views the owner owns", () => {
    const holdings = parseHoldings(
      [
        activeContractEntry(holdingEvent(1, view("5.0"))),
        activeContractEntry(holdingEvent(2, view("1.5", { lock: { holders: [ADMIN] } }))),
        activeContractEntry(holdingEvent(3, view("9.0", { owner: OTHER }))),
        activeContractEntry(holdingEvent(4, view("9.0"), `${"12".repeat(32)}:Other.Iface:Holding`)),
        activeContractEntry(holdingEvent(5, view("9.0", { amount: 9 }))),
        { contractEntry: { JsEmpty: {} } },
      ],
      OWNER,
    );
    expect(holdings).toEqual([
      { contractId: cid(1), owner: OWNER, instrumentId: INSTRUMENT, amount: "5.0", locked: false },
      { contractId: cid(2), owner: OWNER, instrumentId: INSTRUMENT, amount: "1.5", locked: true },
    ]);
  });

  it("refuses too many holdings and a malformed response", () => {
    expect(() => parseHoldings(new Array(1001).fill({}), OWNER)).toThrow(/more than 1000 holdings/);
    expect(() => parseHoldings({}, OWNER)).toThrow(/not an array/);
    expect(() =>
      parseHoldings(
        [
          activeContractEntry(
            holdingEvent(1, view("1", { instrumentId: { admin: "x", id: "USD" } })),
          ),
        ],
        OWNER,
      ),
    ).toThrow(/party id/);
  });
});

describe("locks", () => {
  const NOW = new Date("2026-12-08T12:00:00.000Z");
  const lock = (fields: Record<string, unknown>) => ({
    holders: [OTHER],
    expiresAt: null,
    expiresAfter: null,
    context: null,
    ...fields,
  });

  it("a holding with no lock, or with an expired lock, is unlocked", () => {
    expect(lockIsActive(null, undefined, NOW)).toBe(false);
    expect(lockIsActive(undefined, undefined, NOW)).toBe(false);
    // expiresAt is an inclusive deadline.
    expect(lockIsActive(lock({ expiresAt: "2026-12-08T12:00:00Z" }), undefined, NOW)).toBe(false);
    expect(lockIsActive(lock({ expiresAt: "2026-12-07T00:00:00Z" }), undefined, NOW)).toBe(false);
    // expiresAfter counts from the creation of the holding.
    expect(
      lockIsActive(
        lock({ expiresAfter: { microseconds: "3600000000" } }),
        "2026-12-08T10:00:00Z",
        NOW,
      ),
    ).toBe(false);
    // The earlier of the two deadlines decides.
    expect(
      lockIsActive(
        lock({ expiresAt: "2027-01-01T00:00:00Z", expiresAfter: { microseconds: "1000000" } }),
        "2026-12-08T10:00:00Z",
        NOW,
      ),
    ).toBe(false);
  });

  it("a lock that has not expired, never expires, or cannot be read holds", () => {
    expect(lockIsActive(lock({}), undefined, NOW)).toBe(true);
    expect(lockIsActive(lock({ expiresAt: "2026-12-08T12:00:00.001Z" }), undefined, NOW)).toBe(
      true,
    );
    expect(
      lockIsActive(
        lock({ expiresAfter: { microseconds: "7200000001" } }),
        "2026-12-08T10:00:00Z",
        NOW,
      ),
    ).toBe(true);
    // No creation time to count from, an unreadable deadline, a lock that is not a record.
    expect(lockIsActive(lock({ expiresAfter: { microseconds: "1" } }), undefined, NOW)).toBe(true);
    expect(lockIsActive(lock({ expiresAt: "yesterday" }), undefined, NOW)).toBe(true);
    expect(lockIsActive(lock({ expiresAfter: "1h" }), "2026-12-08T10:00:00Z", NOW)).toBe(true);
    expect(lockIsActive("locked", undefined, NOW)).toBe(true);
  });

  it("parseHoldings counts a holding with an expired lock as unlocked", () => {
    const entries = [
      activeContractEntry(
        holdingEvent(1, view("1.0", { lock: lock({ expiresAt: "2026-12-08T11:00:00Z" }) })),
      ),
      activeContractEntry(
        holdingEvent(2, view("2.0", { lock: lock({ expiresAt: "2026-12-08T13:00:00Z" }) })),
      ),
      activeContractEntry({
        ...holdingEvent(3, view("4.0", { lock: lock({ expiresAfter: { microseconds: "60" } }) })),
        createdAt: "2026-12-08T11:59:00Z",
      }),
    ];
    const parsed = parseHoldings(entries, OWNER, NOW);
    expect(parsed.map((holding) => holding.locked)).toEqual([false, true, false]);
    expect(unlockedBalance(parsed, INSTRUMENT, 0)).toBe(5n);
  });
});

describe("readHoldings", () => {
  it("says what to do when the party has more holdings than the participant lists", async () => {
    const { ledger } = mockLedger({
      "/v2/state/ledger-end": [{ json: { offset: 9 } }],
      "/v2/state/active-contracts": [
        {
          status: 413,
          json: { code: "JSON_API_MAXIMUM_LIST_ELEMENTS_NUMBER_REACHED", cause: "201 > 200" },
        },
      ],
    });
    const error = await readHoldings(ledger, OWNER).catch((err: unknown) => err);
    expect((error as Error).message).toMatch(
      /more active contracts of this filter than the participant returns in one response \(http-list-max-elements-limit, default 200\)/,
    );
    expect((error as Error).message).toMatch(/merge them/);
    expect(((error as Error).cause as { status?: number }).status).toBe(413);
  });

  it("queries the Holding interface with its view at the ledger end", async () => {
    const { ledger, requests } = mockLedger({
      "/v2/state/ledger-end": [{ json: { offset: 9 } }],
      "/v2/state/active-contracts": [
        { json: [activeContractEntry(holdingEvent(1, view("2.25")))] },
      ],
    });
    expect(await readHoldings(ledger, OWNER)).toHaveLength(1);
    expect(requests[1]!.body).toEqual({
      eventFormat: {
        filtersByParty: {
          [OWNER]: {
            cumulative: [
              {
                identifierFilter: {
                  InterfaceFilter: {
                    value: {
                      interfaceId:
                        "#splice-api-token-holding-v1:Splice.Api.Token.HoldingV1:Holding",
                      includeInterfaceView: true,
                      includeCreatedEventBlob: false,
                    },
                  },
                },
              },
            ],
          },
        },
        verbose: false,
      },
      activeAtOffset: 9,
    });
  });
});

describe("amounts and selection", () => {
  it("holdingAmountRaw", () => {
    expect(holdingAmountRaw("5", 2)).toBe(500n);
    expect(holdingAmountRaw("5.25", 2)).toBe(525n);
    expect(holdingAmountRaw("5.2500000000", 2)).toBe(525n);
    expect(holdingAmountRaw("0.0000000001")).toBe(1n);
    expect(() => holdingAmountRaw("5.251", 2)).toThrow(/exceeds 2 decimals/);
    expect(() => holdingAmountRaw("-1", 2)).toThrow(/non-negative/);
    expect(() => holdingAmountRaw("1", -1)).toThrow(/decimals/);
  });

  const holding = (
    n: number,
    amount: string,
    extra: Partial<CantonHolding> = {},
  ): CantonHolding => ({
    contractId: cid(n),
    owner: OWNER,
    instrumentId: INSTRUMENT,
    amount,
    locked: false,
    ...extra,
  });

  const holdings = [
    holding(3, "4.0"),
    holding(1, "1.0"),
    holding(2, "50.0", { locked: true }),
    holding(4, "50.0", { instrumentId: { admin: OTHER_ADMIN, id: "USD" } }),
    holding(5, "2.0"),
  ];

  it("selects unlocked holdings of the instrument, largest first", () => {
    expect(selectInputHoldings(holdings, INSTRUMENT, 400n, 2)).toEqual([cid(3)]);
    expect(selectInputHoldings(holdings, INSTRUMENT, 100n, 2)).toEqual([cid(3)]);
    expect(selectInputHoldings(holdings, INSTRUMENT, 500n, 2)).toEqual([cid(3), cid(5)]);
    expect(selectInputHoldings(holdings, INSTRUMENT, 700n, 2)).toEqual([cid(3), cid(5), cid(1)]);
    expect(() => selectInputHoldings(holdings, INSTRUMENT, 800n, 2)).toThrow(/cover 700 raw/);
    expect(selectInputHoldings(holdings, INSTRUMENT, 600n, 2, 2)).toEqual([cid(3), cid(5)]);
    expect(() => selectInputHoldings(holdings, INSTRUMENT, 700n, 2, 2)).toThrow(
      /cover 600 raw in 2 holdings or fewer/,
    );
  });

  it("orders equal amounts by contract id", () => {
    const equal = [holding(7, "1.0"), holding(6, "1.0"), holding(8, "1.0")];
    expect(selectInputHoldings(equal, INSTRUMENT, 200n, 2)).toEqual([cid(6), cid(7)]);
  });

  it("small holdings do not crowd a sufficient one out of the input limit", () => {
    // 20 holdings of 0.01 with the smaller contract ids, then one of 1000.
    const dusty = [
      ...Array.from({ length: 20 }, (_, index) => holding(index + 1, "0.01")),
      holding(99, "1000.0"),
    ];
    expect(selectInputHoldings(dusty, INSTRUMENT, 500n, 2)).toEqual([cid(99)]);
    expect(selectInputHoldings(dusty, INSTRUMENT, 100_010n, 2)).toHaveLength(11);
    // The 16 largest: 1000 and 15 of 0.01.
    expect(() => selectInputHoldings(dusty, INSTRUMENT, 100_016n, 2)).toThrow(
      /cover 100015 raw in 16 holdings or fewer/,
    );
  });

  it("a holding with more digits than the token's decimals is never selected", () => {
    const withDust = [holding(1, "5.0"), holding(2, "0.001")];
    expect(selectInputHoldings(withDust, INSTRUMENT, 500n, 2)).toEqual([cid(1)]);
    expect(() => selectInputHoldings(withDust, INSTRUMENT, 501n, 2)).toThrow(
      /cover 500 raw .* 501 raw needed; 1 holding\(s\) with more than 2 decimals were not used/,
    );
    // The largest holding does not fit: the others still cover the amount.
    const largestDoesNotFit = [holding(1, "500.0000000001"), holding(2, "300.0")];
    expect(selectInputHoldings(largestDoesNotFit, INSTRUMENT, 10000n, 2)).toEqual([cid(2)]);
    expect(selectInputHoldings(largestDoesNotFit, INSTRUMENT, 10000n, 10)).toEqual([cid(1)]);
  });

  it("sums the unlocked balance", () => {
    expect(unlockedBalance(holdings, INSTRUMENT)).toBe(7n * 10n ** 10n);
    expect(unlockedBalance(holdings, { admin: OTHER_ADMIN, id: "USD" }, 0)).toBe(50n);
    expect(unlockedBalance([], INSTRUMENT)).toBe(0n);
  });
});
