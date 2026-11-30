/**
 * "Hold my price" (Tessa, Nov 30 2026): through the end of the sale, a shopper who isn't ready can leave a phone number;
 * the request is emailed to the studio (form "hold-price" in app/api/forms/route.ts), the studio texts them to set up a
 * 15-minute call, and their 20% is honored for 7 days after the sale ends (with a one-time code made by hand).
 * Requests are taken only while the sale is on: the banner line, the cart line and the form all follow SALE.active.
 */
import { SALE } from "@/lib/sale";

const DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export const HOLD = {
  days: DAYS,
  path: "/pages/hold-your-price",
  /** On while the sale is on. */
  get active() {
    return SALE.active;
  },
  /** "December 8": the last day a held price is honored, in Pacific time. */
  get untilWords() {
    if (!SALE.endsAt) return null;
    return new Date(Date.parse(SALE.endsAt) + DAYS * DAY_MS).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "America/Los_Angeles" });
  },
};
