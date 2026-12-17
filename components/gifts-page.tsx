"use client";

// The Holiday Gifts page's own pieces (Tessa, Nov 26): the hero. The rest of the page reuses the Holiday Edit's
// sections (components/holiday-edit.tsx).
import Link from "next/link";
import { useNow } from "@/components/bf-push";
import { Photo } from "@/components/photo";
import { holidayDay, upcomingOrderBy } from "@/lib/holiday";
import { SALE, giftActive, giftLine, saleEndDayShort } from "@/lib/sale";
import { GIVE_ASHBURY } from "@/lib/give-ashbury";
import { MATTRESS_PATH } from "@/lib/mattress";

export function GiftsHero() {
  const now = useNow();
  // The next order-by date still ahead (not furniture, whose date has passed), once the clock is known.
  const next = now == null ? null : upcomingOrderBy(now).find((l) => !l.kinds.includes("furniture"));
  return (
    <section className="hx-hero gx-hero">
      <Photo src="holiday-living-room" label="The Marlowe Sofa and Marlowe Chair beside a lit Christmas tree and a fireplace hung with stockings, a dog asleep on an Ashwick dog bed" className="hx-hero-img gx-hero-img" fill preload sizes="100vw" />
      <div className="hx-hero-scrim" />
      <div className="hx-hero-t">
        <p className="hx-eyebrow">Holiday gifts</p>
        <h1 className="hx-h1">Give the gift of home.</h1>
        <p className="hx-sub">
          Made by hand, from nature, to be handed down.
          {SALE.active && <><br />{SALE.name}: {SALE.percent}% off everything, through {saleEndDayShort()}.{giftActive() && " " + giftLine()}</>}
        </p>
        <div className="hx-btns">
          <a href="#gifts" className="btn light">Gifts under $300</a>
          <a href="#sleep-suite" className="btn light">The big gift</a>
        </div>
        {next && <p className="hx-clock">Order by {holidayDay(next.by)} for delivery before Christmas{next.express ? " with express shipping" : ""}</p>}
      </div>
    </section>
  );
}

/** A closing line: where to ask, and everything else. */
export function GiftsHelp() {
  return (
    <section className="wrap gx-help">
      <p>Not sure what to give? Call or text us and we&rsquo;ll help you choose. Every piece is handmade to order in the USA.</p>
      <Link href="/collections/all" className="ulink">Shop everything →</Link>
    </section>
  );
}

/** Give the Ashbury on the Gifts page (Tessa, Dec 7): a gift box by Christmas, the mattress chosen in January. */
export function GiveAshburyFeature() {
  if (!GIVE_ASHBURY.active) return null;
  return (
    <section className="hx-deal hx-oat hx-mirror" id="give-the-ashbury" aria-labelledby="gx-give-h">
      <div className="hx-deal-img">
        <Photo src="holiday-suite" label="The Ashbury in Sorrel in a calm winter bedroom with a small Christmas tree and a wreath in the window" fill sizes="(max-width: 860px) 100vw, 55vw" />
      </div>
      <div className="hx-deal-t">
        <p className="hx-no"><em>New</em> · {GIVE_ASHBURY.name}</p>
        <h2 className="hx-h2" id="gx-give-h"><Link href={GIVE_ASHBURY.path} className="hx-h2-link">A mattress, under the tree.</Link></h2>
        <p className="hx-line">
          Give the box: a swatch of every color, a lock of Living Wool and Swedish horsehair, and your card, by Christmas.
          In January they choose the color and feel, and we make their Ashbury.
        </p>
        <p className="hx-note">Free white glove delivery on every gift. Order by {GIVE_ASHBURY.boxOrderBy} for the box to arrive by Christmas.</p>
        <div className="hx-cta">
          <Link href={`${MATTRESS_PATH}?gift=1`} className="btn">Give the Ashbury</Link>
          <Link href={GIVE_ASHBURY.path} className="ulink">How it works</Link>
        </div>
      </div>
    </section>
  );
}
