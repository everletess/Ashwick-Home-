"use client";

import { swatchHref } from "@/lib/fabric-library";
import { BuyAssure } from "@/components/buy-assure";
import { ROOM_PREVIEW } from "@/lib/room-preview";
import { POR_LABEL, usePriceOnRequest } from "@/components/price-on-request";
import { RequestPricing } from "@/components/request-pricing";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart";
import { FormError, Honeypot, useFormSend } from "@/components/forms";
import { BUY_OPTIONS_ID, StickyBuy } from "@/components/sticky-buy";
import { Photo, Swatch } from "@/components/photo";
import { TintedPhoto } from "@/components/tinted-photo";
import { Lightbox } from "@/components/lightbox";
import { track } from "@/lib/pixel";
import { tintFor } from "@/lib/photos";
import { withHolidayPhotos } from "@/lib/holiday";
import { Price, SaleNote } from "@/components/sale";
import { NO_WAS_PRICE, salePrice } from "@/lib/sale";
import { CUSTOM_LEAD_TIME, FABRICS, LEAD_TIME, WOODS, fmt, getProduct, PHOTO_WOODS, nearestPhoto, photoFor, priceFor, colorsFor, type FabricId, type Option, type PhotoTag } from "@/lib/products";

type Mode = "designed" | "custom";

export function OptGroup({ label, value, children }: { label: string; value?: string; children: React.ReactNode }) {
  return (
    <div className="opt" role="group" aria-label={label}>
      <div className="opt-l"><span className="eyebrow">{label}</span><span className="opt-v">{value}</span></div>
      <div className="opt-c">{children}</div>
    </div>
  );
}

export function Pills({ options, value, onChange }: { options: Option[]; value: string; onChange: (id: string) => void }) {
  return options.map((o) => (
    <button key={o.id} type="button" className={"pill" + (value === o.id ? " on" : "")} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
      {o.label}
    </button>
  ));
}

/** Swatch color of the fabric and color a photo is tagged with. */
const shownSwatch = (t: PhotoTag) => {
  const f = t.fabric && FABRICS[t.fabric];
  return f ? (f.colors?.find((c) => c.id === t.color)?.swatch ?? f.swatch) : undefined;
};

const lab = (arr: Option[], v: string) => arr.find((o) => o.id === v)?.label ?? "";

/** "Customize" tab: anything beyond the standard choices is a request we follow up on. */
function CustomRequest({ about }: { about: string }) {
  const { sent, sending, error, onSubmit } = useFormSend("custom");
  if (sent) {
    return (
      <div className="trade-done" role="status">
        <h3 className="proc-h">Thank you.</h3>
        <p className="body">We&apos;ve received your request and will be in touch to talk it through.</p>
      </div>
    );
  }
  return (
    <form className="custom-req" onSubmit={onSubmit}>
      <Honeypot />
      <p className="body small">
        Want something different, like a deeper seat, another size or your own fabric? Tell us what you have in mind and we&apos;ll get back to you.
      </p>
      <p className="fine">Starting from: {about}</p>
      <input type="hidden" name="selection" value={about} />
      <label><span className="eyebrow">Name *</span><input name="name" autoComplete="name" required /></label>
      <label><span className="eyebrow">Email *</span><input name="email" type="email" autoComplete="email" required /></label>
      <label><span className="eyebrow">Phone</span><input name="phone" type="tel" autoComplete="tel" /></label>
      <label>
        <span className="eyebrow">Details *</span>
        <textarea name="details" rows={5} required placeholder="What you'd like changed: seat depth, size, fabric, finish, the room it's for" />
      </label>
      <FormError message={error} />
      <button className="btn full" type="submit" disabled={sending}>{sending ? "Sending…" : "Send request"}</button>
    </form>
  );
}

/** Gallery + purchase column. Takes the id (not the product) so it can be rendered from a server page. */
export function ProductView({ id, initialMode }: { id: string; initialMode: Mode }) {
  // Over the holidays the Christmas living room is the Marlowe's second photo (lib/holiday.ts).
  const p = withHolidayPhotos(getProduct(id)!);
  const cart = useCart();
  // Priced upon request (Shopify tag price-on-request): no price, no Add to cart; "Request pricing" instead.
  const por = usePriceOnRequest().has(p.id);
  const [asking, setAsking] = useState(false);
  const [mode, setModeState] = useState<Mode>(initialMode);
  const buyRef = useRef<HTMLButtonElement>(null);
  const [img, setImg] = useState(0);
  const firstColor = (f: FabricId) => colorsFor(p, f)?.[0].id;
  const [fabric, setFabricState] = useState<FabricId>(p.designedFabric);
  const [color, setColorState] = useState(firstColor(p.designedFabric) ?? "");
  const [wood, setWoodState] = useState(WOODS[0].id);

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
    const n = p.photos.length;
    goTo((img + (dx < 0 ? 1 : -1) + n) % n);
  };
  // Browsing to a photo of one of this piece's colors selects that color, so "Your selection" names what's shown.
  const goTo = (i: number) => {
    setImg(i);
    const t = p.photoTags?.[p.photos[i]];
    if (!t?.fabric || !p.fabrics.includes(t.fabric)) return;
    if (t.color && !colorsFor(p, t.fabric)?.some((c) => c.id === t.color)) return;
    setFabricState(t.fabric);
    setColorState(t.color ?? firstColor(t.fabric) ?? "");
    if (t.wood && WOODS.some((w) => w.id === t.wood)) setWoodState(t.wood);
  };

  // Keep the URL in step with the tab (/products/:id vs /products/:id/customize) without a navigation.
  const setMode = (m: Mode) => {
    setModeState(m);
    window.history.replaceState(null, "", "/products/" + p.id + (m === "custom" ? "/customize" : ""));
  };

  const current: PhotoTag = { wood: p.wood ? wood : undefined, fabric, color: color || undefined };
  // Choosing an option jumps the gallery to the photo that best matches the new selection.
  const show = (next: PhotoTag) => {
    const ph = nearestPhoto(p, next);
    setImg(ph ? p.photos.indexOf(ph) : 0);
  };
  const setFabric = (f: FabricId) => {
    const c = firstColor(f) ?? "";
    setFabricState(f);
    setColorState(c);
    show({ ...current, fabric: f, color: c || undefined });
  };
  const setColor = (c: string) => {
    setColorState(c);
    show({ ...current, color: c });
  };
  const setWood = (w: string) => {
    setWoodState(w);
    show({ ...current, wood: w });
  };

  const selFabric = FABRICS[fabric];
  const selColors = colorsFor(p, fabric);
  const selColor = selColors?.find((c) => c.id === color);
  const price = priceFor(p, fabric);
  // Meta Pixel: one ViewContent per product page view (not per option change).
  const viewed = useRef(false);
  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    track("ViewContent", { content_ids: [p.id], content_name: p.name, content_type: "product", value: por ? undefined : (price ?? undefined) });
  }, [p.id, p.name, price, por]);
  const fabricChoices = p.fabrics;
  const photo = p.photos[img];
  const shown = p.photoTags?.[photo];
  // No photo of this fabric and color: recolor the upholstery of a photo that has a mask for it.
  const tint = shown && (shown.fabric !== fabric || shown.color !== (color || undefined))
    ? tintFor(photo, selColor?.swatch ?? selFabric.swatch, shownSwatch(shown))
    : undefined;
  const note = p.photoNotes?.[photo] ?? (tint ? "Color shown digitally. Order a swatch to see it in person." : undefined);
  // When the photo shows a different fabric, color or wood than the one chosen, say so.
  const shownFabric = shown?.fabric && FABRICS[shown.fabric];
  const differs = !!shown && (
    (!tint && !!shown.fabric && shown.fabric !== fabric) ||
    (!tint && !!shown.color && shown.color !== color) ||
    (!!shown.wood && !!p.wood && shown.wood !== wood)
  );
  const shownAs = differs && shownFabric
    ? (tint
        ? [`the ${lab(PHOTO_WOODS, shown.wood!).toLowerCase()} plinth`]
        : [shownFabric.label, colorsFor(p, shown.fabric!)?.find((c) => c.id === shown?.color)?.label, shown?.wood && p.wood ? `on ${lab(PHOTO_WOODS, shown.wood).toLowerCase()}` : ""]
      ).filter(Boolean).join(" ")
    : "";
  const hasChoices = p.fabrics.length > 1 || !!selColors;

  const summary = [
    ["Fabric", selFabric.label],
    selColor && ["Color", selColor.label],
    p.wood && ["Wood", lab(WOODS, wood)],
  ].filter(Boolean) as [string, string][];

  const add = () =>
    cart.add({
      id: p.id,
      name: p.name,
      photo: photoFor(p, current) ?? p.cardPhoto ?? p.photos[0],
      price,
      delivery: p.delivery,
      qty: 1,
      mode: p.preorder ? "Pre-order" : "As designed",
      // The mill code rides along for the workroom; "_" keeps it off the cart and Shopify checkout.
      options: selColor?.code ? [...summary, ["_Mill code", selColor.code]] : summary,
    });

  return (
    <section className="pdp wrap">
      <div className="gal">
        <div className="gal-main" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipeX.current = null)}>
          <div className="gal-photo zoomable" onClick={() => (swiped.current ? (swiped.current = false) : setZoom(img))}>
            <Photo src={photo} label={p.name} sizes="(max-width: 960px) 100vw, 56vw" preload={img === 0} />
            {tint && <TintedPhoto photo={photo} tint={tint} />}
            <button type="button" className="gal-zoom" aria-label="Enlarge photo" onClick={(e) => { e.stopPropagation(); setZoom(img); }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" /></svg></button>
          </div>
          {hasChoices && (
            <div className="sel-swatch" aria-live="polite">
              <span className={"sel-chip tex-" + selFabric.tex} style={{ background: selColor?.swatch ?? selFabric.swatch }} />
              <span className="sel-label">
                <span className="eyebrow">Your selection</span>
                {[selFabric.label, selColor?.label, p.wood ? lab(WOODS, wood) : ""].filter(Boolean).join(" · ")}
              </span>
            </div>
          )}
        </div>
        {(note || shownAs) && <p className="gal-note">{[note, shownAs && `Photo shows ${shownAs}.`].filter(Boolean).join(" ")}</p>}
        {p.photos.length > 1 && (
          <div className="gal-thumbs">
            {p.photos.map((ph, i) => (
              <button key={ph} className={i === img ? "on" : ""} aria-label={"Image " + (i + 1)} aria-pressed={i === img} onClick={() => goTo(i)}>
                <Photo src={ph} label="" sizes="84px" />
              </button>
            ))}
          </div>
        )}
        {zoom != null && (
          <Lightbox
            items={p.photos.map((ph) => ({ photo: ph, alt: p.name }))}
            start={zoom}
            onClose={() => setZoom(null)}
            overlay={(ph) => {
              // The chosen fabric color, recolored on photos that show another one (as in the gallery).
              const t = p.photoTags?.[ph];
              const c = t && (t.fabric !== fabric || t.color !== (color || undefined)) ? tintFor(ph, selColor?.swatch ?? selFabric.swatch, shownSwatch(t)) : undefined;
              return c ? <TintedPhoto photo={ph} tint={c} /> : null;
            }}
          />
        )}
      </div>

      <div className="info">
        <div className="eyebrow">{p.type} · Made to order · Handmade in the USA</div>
        <h1 className="pdp-name">{p.name}</h1>
        {por ? (
          <>
            <div className="pdp-price por-price">{POR_LABEL}</div>
            <p className="por-line">Made to order in our American workshop. Our design team will share pricing, fabrics and lead time.</p>
          </>
        ) : (
          <>
            <div className="pdp-price"><Price price={price} from={p.priceFrom} was={!NO_WAS_PRICE.has(p.id)} /></div>
            <SaleNote />
            {p.delivery && <p className="fine delivery">+ {fmt(p.delivery.price)} white glove delivery per order, however many pieces</p>}
          </>
        )}
        <p className="body">{p.line}</p>

        <div className="choices" id={BUY_OPTIONS_ID}>
          {fabricChoices.length > 1 && (
            <OptGroup label="Fabric" value={selFabric.label + (fabricChoices.some((f) => priceFor(p, f) !== priceFor(p, fabricChoices[0])) ? " · " + fmt(price) : "")}>
              {fabricChoices.map((f) => <Swatch key={f} f={f} size={52} on={fabric === f} onClick={() => setFabric(f)} />)}
            </OptGroup>
          )}
          {selColors && (
            <OptGroup label={fabricChoices.length > 1 ? "Color" : selFabric.label} value={selColor?.label ?? ""}>
              {selColors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={"chip color-chip tex-" + selFabric.tex + (color === c.id ? " on" : "")}
                  style={{ background: c.swatch }}
                  title={c.label}
                  aria-label={c.label}
                  aria-pressed={color === c.id}
                  onClick={() => setColor(c.id)}
                />
              ))}
            </OptGroup>
          )}
          {selFabric.detail && <p className="fine">{selFabric.label}: {selFabric.detail}</p>}
          {p.wood && (WOODS.length > 1
            ? <OptGroup label="Wood" value={lab(WOODS, wood)}><Pills options={WOODS} value={wood} onChange={setWood} /></OptGroup>
            : <p className="fixed-opt"><span>Base</span> {lab(WOODS, wood)}</p>)}
        </div>

        {por ? (
          <div className="designed por-cta">
            <button type="button" className="btn full" onClick={() => setAsking(true)}>Request pricing</button>
            <p className="fine">Questions? Call or text <a href="tel:+17473265978" className="ulink">(747) 326-5978</a></p>
            {asking && <RequestPricing piece={p.name} selection={summary.filter(([k]) => k !== "Wood").map(([, v]) => v).join(" · ")} onClose={() => setAsking(false)} />}
          </div>
        ) : (<>
        <div className="mode" role="tablist">
          <button role="tab" aria-selected={mode === "designed"} className={mode === "designed" ? "on" : ""} onClick={() => setMode("designed")}>As designed</button>
          <button role="tab" aria-selected={mode === "custom"} className={mode === "custom" ? "on" : ""} onClick={() => setMode("custom")}>Customize</button>
        </div>

        {mode === "designed" ? (
          <div className="designed" role="tabpanel">
            <p className="lead-time">{p.leadTime ?? LEAD_TIME}</p>
            <button ref={buyRef} className="btn full" onClick={add}>
              {p.preorder ? "Pre-order" : "Add to cart"} · {fmt(salePrice(price))}
            </button>
            <StickyBuy
              watch={buyRef}
              photo={photoFor(p, current) ?? p.cardPhoto ?? p.photos[0]}
              name={p.name}
              summary={summary.map(([, v]) => v).join(" · ")}
              price={salePrice(price)}
              note={p.delivery ? `+ ${fmt(p.delivery.price)} white glove delivery per order` : undefined}
              cta={p.preorder ? "Pre-order" : "Add to cart"}
              onAdd={add}
            />
            <BuyAssure ship="furniture" price={salePrice(price)} />
            {p.preorder && (
              <p className="fine">This piece is available to pre-order. We&apos;ll confirm your order and estimated ship date by email.</p>
            )}
          </div>
        ) : (
          <div className="custom" role="tabpanel">
            {!p.leadTime && <p className="lead-time">{CUSTOM_LEAD_TIME}</p>}
            <CustomRequest about={[p.name, ...summary.map(([, v]) => v)].join(" · ")} />
          </div>
        )}

        </>)}
        <p className="fine" style={{ marginTop: 14 }}>14-day returns on pieces as designed. <Link href="/pages/ordering" className="ulink">Details</Link></p>
        <p className="fine"><Link href="/pages/terms#returns" className="ulink-inline">15% restocking fee; return shipping paid by the customer.</Link></p>
        <div className="assure">
          <span>Made to order</span><span>Handmade in the USA</span>{!por && <span>Pay over time with Shop Pay Installments</span>}
        </div>
        <Link href={swatchHref(fabric, color)} className="ulink">Order free swatches</Link>
        <p className="see-space"><Link href={`${ROOM_PREVIEW.path}?piece=${p.id}`} className="ulink">See it in your space</Link> <span className="fine">Send us a photo of your room and we&apos;ll show you the {p.name.replace(/^The /, "")} in it, free.</span></p>
      </div>
    </section>
  );
}
