/**
 * The Ashwick e-gift card (Tessa, Dec 2 2026). A Shopify gift card product: Shopify emails the code to the buyer and
 * its checkout takes a gift card plus a card, which is also how a customer pays for one order with two cards (buy a
 * gift card with the first, then check out with the gift card and the second). The amounts live in Shopify, as the
 * product's variants; the site shows whatever is there. Discount codes and the automatic sale never apply to gift cards.
 *
 * "Send it as a gift" (Tessa, Dec 2): Shopify emails the card to a recipient instead, with a message, on a chosen day,
 * through the line's recipient properties (shopify.dev, gift card recipient form).
 */
export const GIFT_CARD = {
  path: "/gift-card",
  /** The product's handle in Shopify (Products > Gift cards). */
  handle: "ashwick-gift-card",
  name: "The Ashwick Gift Card",
  /** Shopify's limits for the recipient fields. */
  messageMax: 200,
  nameMax: 255,
  /** How far ahead a delivery date can be set. */
  sendOnMaxDays: 90,
  /** Quick picks; any other amount is typed in. Shopify sells gift cards in set amounts, so the product has every $50
   *  step from $50 to $4,950 (Tessa, Dec 2): a typed amount must be one of those. */
  quickPicks: [100, 250, 500, 1000],
  step: 50,
  min: 50,
  /** At this amount and above, the page asks people to contact the studio instead (Tessa, Dec 2). */
  contactFrom: 5000,
};

export type GiftRecipient = { email: string; name?: string; message?: string; sendOn?: string; offset?: number };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Today in the shopper's local time, as YYYY-MM-DD. */
export const localToday = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/**
 * The cart line properties that make Shopify send the card to the recipient, or an error message. Server side: the
 * date is checked loosely (Shopify sends a past or same-day date right away).
 */
export function recipientAttributes(r: unknown): { attrs: { key: string; value: string }[] } | { error: string } {
  if (!r || typeof r !== "object") return { error: "Please add who it's for." };
  const { email, name, message, sendOn, offset } = r as Record<string, unknown>;
  const e = typeof email === "string" ? email.trim() : "";
  if (!EMAIL_RE.test(e) || e.length > 254) return { error: "Please enter their email address." };
  const attrs = [{ key: "__shopify_send_gift_card_to_recipient", value: "on" }, { key: "Recipient email", value: e }];
  const n = typeof name === "string" ? name.replace(/\s+/g, " ").trim().slice(0, GIFT_CARD.nameMax) : "";
  if (n) attrs.push({ key: "Recipient name", value: n });
  const m = typeof message === "string" ? message.trim().slice(0, GIFT_CARD.messageMax) : "";
  if (m) attrs.push({ key: "Message", value: m });
  if (typeof sendOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sendOn)) {
    const days = (Date.parse(sendOn) - Date.now()) / 86400000;
    if (days > GIFT_CARD.sendOnMaxDays + 1) return { error: `Choose a delivery date within ${GIFT_CARD.sendOnMaxDays} days.` };
    attrs.push({ key: "Send on", value: sendOn });
    if (typeof offset === "number" && Number.isFinite(offset) && Math.abs(offset) <= 840) attrs.push({ key: "__shopify_offset", value: String(Math.round(offset)) });
  }
  return { attrs };
}
