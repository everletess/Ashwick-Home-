/**
 * POST /api/gift-card  Body: { variantId: string, recipient?: GiftRecipient, attribution?: { key, value }[] }
 * Returns: { checkoutUrl: string }
 *
 * Checkout for one Ashwick gift card (lib/gift-card.ts), kept apart from the cart so a gift card never mixes with the
 * sale, the free-pillow gift or the cart's line matching. Only a variant of the gift card product is accepted. With a
 * recipient, Shopify emails the card to them (with the message, on the chosen day) instead of to the buyer.
 */
import { NextResponse } from "next/server";
import { createCheckout, fetchGiftCard } from "@/lib/shopify";
import { GIFT_CARD, recipientAttributes } from "@/lib/gift-card";
import { cleanAttribution } from "@/lib/attribution";

export async function POST(req: Request) {
  try {
    const { variantId, recipient, attribution } = (await req.json()) as { variantId?: unknown; recipient?: unknown; attribution?: unknown };
    const card = await fetchGiftCard(GIFT_CARD.handle);
    if (!card) return NextResponse.json({ error: "Gift cards aren't available right now." }, { status: 404 });
    const v = card.variants.find((x) => x.id === variantId);
    if (!v) return NextResponse.json({ error: "Please choose an amount." }, { status: 400 });
    let customAttributes: { key: string; value: string }[] = [];
    if (recipient != null) {
      const r = recipientAttributes(recipient);
      if ("error" in r) return NextResponse.json({ error: r.error }, { status: 400 });
      customAttributes = r.attrs;
    }
    const attrs = cleanAttribution(attribution);
    const line = [{ variantId: v.id, quantity: 1, customAttributes }];
    const rawUrl = await createCheckout(line, attrs).catch((err) => {
      if (!attrs.length) throw err;
      return createCheckout(line);
    });
    // Same as /api/checkout: send the browser to Shopify's own domain, not ashwickhome.com/cart/...
    return NextResponse.json({ checkoutUrl: rawUrl.replace("https://ashwickhome.com", "https://1j0scj-ce.myshopify.com") });
  } catch (err) {
    console.error("[/api/gift-card]", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Unknown error" }, { status: 500 });
  }
}
