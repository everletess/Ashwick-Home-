/**
 * The Ashwick e-gift card (Tessa, Dec 2 2026). A Shopify gift card product: Shopify emails the code to the buyer and
 * its checkout takes a gift card plus a card, which is also how a customer pays for one order with two cards (buy a
 * gift card with the first, then check out with the gift card and the second). The amounts live in Shopify, as the
 * product's variants; the site shows whatever is there. Discount codes and the automatic sale never apply to gift cards.
 */
export const GIFT_CARD = {
  path: "/gift-card",
  /** The product's handle in Shopify (Products > Gift cards). */
  handle: "ashwick-gift-card",
  name: "The Ashwick Gift Card",
};
