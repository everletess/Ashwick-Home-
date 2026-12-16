import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Reviews } from "@/components/reviews";
import { CompleteTheBed } from "@/components/home-extras";
import { Accordion, Construction, Feels, Recovery } from "@/components/mattress";
import { MattressView, MattressViewFromURL } from "@/components/mattress-view";
import { Photo } from "@/components/photo";
import { GUARANTEE_PATH, MATTRESS, MATTRESS_PATH as MATTRESS_PATH_ABS } from "@/lib/mattress";
import { ASHBURY_PATH } from "@/lib/materials";
import { PHOTOS } from "@/lib/photos";
import { fmt } from "@/lib/products";
import { GLOVE_OFFER, SALE, mattressGloveFree } from "@/lib/sale";
import { reviewsFor } from "@/lib/reviews";
import { MATTRESS_DESCRIPTION, MATTRESS_TITLE, abs, mattressItems } from "@/lib/mattress-feed";

const M = MATTRESS;

export const metadata: Metadata = {
  title: "The Ashbury Organic Mattress — Horsehair, Wool & Organic Cotton",
  description: `A natural, organic mattress handmade in the USA from Living Wool, Swedish horsehair and GOTS-certified organic cotton. Hand-tufted, made in color, ${M.combinedHeight} with a ${M.pillowTopHeight} pillow top sewn to the base. From $3,800. White glove delivery $200. ${M.guaranteeNights}-night guarantee (${M.guaranteeMinNights}-night minimum).`,
  keywords: [
    "organic mattress", "natural mattress", "horsehair mattress", "wool mattress",
    "organic cotton mattress", "non-toxic mattress", "GOTS certified mattress",
    "handmade mattress USA", "luxury organic mattress", "natural mattress",
    "the Ashbury mattress", "Ashwick Home mattress",
  ],
  openGraph: {
    title: "The Ashbury — An Organic Mattress Made From Nature",
    description: "Horsehair · Living Wool · GOTS organic cotton · cashmere. Four colours. Handmade to order in the USA. From $3,800.",
    images: [PHOTOS["mattress-room-sorrel"].src],
    type: "website",
  },
  alternates: { canonical: "/products/luxury-organic-mattress" },
};

const MATERIALS: [string, string][] = [
  ["Living Wool", "GOTS-certified organic wool from Lanas Trinidad in Uruguay, OEKO-TEX Standard 100. Keeps an even temperature and a dry surface, and gives buoyant support that springs back."],
  ["Swedish horsehair", "OEKO-TEX certified. From tail clippings; no horse is harmed. Each curled strand acts like a small spring, letting air move through the layers."],
  ["Organic cotton", "GOTS-certified and OEKO-TEX Standard 100. A super soft 100% organic cotton twill, plant-dyed, covers the entire mattress, and inside it layers above and below the coils."],
  ["Coconut coir & agave", "OEKO-TEX Standard 100. A base under the pocket coils for steady support, in every size and feel. Agave helps with temperature control and breathability."],
];

function productJsonLd() {
  const items = mattressItems();
  const prices = M.sizes.map((s) => s.price);
  return {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: MATTRESS_TITLE,
    description: MATTRESS_DESCRIPTION,
    brand: { "@type": "Brand", name: "Ashwick Home" },
    url: abs(MATTRESS_PATH_ABS),
    productGroupID: "ashbury",
    variesBy: ["https://schema.org/size", "https://schema.org/color"],
    material: "Living Wool (GOTS organic wool), Swedish horsehair, GOTS organic cotton, cashmere",
    image: [...new Set(items.map((i) => i.image))],
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: items.length,
      availability: "https://schema.org/InStock",
    },
    // Star rating markup only once there are real reviews; never invented.
    ...(reviewsFor("ashbury").count
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: reviewsFor("ashbury").average, reviewCount: reviewsFor("ashbury").count } }
      : {}),
    hasVariant: items.map((i) => ({
      "@type": "Product",
      sku: i.id,
      name: i.title,
      size: i.size,
      color: i.color,
      image: i.image,
      offers: {
        "@type": "Offer",
        url: i.link,
        price: i.price,
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: mattressGloveFree() ? 0 : M.delivery.price, currency: "USD" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 4, unitCode: "DAY" },
            transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 10, unitCode: "DAY" },
          },
        },
      },
    })),
  };
}

export default function MattressPage() {
  const details: [string, React.ReactNode][] = [
    [
      "Dimensions & sizing",
      <>
        <table className="terms-table">
          <thead><tr><th scope="col">Size</th><th scope="col">Dimensions</th><th scope="col">Price</th></tr></thead>
          <tbody>
            {M.sizes.map((s) => (
              <tr key={s.id}>
                <th scope="row" data-label="Size">{s.label}</th>
                <td data-label="Dimensions">{s.dims}</td>
                <td data-label="Price">{fmt(s.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="body small">
          {M.combinedHeight} in total: a {M.pillowTopHeight} pillow top sewn to a {M.baseHeight} base, as one mattress. Deep-pocket sheets recommended: 15&quot;+ pocket depth.
        </p>
      </>,
    ],
    [
      "How it's made",
      <div key="how">
        <p className="body small">
          Every {M.shortName} is made by hand in the USA after you order. The {M.baseHeight} base is built up in layers around double-tempered steel pocket coils: organic cotton, Living Wool and organic wool, over a base of coconut coir and agave.
        </p>
        <p className="body small">
          The {M.pillowTopHeight} pillow top is filled by hand with cashmere, Living Wool and Swedish horsehair, then hand-tufted. Each tuft is a wool rosette, tied by hand through the pillow top to hold its layers in place without glue. The pillow top is then sewn to the base, with piping along its top and bottom edges, so it reads as its own layer but is one {M.combinedHeight} mattress. A super soft organic cotton twill, plant-dyed in your color, covers it all.
        </p>
        <p className="body small">Made to order and ships within 3–4 days.</p>
      </div>,
    ],
    [
      "Handmade, so no two are alike",
      <div key="var">
        <p className="body small">
          Because each {M.shortName} is made by hand from natural fibers, no two are exactly the same, and yours may differ a little from our photos. Expect small variations in where each wool rosette sits and how it&apos;s shaped, in the depth of the tufting, in the gentle rise and dip of the surface, and slightly in measurements. Plant-dyed cotton can vary slightly in shade from one dye batch to the next; <Link href="/pages/fabric-swatches?fabric=twill" className="ulink">order free swatches</Link> to see the color in person.
        </p>
        <p className="body small">
          Wool and horsehair also settle and soften over the first weeks of sleep, so the top becomes a little softer and the tufting a little deeper. All of this is the character of a natural, handmade mattress, not a defect.
        </p>
      </div>,
    ],
    [
      "Foundation",
      <p className="body small" key="f">
        The Ashbury needs a firm, flat base that lets it breathe. Use a solid platform, or a slatted base with slats no more than 3&quot; apart. For Queen, King and Cal King, choose a base with a center support rail and legs. A rigid foundation (no springs) works too. It also works on an adjustable base. Avoid old box springs, which can sag and make the mattress uneven, and avoid placing it directly on the floor for long periods, since wool needs airflow underneath. A supportive base is a condition of the lifetime limited warranty.
      </p>,
    ],
    [
      "Delivery",
      <p className="body small" key="d">
        Made to order and ships within 3–4 days. {SALE.active ? "White glove delivery is free during the sale (otherwise $200)" : GLOVE_OFFER.active ? `White glove delivery is free through ${GLOVE_OFFER.day} (otherwise $200)` : "White glove delivery is $200"}; our delivery team will contact you to schedule it once your mattress is made. Every mattress arrives wrapped in biodegradable paper.
      </p>,
    ],
    [
      "Returns & exchanges",
      <div key="rx">
        <p className="body small">{M.guaranteeNights}-night trial: give it at least {M.guaranteeMinNights} nights. If it isn&apos;t right, we pick it up for free and refund you in full. {M.exchangeLine}</p>
        <p className="body small"><strong>{M.exchangeQ}</strong> {M.exchangeA}</p>
      </div>,
    ],
    [
      "Care — mattress",
      <p className="body small" key="cm">
        Single-sided; no flipping needed. Rotate 180° every 3–6 months. Air it occasionally by removing the bedding for an hour. Spot clean only; do not saturate. Use a professional cleaner for deeper care. We recommend a breathable mattress protector.
      </p>,
    ],
    [
      "Certifications",
      <p className="body small" key="c">
        GOTS-certified organic wool and cotton, made by a GOTS-certified manufacturer ({M.gotsManufacturer}). OEKO-TEX certified horsehair. OEKO-TEX Standard 100 certified cashmere. Meets US federal mattress flammability standards without chemical flame retardants.
      </p>,
    ],
  ];

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd()).replace(/</g, "\\u003c") }} />
      <div className="crumb wrap">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Mattress</span>
      </div>
      <Suspense fallback={<MattressView />}>
        <MattressViewFromURL />
      </Suspense>

      <section className="sec linen">
        <div className="wrap">
          <div className="center-head">
            <h2 className="h2">Your bed, in color.</h2>
            <p className="body" style={{ marginTop: 24 }}>
              Natural mattresses are almost always white. Ours comes in four colors drawn from the English countryside, made to be seen: {M.colors.map((c) => c.label).join(", ").replace(/, ([^,]*)$/, " and $1")}.
            </p>
          </div>
          <div className="m-colors">
            {M.colors.map((c) => (
              <figure className="m-color" key={c.id}>
                <div className="m-color-img"><Photo src={c.swatch} label={`${c.label} fabric, hand-tufted`} sizes="(max-width: 960px) 100vw, 33vw" /></div>
                <figcaption className="card-name">{c.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <Feels />

      <section className="sec linen">
        <div className="wrap">
          <div className="tsteps">
            {MATERIALS.map(([t, d]) => (
              <div className="tstep" key={t}>
                <h3 className="proc-h small">{t}</h3>
                <p className="body small">{d}</p>
              </div>
            ))}
          </div>
          <div className="m-more"><Link href={ASHBURY_PATH} className="ulink">Inside the Ashbury →</Link></div>
        </div>
      </section>

      <Construction />

      <section className="sec">
        <div className="wrap"><Recovery /></div>
      </section>

      <CompleteTheBed skip="natural-mattress" />
      <Reviews product="ashbury" name="Ashbury" />

      <section className="sec linen">
        <div className="wrap specs">
          <div>
            <div className="eyebrow">Details</div>
            <h2 className="h2">{M.title}</h2>
          </div>
          <Accordion items={details} />
        </div>
      </section>

      <section className="statement">
        <p>Sleep on it.</p>
        <span className="body statement-body">{M.guaranteeNights} nights to be sure, after a {M.guaranteeMinNights}-night minimum, with free return pickup and a full refund, or one free exchange for the other feel. A lifetime limited warranty to keep it.</span>
        <Link href={GUARANTEE_PATH} className="btn light">Guarantee &amp; warranty</Link>
      </section>
    </main>
  );
}
