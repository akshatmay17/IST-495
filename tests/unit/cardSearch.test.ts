// tests/unit/cardSearch.test.ts -- tests for the Add Card search
// (lib/cardSearch.ts) against the real card catalog. Run with: npm test

import { describe, expect, it } from "vitest";
import { CARD_DB } from "@/lib/data";
import { normalize, searchCards } from "@/lib/cardSearch";

const top = (q: string) => searchCards(CARD_DB, q)[0]?.name;
const names = (q: string) => searchCards(CARD_DB, q).map((c) => c.name);

describe("card search", () => {
  it("returns every card for an empty query", () => {
    expect(searchCards(CARD_DB, "  ")).toHaveLength(CARD_DB.length);
  });

  it("matches issuer plus card name in one query", () => {
    expect(top("amex blue cash everyday")).toBe("Blue Cash Everyday");
    expect(top("chase sapphire reserve")).toBe("Sapphire Reserve");
    expect(top("capital one venture x")).toBe("Venture X");
  });

  it("finds cards from the first few letters", () => {
    expect(names("blu")).toEqual(expect.arrayContaining(["Blue Cash Preferred", "Blue Cash Everyday"]));
    expect(top("amex blue cash ev")).toBe("Blue Cash Everyday");
    expect(names("sapph")).toEqual(expect.arrayContaining(["Sapphire Reserve", "Sapphire Preferred"]));
  });

  it("understands issuer nicknames and card short names", () => {
    expect(names("american express")).toContain("Platinum Card");
    expect(names("bofa")).toContain("Customized Cash Rewards");
    expect(names("cap one")).toContain("Quicksilver");
    expect(top("csr")).toBe("Sapphire Reserve");
  });

  it("tolerates a small typo", () => {
    expect(top("saphire reserve")).toBe("Sapphire Reserve");
    expect(top("amex platnum")).toBe("Platinum Card");
  });

  it("ignores filler words and punctuation", () => {
    expect(top("Amex Blue-Cash Everyday credit card")).toBe("Blue Cash Everyday");
    expect(normalize("Cash+  Visa®")).toBe("cash plus visa");
  });

  it("keeps the category chips working", () => {
    expect(searchCards(CARD_DB, "travel").length).toBeGreaterThan(3);
    expect(searchCards(CARD_DB, "cashback").length).toBeGreaterThan(3);
  });

  it("hides cards when a typed word matches nothing", () => {
    expect(searchCards(CARD_DB, "amex zzzz")).toHaveLength(0);
  });
});
