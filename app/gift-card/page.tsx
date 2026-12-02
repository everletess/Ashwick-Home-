import type { Metadata } from "next";
import { GiftCardBuy } from "@/components/gift-card";
import { GIFT_CARD } from "@/lib/gift-card";
import { fetchGiftCard } from "@/lib/shopify";
import { STUDIO_PHONE, STUDIO_PHONE_HREF } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: GIFT_CARD.path },
  title: "Gift card",
  description: "The Ashwick Gift Card: sent by email, good on everything we make, from the Ashbury to the pillows.",
};

export default async function GiftCardPage() {
  const card = await fetchGiftCard(GIFT_CARD.handle);
  return (
    <main>
      <div className="wrap page-head">
        <div className="eyebrow">{GIFT_CARD.name}</div>
        <h1 className="h1">Give something real.</h1>
        <p className="body">
          Good on everything we make: the Ashbury, our pillows, the dog beds and our furniture. It arrives by email at the
          address you check out with, ready to forward, print or keep.
        </p>
      </div>
      <div className="wrap" style={{ maxWidth: 560, paddingBottom: 96 }}>
        {card ? (
          <>
            <GiftCardBuy variants={card.variants} />
            <p className="fine" style={{ marginTop: 28 }}>
              <strong>Paying for an order with two cards?</strong> Buy a gift card with your first card, then check out
              with the gift card and your second card.
            </p>
          </>
        ) : (
          <p className="body">
            Gift cards are on their way to the site. In the meantime, call or text us at{" "}
            <a href={STUDIO_PHONE_HREF} className="inl">{STUDIO_PHONE}</a> and we&rsquo;ll set one up for you.
          </p>
        )}
      </div>
    </main>
  );
}
