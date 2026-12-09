// lib/format.ts -- small formatting and calculation helpers shared by many
// screens. Pure functions: no React and no network, so they are easy to test
// (see tests/unit/format.test.ts).

/* ============================================================
   HELPERS
   ============================================================ */
// 1234567 -> "1,234,567"
export const f = (n: number) => n.toLocaleString("en-US");
// a as a whole-number percentage of b, capped at 100 (0 when b is 0, so a
// card with no limit never divides by zero).
export const pct = (a: number, b: number) => b > 0 ? Math.min(100, Math.round(a/b*100)) : 0;
// Color for a utilization percentage: green up to 20%, amber up to 30%,
// red above 30% (the level that starts to hurt credit scores).
export const uc = (u: number) => u > 30 ? "var(--red)" : u > 20 ? "var(--amber)" : "var(--green)";
// Whole days from now until a date such as a card's due date (negative if
// the date has passed; 0 if no date is set).
export const daysUntil = (dateStr: string) => {
  if (!dateStr) return 0;
  const due = new Date(dateStr);
  const now = new Date();
  return Math.ceil((due.getTime() - now.getTime()) / (1000*60*60*24));
};
// Extract a representative APR number from a string like "19.49%-27.99% Variable" -- uses the midpoint of the range,
// which is more realistic than the low end since actual assigned rate depends on individual creditworthiness.
export const aprMidpoint = (aprStr: string): number => {
  if (!aprStr) return 24.99;
  const nums = aprStr.match(/\d+\.?\d*/g);
  if (!nums || nums.length === 0) return 24.99;
  if (nums.length === 1) return parseFloat(nums[0]);
  return (parseFloat(nums[0]) + parseFloat(nums[1])) / 2;
};

// Which payment network to show on a card's artwork, based on its issuer.
export const cardNetwork = (issuer: string): "Visa"|"Mastercard"|"Amex"|"Discover" => {
  if (issuer === "Amex") return "Amex";
  if (issuer === "Discover") return "Discover";
  if (issuer === "Citi" || issuer === "Capital One") return "Mastercard"; // most common for these issuers
  return "Visa"; // Chase, BoA, Wells Fargo, US Bank default to Visa for most consumer cards
};

/** "2026-12-03" in the user's own timezone (toISOString() would use UTC). */
export const localDateKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** $1,234.50 */
export const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
