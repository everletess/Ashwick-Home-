"use client";

import { BuyAssure } from "@/components/buy-assure";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart";
import { ShipsFast, TrustRow } from "@/components/buy-icons";
import { DogBedTeaser } from "@/components/dog-bed";
import { DOG_BEDS_FOR_SALE } from "@/lib/dog-bed";
import { BuyBoxEmail } from "@/components/buy-box-email";
import { BUY_OPTIONS_ID, StickyBuy } from "@/components/sticky-buy";
import { Photo } from "@/components/photo";
import { PillowAddRow, SuiteUpsell } from "@/components/bf-push";
import { Lightbox } from "@/components/lightbox";
import { RatingLink } from "@/components/reviews";
import { OptGroup, Pills } from "@/components/product-view";
import { GUARANTEE_PATH, MATTRESS, colorById, colorFromParam, sizeById } from "@/lib/mattress";
import { PHOTOS, type PhotoKey } from "@/lib/photos";
import { fmt } from "@/lib/products";
import { Price, SaleNote } from "@/components/sale";
import { freeGloveWords, mattressDelivery, salePrice } from "@/lib/sale";
import { track, trackThen } from "@/lib/pixel";
import { trackAddedToCart } from "@/lib/subscribe";
import { attributionAttributes } from "@/lib/attribution";
import { GIVE_ASHBURY } from "@/lib/give-ashbury";
import { ASHBURY_PATH } from "@/lib/materials";

const M = MATTRESS;

/** Gallery + buy box for the mattress. The gallery follows the Color selection. */
/** The buy box in the color named by ?color=<name> (from the home page feature). Render inside <Suspense>. */
export function MattressViewFromURL() {
  const params = useSearchParams();
  return <MattressView initialColor={colorFromParam(params.get("color"))} initialGift={params.get("gift") === "1"} />;
}

/** "For me" or "A gift" (Give the Ashbury, lib/give-ashbury.ts), while the gift is offered. */
const FOR_WHOM = [
  { id: "me", label: "For me" },
  { id: "gift", label: "A gift" },
];

export function MattressView({ initialColor, initialGift }: { initialColor?: string; initialGift?: boolean }) {
  const cart = useCart();
  const [size, setSize] = useState(M.defaultSize);
  const [feel, setFeel] = useState(M.feels[0].id);
  const [color, setColorState] = useState(initialColor ?? M.defaultColor);
  const [img, setImg] = useState(0);
  // Give the Ashbury: the buyer picks the size; the recipient chooses the feel and color in January.
  const [giftChoice, setGift] = useState(!!initialGift);
  const gift = giftChoice && GIVE_ASHBURY.active;
  const buyRef = useRef<HTMLButtonElement>(null);

  const sel = colorById(color);
  const sz = sizeById(size);
  // The color's own shots, then the construction. The winter bedrooms (lib/holiday.ts) don't lead here: the gallery
  // opens on each colour's own photos of the real mattress (Tessa, Dec 14).
  const gallery: { photo: PhotoKey; alt: string }[] = [
    ...sel.photos.map((photo) => ({ photo, alt: sel.alt })),
    ...(sel.layers ? [{ photo: sel.layers, alt: `${sel.alt}: the layers inside, numbered from the pillow top to the cover` }] : []),
  ];
  // Horizontal swipe on the main image steps through the gallery on touch screens.
  const swipeX = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") swipeX.current = e.clientX;
  };
  // A swipe changes the photo; it shouldn't also open the enlarged view.
  const swiped = useRef(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const onPointerUp = (e: React.PointerEvent) => {
    if (swipeX.current == null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) < 40) return;
    swiped.current = true;
    setImg((i) => (i + (dx < 0 ? 1 : -1) + gallery.length) % gallery.length);
  };
  const setColor = (c: string) => {
    setColorState(c);
    setImg(0);
  };

  // Meta Pixel: one ViewContent per product page view (not per option change).
  const viewed = useRef(false);
  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    track("ViewContent", { content_ids: [M.id], content_name: M.title, content_type: "product", value: sz.price });
  }, [sz.price]);

  const feelLabel = M.feels.find((f) => f.id === feel)!.label;
  // A gift line: the feel and color say the recipient chooses, the "Gift" property tells the team to send the box,
  // and white glove is free (lib/checkout-match.ts sends it to the free white glove product).
  const lineOptions = (): [string, string][] =>
    gift
      ? [["Size", `${sz.label} (${sz.dims})`], ["Feel", GIVE_ASHBURY.later], ["Color", GIVE_ASHBURY.later], ["Gift", GIVE_ASHBURY.orderNote], [GIVE_ASHBURY.key, GIVE_ASHBURY.name]]
      : [["Size", `${sz.label} (${sz.dims})`], ["Feel", feelLabel], ["Color", sel.label]];
  const delivery = gift ? { label: M.delivery.label, price: 0 } : mattressDelivery();
  const deliveryWords = gift ? "Free white glove delivery, included with the gift" : freeGloveWords();
  const add = () =>
    cart.add({
      id: M.id,
      name: M.title,
      photo: sel.photos[0] ?? sel.swatch,
      price: sz.price,
      qty: 1,
      mode: "As designed",
      options: lineOptions(),
      delivery,
    });

  // Buy now: straight to Shopify checkout with this bed, skipping the cart. Fires the same AddToCart and
  // InitiateCheckout events (Meta, GA4, Klaviyo for known subscribers) so ads and flows keep learning.
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const buyNow = async () => {
    setBuying(true);
    setBuyError(null);
    const options = lineOptions();
    track("AddToCart", {
      content_ids: [M.id],
      content_name: M.title,
      content_type: "product",
      contents: [{ id: M.id, quantity: 1, item_price: sz.price }],
      value: sz.price,
    });
    void trackAddedToCart([{ productId: M.id, name: M.title, qty: 1, price: sz.price, options }], sz.price);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: [{ productId: M.id, qty: 1, options }], attribution: attributionAttributes() }),
      });
      const data = await res.json();
      if (!res.ok || !data.checkoutUrl) throw new Error(data.error ?? "Checkout failed");
      trackThen(
        "InitiateCheckout",
        {
          value: sz.price,
          num_items: 1,
          content_ids: [M.id],
          contents: [{ id: M.id, quantity: 1, item_price: sz.price }],
          content_type: "product",
        },
        () => {
          window.location.href = data.checkoutUrl;
        },
      );
    } catch {
      setBuyError("That didn\u2019t go through. Please try again, or add it to your cart.");
      setBuying(false);
    }
  };

  return (
    <section className="pdp wrap">
      <div className="gal">
        <div className="gal-main" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipeX.current = null)}>
          <div className="gal-photo zoomable" onClick={() => (swiped.current ? (swiped.current = false) : setZoom(img))}>
            {/* Keyed and eager: each picture loads the moment it is chosen (a lazy swap could stay blank until scrolled into view). */}
            <Photo key={gallery[img].photo} src={gallery[img].photo} label={gallery[img].alt} sizes="(max-width: 960px) 100vw, 56vw" preload />
            <button type="button" className="gal-zoom" aria-label="Enlarge photo" onClick={(e) => { e.stopPropagation(); setZoom(img); }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" /></svg></button>
          </div>
        </div>
        <div className="gal-thumbs">
          {gallery.map(({ photo: ph }, i) => (
            <button key={i} className={i === img ? "on" : ""} aria-label={"Image " + (i + 1)} aria-pressed={i === img} onClick={() => setImg(i)}>
              <Photo src={ph} label="" sizes="84px" />
            </button>
          ))}
        </div>
        {zoom != null && <Lightbox items={gallery} start={zoom} onClose={() => setZoom(null)} />}
        {/* Beside the gallery on wide screens; below the buy box on phones (the second copy). */}
        {DOG_BEDS_FOR_SALE && <div className="teaser-wide"><DogBedTeaser /></div>}
      </div>

      <div className="info">
        <div className="eyebrow">{M.type} · Handmade in the USA</div>
        <h1 className="pdp-name">{M.title}</h1>
        <RatingLink product="ashbury" />
        <div className="pdp-collection">{M.collection}</div>
        <div className="pdp-price"><Price price={sz.price} /></div>
        <p className="fine delivery">{deliveryWords ?? `+ ${fmt(M.delivery.price)} ${M.delivery.label.toLowerCase()}`}</p>
        <SaleNote />
        <p className="fine price-assure">
          <strong>{M.guaranteeNights}-night trial</strong> with free pickup and a full refund, or a free exchange for the other feel. <strong>{M.warranty}.</strong> Or pay over time with Shop Pay Installments, subject to approval.
        </p>
        <p className="body">
          An all-natural mattress made from nature&apos;s finest materials: organic Living Wool, organic cotton and Swedish horsehair, hand-tufted with wool rosettes and made in color. A {M.combinedHeight} mattress with a {M.pillowTopHeight} pillow top sewn to the base: all natural fiber, with no foam and no chemical flame retardants.
        </p>
        <p className="fine handmade-note">
          Made by hand from natural fibers, so every {M.shortName} is a little different: the placement of the wool rosettes, the depth of the tufting and the plant-dyed shade vary slightly from piece to piece and from our photos.{" "}
          <Link href={`${ASHBURY_PATH}#hand-tufting`} className="ulink">How it&apos;s made</Link>
        </p>

        <div className="choices" id={BUY_OPTIONS_ID}>
          {GIVE_ASHBURY.active && (
            <OptGroup label="Who it's for" value={gift ? GIVE_ASHBURY.name : ""}>
              <Pills options={FOR_WHOM} value={gift ? "gift" : "me"} onChange={(id) => setGift(id === "gift")} />
            </OptGroup>
          )}
          <OptGroup label="Size" value={`${sz.label} · ${sz.dims}`}>
            <Pills options={M.sizes} value={size} onChange={setSize} />
          </OptGroup>
          {gift ? (
            <div className="give-note">
              <p className="give-note-h">They choose the feel and the color.</p>
              <p className="fine">
                Their gift box holds a swatch of every color, a lock of Living Wool, a horsehair sample and your card. In
                January they choose the color and the feel, soft or firm, and we make their Ashbury.{" "}
                <Link href={GIVE_ASHBURY.path} className="ulink">How it works</Link>
              </p>
            </div>
          ) : (<>
          <OptGroup label="Feel" value={feelLabel}>
            <Pills options={M.feels} value={feel} onChange={setFeel} />
          </OptGroup>
          <OptGroup label="Color" value={sel.label}>
            {M.colors.map((c) => (
              <button
                key={c.id}
                type="button"
                className={"chip color-chip mattress-chip" + (color === c.id ? " on" : "")}
                style={{ backgroundImage: `url(${PHOTOS[c.swatch].src})` }}
                title={c.label}
                aria-label={c.label}
                aria-pressed={color === c.id}
                onClick={() => setColor(c.id)}
              />
            ))}
          </OptGroup>
          <Link href={`/pages/fabric-swatches?fabric=twill&color=${color}`} className="ulink sw-link">Order free swatches</Link>
          </>)}
        </div>

        <div className="designed">
          {gift ? (
            <ShipsFast when="" head="Gift box arrives by Christmas" note={`Order by ${GIVE_ASHBURY.boxOrderBy}. Their mattress is handmade to order in the USA once they choose, and delivered white glove, free.`} />
          ) : (
            <ShipsFast when="3–4 days" note={`Handmade to order in the USA. ${freeGloveWords() ? `${freeGloveWords()}. Our delivery team will contact you to schedule it once your mattress is made.` : M.shipping}`} />
          )}
          {M.available ? (
            <>
              <button ref={buyRef} className="btn full" onClick={buyNow} disabled={buying}>{buying ? "Taking you to checkout\u2026" : `${gift ? "Give it" : "Buy now"} \u00b7 ${fmt(salePrice(sz.price))}`}</button>
              <button className="btn full btn-ghost" onClick={add} disabled={buying}>Add to cart</button>
              {/* Below the buttons (Clarity, Nov 23): the upsell used to sit between the options and Buy now. */}
              {/* A gift ships its box now and the mattress in January: no suite switch, no 3–4 day ship date. */}
              {!gift && <SuiteUpsell sizeId={size} feelId={feel} colorId={color} />}
              {!gift && <BuyAssure ship="days" price={salePrice(sz.price)} />}
              {buyError && <p className="fine" role="alert" style={{ color: "var(--err, #b00)", textAlign: "center" }}>{buyError}</p>}
              <PillowAddRow />
              <p className="fine buy-direct">Goes straight to secure checkout. {deliveryWords ?? `+ ${fmt(M.delivery.price)} ${M.delivery.label.toLowerCase()}`}, {M.guaranteeNights}-night trial.</p>
              <BuyBoxEmail />
              <TrustRow items={[["hand", "Handmade to order"], ["truck", "White glove delivery"], ["moon", `${M.guaranteeNights}-night trial`]]} />
              <StickyBuy
                watch={buyRef}
                photo={sel.photos[0]}
                name={M.title}
                summary={gift ? `${GIVE_ASHBURY.name} · ${sz.label}` : `${feelLabel} · ${sz.label} · ${sel.label}`}
                price={salePrice(sz.price)}
                note="Pay over time with Shop Pay Installments"
                cta={gift ? "Give it" : "Buy now"}
                onAdd={buyNow}
              />
            </>
          ) : (
            <button className="btn full" disabled aria-disabled="true">Coming soon</button>
          )}
          <div className="buy-promise">
            <p className="buy-promise-h">Sleep on it for {M.guaranteeNights} nights.</p>
            <p className="buy-promise-b">
              Give it at least {M.guaranteeMinNights} nights. If it isn&apos;t right by night {M.guaranteeNights}, we collect it for free and refund you in full. {M.exchangeLine}{" "}
              <Link href={GUARANTEE_PATH} className="ulink">How it works</Link>
            </p>
          </div>
          <ul className="buy-notes">
            <li>{M.warranty}.</li>
            <li>Pay over time with Shop Pay Installments at checkout, subject to approval.</li>
          </ul>
        </div>

        <Link href="/pages/bespoke#mattresses" className="ulink">Request a custom size</Link>
        <Link href={GUARANTEE_PATH} className="ulink">Guarantee &amp; warranty</Link>
        {DOG_BEDS_FOR_SALE && <div className="teaser-narrow"><DogBedTeaser /></div>}
      </div>
    </section>
  );
}
