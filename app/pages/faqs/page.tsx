import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { Accordion } from "@/components/mattress";
import { BESPOKE_PATH, BESPOKE_REPLY } from "@/lib/bespoke";
import { GUARANTEE_PATH, MATTRESS, MATTRESS_PATH } from "@/lib/mattress";
import { fmt } from "@/lib/products";
import { STUDIO_EMAIL, STUDIO_PHONE, STUDIO_PHONE_HREF } from "@/lib/site";
import { TRADE_TERMS, WARRANTY_PATH } from "@/lib/trade-terms";
import { DOG_BEDS_FOR_SALE } from "@/lib/dog-bed";

export const metadata: Metadata = {
  alternates: { canonical: "/pages/faqs" },
  title: "FAQs",
  description: "Answers to common questions about Ashwick furniture, the Ashbury mattress, delivery, returns and Bespoke.",
};

const M = MATTRESS;
const a = (children: React.ReactNode) => <p className="body small">{children}</p>;

const FAQS: [string, React.ReactNode][] = [
  ["What are your pieces made of?", a(<>Solid hardwood, organic wool, linen, coconut coir, agave and natural oils. Nothing synthetic: no polyurethane foam and no chemical flame retardants. <Link href="/pages/furniture-materials" className="inl">Furniture materials</Link></>)],
  ["Where is everything made?", a("Every piece is made to order by hand in the USA.")],
  ["How long does delivery take?", a(<>Furniture as designed ships within 3–4 weeks of your order; customized pieces ship within 8–12 weeks. The {M.shortName} mattress: {M.leadTime} <Link href="/pages/delivery" className="inl">Delivery</Link></>)],
  ["Is delivery included?", a(<>The {M.shortName} arrives by white glove delivery for {fmt(M.delivery.price)}; our delivery team will contact you to schedule it once your mattress is made. {DOG_BEDS_FOR_SALE ? "Dog beds ship free. " : ""}Pillows ship free and go out within 1–2 business days. For furniture, white glove delivery is a flat $450 per order, however many pieces are in it.</>)],
  ["Can I customize a piece?", a(<>Yes. Choose the fabric, and on some pieces the seat depth, length or wood finish, using the Customize option on the product page. For something entirely new, see <Link href={BESPOKE_PATH} className="inl">Bespoke</Link>; we reply {BESPOKE_REPLY}.</>)],
  ["Can I see fabrics before I order?", a(<>Yes. <Link href="/pages/fabric-swatches" className="inl">Order fabric swatches</Link> to see and feel them at home.</>)],
  [`Can I return the ${M.shortName} mattress?`, a(<>Yes. {M.guarantee}: sleep on it for at least {M.guaranteeMinNights} nights, and if it isn&apos;t right within {M.guaranteeNights} nights of delivery, we collect it at no cost and refund you in full. {M.exchangeLine} Custom sizes aren&apos;t covered. <Link href={GUARANTEE_PATH} className="inl">Guarantee &amp; warranty</Link></>)],
  ["Can I return a pillow?", a(<>Yes. Pillows can be returned within 14 days of delivery. An unused pillow is refunded in full to your original payment method; a used pillow carries a 15% restocking fee. Return shipping is paid by the customer. Email hello@ashwickhome.com with your order number to arrange a return before sending anything back. <Link href="/pages/terms#returns" className="inl">Full details →</Link></>)],
  ["Can I return furniture?", a(<>Every piece is made to order. Pieces ordered as designed can be returned within 14 days of delivery, minus return shipping and a 15% restocking fee. Customized and bespoke pieces are final sale unless they arrive damaged. You can change or cancel any order within 12 hours of placing it. <Link href="/pages/terms#returns" className="inl">Full details →</Link></>)],
  [`How is the ${M.shortName} made?`, a(<>By hand, to order, in the USA. The {M.baseHeight} base layers organic cotton, Living Wool and organic wool around steel pocket coils over coconut coir and agave. The {M.pillowTopHeight} pillow top is filled with cashmere, Living Wool and Swedish horsehair, hand-tufted, and sewn to the base with piping along its top and bottom edges: it looks like its own layer, but it&apos;s one {M.combinedHeight} mattress. <Link href="/pages/inside-the-ashbury" className="inl">Inside the {M.shortName}</Link></>)],
  [`What are the tufts on the ${M.shortName}?`, a(<>Wool rosettes. Each one is tied by hand through the pillow top to hold its natural fill in place, so no glue is needed. They&apos;re a natural cream on every color.</>)],
  [`Will my ${M.shortName} look exactly like the photos?`, a(<>Very close, but not identical. Every {M.shortName} is made by hand from natural fibers, so rosette placement, tufting depth, the rise and dip of the surface and measurements vary slightly from one mattress to the next and from our photos. Plant-dyed cotton can also vary slightly in shade between dye batches, so we recommend <Link href="/pages/fabric-swatches?fabric=twill" className="inl">free swatches</Link>. Wool and horsehair settle and soften over the first weeks. This is the character of a handmade, natural mattress, not a defect.</>)],
  ["Soft or firm?", a(<>Soft has a deeper, more cushioned top, for side sleepers and anyone who likes to sink in. Firm is more supportive and even, for back and stomach sleepers. Same price and materials. <Link href={MATTRESS_PATH} className="inl">The {M.shortName}</Link></>)],
  ["Do you make custom mattress sizes?", a(M.customSize)],
  ["What warranty do you offer?", a(<>Furniture and the {M.shortName} are covered against defects in materials and workmanship for as long as the original purchaser owns them. <Link href={WARRANTY_PATH} className="inl">Furniture warranty</Link> · <Link href={GUARANTEE_PATH} className="inl">Ashbury guarantee &amp; warranty</Link></>)],
  ["How do I pay?", a(<>Pay in full at checkout, or over time with Shop Pay Installments where it is offered at checkout, subject to approval.</>)],
  ["Do you work with interior designers?", a(<>Yes. Designers and trade professionals can apply to the <Link href="/pages/trade" className="inl">Trade program</Link>; applications are reviewed within {TRADE_TERMS.reviewDays} business days.</>)],
  ["How do I reach you?", a(<>Email <a href={`mailto:${STUDIO_EMAIL}`} className="inl">{STUDIO_EMAIL}</a> or call <a href={STUDIO_PHONE_HREF} className="inl">{STUDIO_PHONE}</a>. The team usually replies to email within one business day.</>)],
];

export default function FaqsPage() {
  return (
    <InfoPage eyebrow="Help" title="FAQs">
      <Accordion items={FAQS} />
    </InfoPage>
  );
}
