// tests/unit/format.test.ts -- unit tests for the helpers in lib/format.ts.
// Run with: npm test

import { describe, expect, it } from "vitest";
import { aprMidpoint, cardNetwork, daysUntil, pct } from "@/lib/format";

describe("format helpers", () => {
  it("pct clamps to 0-100 and handles a zero limit", () => {
    expect(pct(50, 200)).toBe(25);
    expect(pct(500, 200)).toBe(100);
    expect(pct(10, 0)).toBe(0);
  });

  it("aprMidpoint takes the middle of a range", () => {
    expect(aprMidpoint("19.49%-27.99% Variable")).toBeCloseTo(23.74, 2);
    expect(aprMidpoint("21.24%")).toBe(21.24);
    expect(aprMidpoint("")).toBe(24.99);
  });

  it("daysUntil counts forward and treats empty as 0", () => {
    const inTenDays = new Date(Date.now() + 10 * 86_400_000).toISOString();
    expect(daysUntil(inTenDays)).toBe(10);
    expect(daysUntil("")).toBe(0);
  });

  it("cardNetwork maps issuers to networks", () => {
    expect(cardNetwork("Amex")).toBe("Amex");
    expect(cardNetwork("Discover")).toBe("Discover");
    expect(cardNetwork("Capital One")).toBe("Mastercard");
    expect(cardNetwork("Chase")).toBe("Visa");
  });
});
