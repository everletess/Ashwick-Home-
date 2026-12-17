import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/photo";
import { GIVE_ASHBURY } from "@/lib/give-ashbury";
import { getLivePrices } from "@/lib/live-prices";
import { GUARANTEE_PATH, MATTRESS, MATTRESS_PATH } from "@/lib/mattress";
import { PHOTOS, type PhotoKey } from "@/lib/photos";
import { fmt } from "@/lib/products";

const G = GIVE_ASHBURY;
const M = MATTRESS;
const GIVE_HREF = `${MATTRESS_PATH}?gift=1`;

export const metadata: Metadata = {
  alternates: { canonical: G.path },
  title: G.name,
  description: `Give the Ashbury for Christmas. A gift box arrives by Christmas; in January they choose the color and feel, and we make their mattress and deliver it, white glove, free.`,
  openGraph: {
    type: "website",
    siteName: "Ashwick Home",
    title: `${G.name} — Ashwick Home`,
    description: "A gift box by Christmas. Their Ashbury, made for them in January.",
    images: [{ url: PHOTOS["holiday-suite"].src, alt: "The Ashbury in Sorrel in a calm winter bedroom with a small Christmas tree and a wreath in the window" }],
  },
};

const BOX: { photo: PhotoKey; label: string }[] = [
  ...M.colors.map((c) => ({ photo: c.swatch as PhotoKey, label: `${c.label} swatch` })),
  { photo: "fiber-wool", label: "A lock of Living Wool" },
  { photo: "fiber-horsehair", label: "Swedish horsehair" },
];

/**
 * /pages/give-the-ashbury (Tessa, Dec 7): the mattress as a Christmas gift. The buyer picks the size and pays now;
 * the gift box arrives by Christmas; the recipient chooses the color and feel in January. Buying happens on the
 * mattress page with "A gift" selected (?gift=1).
 */
export default async function GiveTheAshburyPage() {
  const prices = await getLivePrices();
  const from = Math.min(...M.sizes.map((z) => prices.mattress[z.id] ?? z.price));
  return (
    <main className="hx gx give">
      <section className="hx-deal hx-oat" aria-labelledby="give-h">
        <div className="hx-deal-img">
          <Photo src="holiday-suite" label="The Ashbury in Sorrel in a calm winter bedroom with a small Christmas tree and a wreath in the window" fill preload sizes="(max-width: 860px) 100vw, 55vw" />
        </div>
        <div className="hx-deal-t">
          <p className="hx-no"><em>The gift</em> · {M.title}</p>
          <h1 className="hx-h2" id="give-h">Give the Ashbury.</h1>
          <p className="hx-line">
            A mattress is hard to wrap, and harder to choose for someone else. So give the box. It arrives by Christmas with a
            swatch of every color and the wool and horsehair inside. In January, they choose the rest.
          </p>
          <p className="hx-price big"><span className="hx-now">From {fmt(from)}</span></p>
          <p className="hx-note">Free white glove delivery, included with every gift. Order by {G.boxOrderBy} for the box to arrive by Christmas.</p>
          <div className="hx-cta">
            <Link href={GIVE_HREF} className="btn">Give the Ashbury</Link>
            <Link href="/pages/inside-the-ashbury" className="ulink">Inside the Ashbury</Link>
          </div>
        </div>
      </section>

      <section className="hx-sec hx-alabaster" aria-labelledby="give-how">
        <div className="wrap give-wrap">
          <p className="hx-no"><em>How it works</em></p>
          <h2 className="hx-h2" id="give-how">Three steps, one of them theirs.</h2>
          <ol className="steps">
            <li className="step">
              <span className="step-n">01</span>
              <div>
                <div className="step-t">You choose the size.</div>
                <p className="step-d">Pay the Ashbury price today and add a message for the card. Order by {G.boxOrderBy} and the gift box arrives by Christmas.</p>
              </div>
            </li>
            <li className="step">
              <span className="step-n">02</span>
              <div>
                <div className="step-t">They unwrap the box.</div>
                <p className="step-d">A swatch of each of the four colors, a lock of organic Living Wool, a sample of Swedish horsehair and your card. Everything their Ashbury will be made from, to hold in their hands.</p>
              </div>
            </li>
            <li className="step">
              <span className="step-n">03</span>
              <div>
                <div className="step-t">In January, they choose.</div>
                <p className="step-d">The color, and the feel: soft or firm. We make their Ashbury by hand in the USA and deliver it white glove, free, with the same {M.guaranteeNights}-night trial as every Ashbury.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="hx-sec hx-oat" aria-labelledby="give-box">
        <div className="wrap give-wrap">
          <p className="hx-no"><em>In the box</em></p>
          <h2 className="hx-h2" id="give-box">Something real to unwrap.</h2>
          <ul className="give-box">
            {BOX.map((b) => (
              <li key={b.label}>
                <div className="give-box-img"><Photo src={b.photo} label={b.label} fill sizes="(max-width: 860px) 33vw, 160px" /></div>
                <span>{b.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="hx-sec hx-alabaster" aria-labelledby="give-q">
        <div className="wrap give-wrap">
          <h2 className="hx-h2" id="give-q">Good to know.</h2>
          <dl className="give-faq">
            <dt>Where does the box go?</dt>
            <dd>To the address you enter at checkout: theirs, or yours if you&rsquo;d like to wrap it. When they choose in January, we confirm where the mattress goes and our delivery team schedules it.</dd>
            <dt>How do they choose?</dt>
            <dd>The card in the box tells them how. They can reply to us at <a href="mailto:hello@ashwickhome.com" className="ulink">hello@ashwickhome.com</a> with their color and feel, and we&rsquo;ll start making it.</dd>
            <dt>What if it isn&rsquo;t right for them?</dt>
            <dd>Every Ashbury has a {M.guaranteeNights}-night trial with free pickup and a full refund, or a free exchange for the other feel. <Link href={GUARANTEE_PATH} className="ulink">How it works</Link></dd>
            <dt>Can I add a message?</dt>
            <dd>Yes. Tick &ldquo;This is a gift&rdquo; in your cart and write your message; we&rsquo;ll put it on the card.</dd>
          </dl>
          <div className="hx-cta">
            <Link href={GIVE_HREF} className="btn">Give the Ashbury</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
