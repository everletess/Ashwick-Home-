"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Stop the page behind an overlay from scrolling (mainly for touch devices). */
function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, [locked]);
}
import { pillowCount, pillowSetSave, pillowSetUnit } from "@/lib/pillow-sets";
import { PILLOW_ID } from "@/lib/pillow";
import { bundleIdOf, useCart, type CartLine, CartNoticeBox, unitTotal } from "@/components/cart";
import { HOLD } from "@/lib/hold";
import { BUNDLE_CONFIG, NO_WAS_PRICE, SLEEP_SUITE, SLEEP_SUITE_BEDDING_NAME, bundleColorOf, bundlePhotoFor, bundleTitleFor, SALE, bundlePrice, deliveryFor, isFurnitureLine, mattressGloveFree, GLOVE_OFFER, orderDelivery, salePrice, GIFT, giftActive, giftCounts, defaultGiftCover, saleEndWords, giftEndDay, type GiftCover } from "@/lib/sale";
import { STUDIO_EMAIL, STUDIO_PHONE } from "@/lib/site";
import { PRODUCTS } from "@/lib/products";
import type { PhotoKey } from "@/lib/photos";
import { SHOW_SIGNUP_EVENT } from "@/components/email-popup";
import { SUBSCRIBED_EVENT, SUBSCRIBED_KEY } from "@/lib/subscribe";
import { trackThen } from "@/lib/pixel";
import { attributionAttributes } from "@/lib/attribution";
import { GIFTS_PATH, cartHolidayNote, giftsActive, holidayBarLine, type HolidayKind } from "@/lib/holiday";
import { saveCart, normalizePhone } from "@/lib/subscribe";
import { MATTRESS, MATTRESS_PATH } from "@/lib/mattress";
import { NewBadge, useNow } from "@/components/bf-push";
import { DOG_BED_ID, NOOK, hideDogBedHref } from "@/lib/dog-bed";
import { closedNote } from "@/lib/delivery-estimate";
import { GIVE_ASHBURY, isAshburyGift } from "@/lib/give-ashbury";
import { ASHBURY_PATH, FURNITURE_MATERIALS_PATH, MATERIALS_PATH } from "@/lib/materials";

const MATERIAL_LINKS: [string, string, string][] = [
  ["The Ashbury", "Inside the mattress", ASHBURY_PATH],
  ["Furniture", "Frames, fills and fabrics", FURNITURE_MATERIALS_PATH],
];

const MENU_SLEEP: [string, string][] = ([
  ["The Ashbury", "/products/luxury-organic-mattress"],
  ["Pillows", "/collections/pillows"],
  ["Dog Beds", "/collections/dog-beds"],
  ["Bundles", "/collections/bundles"],
] as [string, string][]).filter(([, h]) => !hideDogBedHref(h));
const MENU_LIVING: [string, string][] = [
  ["Sofas", "/collections/sofas"],
  ["Chairs", "/collections/chairs"],
  ["See it in your space", "/pages/see-it-in-your-space"],
];
/** What the menu search looks through: product and page names. */
const SEARCH_INDEX: [string, string][] = ([
  ["The Ashbury mattress", "/products/luxury-organic-mattress"],
  ["Pillow: Living Wool + Organic Latex", "/products/pillow-living-wool-latex"],
  ["Pillow: Living Wool + Horsehair", "/products/pillow-living-wool-horsehair"],
  ["Pillow: 100% Organic Cotton", "/products/pillow-organic-cotton"],
  ["Pillows", "/collections/pillows"],
  ["The Ashbury Dog Bed", "/products/organic-dog-bed"],
  ["The Nook Dog Bed", "/products/nook-dog-bed"],
  ...PRODUCTS.map((p): [string, string] => [p.name, "/products/" + p.id]),
  ["Bespoke", "/pages/bespoke"], ["See it in your space", "/pages/see-it-in-your-space"], ["Trade", "/pages/trade"], ["Delivery", "/pages/delivery"], ["Care", "/pages/care"],
  ["FAQs", "/pages/faqs"], ["Returns and terms", "/pages/terms#returns"], ["Black Friday", "/black-friday"], ["Our story", "/pages/our-story"],
] as [string, string][]).filter(([, h]) => !hideDogBedHref(h));

function MenuSearch() {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const hits = term ? SEARCH_INDEX.filter(([n]) => n.toLowerCase().includes(term)).slice(0, 6) : [];
  return (
    <div className="mmenu-search">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products and pages" aria-label="Search products and pages" autoComplete="off" />
      {term && (
        <ul className="mmenu-hits">
          {hits.length ? hits.map(([n, href]) => <li key={href + n}><Link href={href}>{n}</Link></li>) : <li className="none">Nothing found. Email {STUDIO_EMAIL} and we'll help.</li>}
        </ul>
      )}
    </div>
  );
}

const SLEEP_LINKS: [string, string, string][] = ([
  ["The Ashbury", "Organic mattress, made in color", "/products/luxury-organic-mattress"],
  ["Pillows", "Three fills, four cover colors", "/collections/pillows"],
  ["Dog Beds", "The Ashbury Dog Bed and The Nook", "/collections/dog-beds"],
  ["Bundles", hideDogBedHref("/bundles/best-friends") ? "The Complete Sleep Suite" : "Complete Sleep Suite, Best Friends", "/collections/bundles"],
] as [string, string, string][]).filter(([, , h]) => !hideDogBedHref(h));
const LIVING_LINKS: [string, string, string][] = [
  ["Sofas", "Sofas and a loveseat", "/collections/sofas"],
  ["Chairs", "Chairs and an ottoman", "/collections/chairs"],
  ["See it in your space", "Send a photo of your room, free", "/pages/see-it-in-your-space"],
];
const STORY_LINKS: [string, string, string][] = [
  ["Our story", "Why we make what we make", "/pages/our-story"],
  ["Materials", "What goes into everything", MATERIALS_PATH],
  ["The Ashbury", "Inside the mattress", ASHBURY_PATH],
  ["Furniture materials", "Frames, fills and fabrics", FURNITURE_MATERIALS_PATH],
];
const MARLOWE_PHOTO = PRODUCTS.find((p) => p.id === "marlowe")!.photos[0] as PhotoKey;

const MATTRESS_LINKS: [string, string, string][] = ([
  ["The Ashbury", "Organic mattress, made in color", "/products/luxury-organic-mattress"],
  ["Dog Beds", "The Ashbury and The Nook", "/collections/dog-beds"],
] as [string, string, string][]).filter(([, , h]) => !hideDogBedHref(h));

/** A header link that opens a small menu on hover or click (Mattress, Materials). */
function NavMenu({ label, id, links, all, align = "right", feature, labelHref }: { label: string; id: string; links: [string, string, string][]; all?: [string, string]; align?: "left" | "right"; feature?: { photo: PhotoKey; alt: string; href: string; caption: string }; labelHref?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [path, setPath] = useState(pathname);
  if (path !== pathname) {
    setPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);
  const hover = (v: boolean) => (e: React.PointerEvent) => e.pointerType === "mouse" && setOpen(v);
  return (
    <div className="nav-dd" ref={ref} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <button type="button" className="linkbtn nav-dd-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        {label}<span className="nav-dd-caret" aria-hidden="true" />
      </button>
      {open && (
        <div className={"nav-dd-panel" + (align === "left" ? " left" : "") + (feature ? " mega" : "")} id={id}>
          <div className="nav-dd-links">
            {links.map(([t, d, href]) => (
              <Link key={href} href={href} className="nav-dd-item">
                <span className="nav-dd-t">{t}{t === "Pillows" && <NewBadge />}</span>
                <span className="nav-dd-d">{d}</span>
              </Link>
            ))}
            {all && <Link href={all[1]} className="nav-dd-all">{all[0]}</Link>}
          </div>
          {feature && (
            <Link href={feature.href} className="nav-dd-feat" aria-label={feature.caption}>
              <Photo src={feature.photo} label={feature.alt} fill sizes="320px" />
              <span>{feature.caption}</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

import { Photo } from "@/components/photo";
import { CartUpgrade, CartUpsell } from "@/components/cart-upsell";
import upsell from "@/components/cart-upsell.module.css";
import { fmt } from "@/lib/products";

const isDogBed = (id: string) => id === DOG_BED_ID || id === NOOK.id;
/** How a cart line ships, for the holiday order-by dates (lib/holiday.ts). */
const holidayKind = (i: CartLine): HolidayKind =>
  isFurnitureLine(i) ? "furniture" : isAshburyGift(i) || i.id === PILLOW_ID || i.id === BUNDLE_CONFIG.beddingSet.handle ? "pillow" : isDogBed(i.id) ? "dog-bed" : "days";

/** The longest gift message we pass on (it goes on the Shopify order as its note). */
const GIFT_MSG_MAX = 300;

/**
 * Through Christmas: the order-by date for what's in the cart, and "This is a gift" with a message (Tessa, Nov 26).
 * The message goes on the Shopify order as its note, so whoever packs the order sees it.
 */
function CartHoliday({ items, gift, onGift }: { items: CartLine[]; gift: { on: boolean; msg: string }; onGift: (g: { on: boolean; msg: string }) => void }) {
  useNow();
  const note = cartHolidayNote([...new Set(items.map(holidayKind))]);
  return (
    <div className="cart-holiday">
      {note && <p className="cart-holiday-note">{note}</p>}
      <label className="cart-gift-toggle">
        <input type="checkbox" checked={gift.on} onChange={(e) => onGift({ ...gift, on: e.target.checked })} />
        <span>This is a gift</span>
      </label>
      {gift.on && (
        <div className="cart-gift-msg">
          <label htmlFor="cart-gift-msg">Gift message (optional)</label>
          <textarea id="cart-gift-msg" rows={3} maxLength={GIFT_MSG_MAX} placeholder="Merry Christmas! With love…" value={gift.msg} onChange={(e) => onGift({ ...gift, msg: e.target.value })} />
          <p className="fine">We&rsquo;ll include your message with the delivery.</p>
        </div>
      )}
    </div>
  );
}

/** The line under the cart subtotal: delivery (white glove for furniture and the mattress, free for dog beds), ship time and payment. */
/** What the cart's qualifying products cost after the sale: the gift's threshold (mirrors /api/checkout). */
const giftBasis = (items: CartLine[]) =>
  items.filter((i) => giftCounts(i.id)).reduce((s, i) => s + (i.price == null ? 0 : (unitTotal(i) - (i.delivery && !isFurnitureLine(i) && !mattressGloveFree() ? i.delivery.price : 0)) * i.qty), 0);
const giftEarned = (items: CartLine[]) => giftActive() && items.length > 0 && giftBasis(items) >= GIFT.threshold;

/** The gift line in the cart: how much more to spend (only while the gift runs). Once earned, GiftPicker says it instead. */
function giftNote(items: CartLine[]) {
  if (!giftActive() || !items.length || giftEarned(items)) return "";
  const basis = giftBasis(items);
  const more = Math.ceil(GIFT.threshold - basis);
  return basis > 0 ? `Spend $${more.toLocaleString("en-US")} more for ${GIFT.phrase}, through ${giftEndDay()}. ` : "";
}

/** Once the order qualifies: the two free pillows, with the cover color to choose (starts on the mattress color). */
function GiftPicker({ cover, onPick }: { cover: GiftCover; onPick: (c: GiftCover) => void }) {
  return (
    <div className="gift-pick" role="group" aria-label="Cover color for your free pillows">
      <p className="gift-pick-title">Your {GIFT.phrase} are added free at checkout</p>
      <p className="gift-pick-sub">Organic cotton, Standard. Choose the cover:</p>
      <div className="gift-pick-row">
        {GIFT.covers.map((c) => (
          <button key={c} type="button" className="gift-pick-opt" aria-pressed={c === cover} onClick={() => onPick(c)}>{c}</button>
        ))}
      </div>
    </div>
  );
}

function cartNote(items: CartLine[]) {
  const sale = (SALE.active ? `${SALE.name}: ${SALE.percent}% off is applied automatically at checkout. ` : "") + giftNote(items);
  const gifts = items.some(isAshburyGift);
  const freeGlove = gifts
    ? `${GIVE_ASHBURY.name}: the gift box arrives by Christmas (order by ${GIVE_ASHBURY.boxOrderBy}); in January they choose the color and feel, and white glove delivery is free. `
    : mattressGloveFree() && items.some((i) => i.id === MATTRESS.id) ? `White glove delivery on the mattress is free ${SALE.active ? "during the sale" : `through ${GLOVE_OFFER.day}`}. ` : "";
  if (!items.every((i) => i.delivery || isDogBed(i.id))) return sale + freeGlove + "Pay in full at checkout, or over time with Shop Pay Installments, subject to approval. Taxes and shipping calculated at checkout.";
  // A gifted Ashbury is made in January, so the ship times are for the mattresses bought for now.
  const mattress = items.some((i) => i.id === MATTRESS.id && !isAshburyGift(i));
  const dogBeds = items.some((i) => isDogBed(i.id));
  return sale + freeGlove + [
    items.some((i) => deliveryFor(i)?.price) && "Includes white glove delivery.",
    !gifts && items.some((i) => i.id === MATTRESS.id) && !items.some((i) => deliveryFor(i)?.price) && !mattressGloveFree() && "White glove delivery is free during the sale.",
    dogBeds && "Dog beds ship free.",
    mattress && (dogBeds ? "Mattresses ship within 3–4 days; dog beds usually within 3–4 business days." : "Ships within 3–4 days."),
    !mattress && dogBeds && "Usually ships within 3–4 business days.",
    (mattress || dogBeds) && closedNote(new Date()),
    mattress && "Our delivery team will contact you to schedule your mattress delivery.",
    "Pay in full at checkout, or over time with Shop Pay Installments, subject to approval.",
    "Taxes calculated at checkout.",
  ].filter(Boolean).join(" ");
}

/** Cart lines in order, with the three lines of a Best Friends Bundle gathered into one group. */
function groupLines(items: CartLine[]) {
  const out: { bundle: boolean; lines: CartLine[] }[] = [];
  for (const i of items) {
    const b = bundleIdOf(i);
    const hit = b == null ? undefined : out.find((g) => g.bundle && bundleIdOf(g.lines[0]) === b);
    if (hit) hit.lines.push(i);
    else out.push({ bundle: b != null, lines: [i] });
  }
  return out;
}

/** Quantity and Remove for a line (a bundle's pair moves together). */
function LineActions({ line }: { line: CartLine }) {
  const cart = useCart();
  return (
    <div className="line-act">
      <div className="qty">
        <button aria-label="Decrease quantity" onClick={() => cart.qty(line.lineId, line.qty - 1)}>−</button>
        <span>{line.qty}</span>
        <button aria-label="Increase quantity" onClick={() => cart.qty(line.lineId, line.qty + 1)}>+</button>
      </div>
      <button className="rm" onClick={() => cart.remove(line.lineId)}>Remove</button>
    </div>
  );
}

export function Wordmark({ tagline = true }: { tagline?: boolean }) {
  return (
    <Link href="/" className="wm">
      <span className="wm-t">ASHWICK HOME</span>
      {tagline && <span className="wm-s">Made of nature. Built to last.</span>}
    </Link>
  );
}

const ANNOUNCE_MS = 5000;
const SALE_BAR_KEY = "ashwick-sale-bar-dismissed";

/**
 * Alternates "Handmade to order…" with the 15% offer, which opens the email sign-up. Subscribers only see the
 * first line. Pauses while hovered or focused.
 */
export function AnnouncementBar() {
  // Re-renders every 30 seconds, so the countdown moves and the bar switches back the moment the sale ends.
  const now = useNow();
  const [offer, setOffer] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from storage after mount
      setDismissed(sessionStorage.getItem(SALE_BAR_KEY) === "1");
    } catch {}
  }, []);
  const [showOffer, setShowOffer] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let subscribed = false;
    try {
      subscribed = localStorage.getItem(SUBSCRIBED_KEY) === "subscribed";
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from storage after mount
    setOffer(!subscribed);
    const done = () => { setOffer(false); setShowOffer(false); };
    window.addEventListener(SUBSCRIBED_EVENT, done);
    return () => window.removeEventListener(SUBSCRIBED_EVENT, done);
  }, []);

  useEffect(() => {
    if (!offer || paused) return;
    const t = setInterval(() => setShowOffer((v) => !v), ANNOUNCE_MS);
    return () => clearInterval(t);
  }, [offer, paused]);

  // During the sale the bar carries the event (a link to its page, closable for the visit); otherwise the usual lines.
  if (SALE.active) {
    if (dismissed) return null;
    return (
      <div className="announce announce-sale">
        <div className="announce-row">
          <Link href={SALE.path} className="announce-link">
            {/* The end date appears once the clock has started in the browser, so server and first paint agree. */}
            <span className="announce-long">{SALE.name}{SALE.extended ? ", extended" : ""} · {SALE.percent}% off everything{now != null && saleEndWords(now) && ` · ${saleEndWords(now)}`}</span>
            <span className="announce-short">{SALE.percent}% off everything{now != null && saleEndWords(now, true) && ` · ${saleEndWords(now, true)}`}</span>
          </Link>
          {HOLD.active && (
            <Link href={HOLD.path} className="announce-hold">
              <span className="announce-long">Not ready? Hold your price</span>
              <span className="announce-short">Hold your price</span>
            </Link>
          )}
        </div>
        <button
          type="button"
          className="announce-x"
          aria-label="Dismiss announcement"
          onClick={() => {
            setDismissed(true);
            try { sessionStorage.setItem(SALE_BAR_KEY, "1"); } catch {}
          }}
        >
          ×
        </button>
      </div>
    );
  }

  // After Black Friday, through Christmas: the order-by dates, linking to the Holiday Gifts page.
  // Through Dec 10 the bar leads with the free white glove offer on the Ashbury (Tessa, Dec 6), then the holiday dates.
  const gloveLine = GLOVE_OFFER.active ? `Free white glove delivery on the Ashbury · Order by ${GLOVE_OFFER.day} for Christmas` : null;
  const holidayLine = gloveLine ?? holidayBarLine();
  if (holidayLine) {
    if (dismissed) return null;
    return (
      <div className="announce announce-sale">
        <Link href={gloveLine ? MATTRESS_PATH : GIFTS_PATH} className="announce-link"><span>{holidayLine}</span></Link>
        <button
          type="button"
          className="announce-x"
          aria-label="Dismiss announcement"
          onClick={() => {
            setDismissed(true);
            try { sessionStorage.setItem(SALE_BAR_KEY, "1"); } catch {}
          }}
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <div className="announce" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <span className={showOffer ? "announce-msg" : "announce-msg on"} aria-hidden={showOffer}>Free shipping on pillows · {MATTRESS.guaranteeNights}-night trial on the Ashbury</span>
      {offer && (
        <button
          type="button"
          className={showOffer ? "announce-msg announce-offer on" : "announce-msg announce-offer"}
          tabIndex={showOffer ? 0 : -1}
          aria-hidden={!showOffer}
          onClick={() => window.dispatchEvent(new Event(SHOW_SIGNUP_EVENT))}
        >
          {SALE.active ? "Join the Ashwick Letter" : "Click for 15% off your first order"}
        </button>
      )}
    </div>
  );
}

export function Header() {
  const cart = useCart();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  // Close the mobile menu whenever the route changes.
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenu(false);
  }
  useScrollLock(menu);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  const openCart = () => cart.setOpen(true);
  const cartLabel = `Cart (${cart.count})`;

  return (
    <header className="hdr">
      <div className="hdr-in">
        <nav className="nav" aria-label="Shop">
          <Link href="/collections/all">Shop</Link>
          {giftsActive() && <Link href={GIFTS_PATH}>Gifts</Link>}
          <NavMenu label="Sleep" id="sleep-menu" links={SLEEP_LINKS} all={["Shop the bedroom", "/collections/bedroom"]} align="left" feature={{ photo: "mattress-room-sorrel", alt: "The Ashbury in Sorrel in a sunlit bedroom", href: MATTRESS_PATH, caption: "The Ashbury in Sorrel" }} />
          <NavMenu label="Living" id="living-menu" links={LIVING_LINKS} all={["Shop the living room", "/collections/sofas"]} align="left" feature={{ photo: MARLOWE_PHOTO, alt: "The Marlowe sofa", href: "/products/marlowe", caption: "The Marlowe" }} />
          <Link href="/pages/bespoke">Bespoke</Link>
          <NavMenu label="Our story" id="story-menu" links={STORY_LINKS} align="left" />
        </nav>
        <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <span></span>
          <span></span>
        </button>
        <Wordmark />
        <nav className="nav r" aria-label="Ashwick">
          <Link href="/pages/trade" className="nav-trade">Trade</Link>
          <Link href="/account">Account</Link>
          <button type="button" className="linkbtn" onClick={openCart}>{cartLabel}</button>
        </nav>
        <button type="button" className={"mcart linkbtn " + upsell.mcartLabel} aria-label={cartLabel} data-label={cartLabel} onClick={openCart}></button>
      </div>
      {/* On <body>, above the add-to-cart bar, chat button and 15% tab (inside the sticky header it was capped below them).
          Any link closes it, including one to the page you're already on. */}
      {menu && createPortal(
        <div
          className="mmenu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setMenu(false)}
        >
          <div className="mmenu-top">
            <Wordmark tagline={false} />
            <button className="x" aria-label="Close" onClick={() => setMenu(false)}>×</button>
          </div>
          <MenuSearch />
          <nav className="mmenu-words" aria-label="Shop">
            {SALE.active && <Link href={SALE.path} className="mmenu-sale">{SALE.name}: {SALE.percent}% off</Link>}
            {giftsActive() && <Link href={GIFTS_PATH} className="mmenu-sale">Holiday gifts</Link>}
            <Link href="/collections/all">Shop all</Link>
            <p className="mmenu-group">Sleep</p>
            {MENU_SLEEP.map(([t, href]) => <Link key={t} href={href}>{t}{t === "Pillows" && <NewBadge />}</Link>)}
            <p className="mmenu-group">Living</p>
            {MENU_LIVING.map(([t, href]) => <Link key={t} href={href}>{t}</Link>)}
            <p className="mmenu-group">More</p>
            <Link href="/pages/bespoke">Bespoke</Link>
            <Link href="/pages/trade">Trade</Link>
          </nav>
          <nav className="mmenu-sub">
            <Link href="/pages/our-story">Our story</Link>
            <Link href={MATERIALS_PATH}>Materials</Link>
            <Link href="/pages/care">Care</Link>
            <a href={`mailto:${STUDIO_EMAIL}`}>Contact</a>
            <Link href="/account">Account</Link>
          </nav>
        </div>,
        document.body,
      )}
    </header>
  );
}

/** The cart: a drawer (bottom sheet on a phone) everywhere, or, with `page`, the same contents laid out as the /cart page. */
export function CartDrawer({ page = false }: { page?: boolean }) {
  const cart = useCart();
  const isOpen = page || cart.open;
  const close = () => cart.setOpen(false);
  const [checking, setChecking] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  // The free pillows' cover: the shopper's pick, else the color matching their mattress.
  const [giftPick, setGiftPick] = useState<GiftCover | null>(null);
  const [giftMsg, setGiftMsg] = useState<{ on: boolean; msg: string }>({ on: false, msg: "" });
  const giftCover = giftPick ?? defaultGiftCover(cart.items.map((i) => ({ productId: i.id, options: i.options })));
  const [saveEmail, setSaveEmail] = useState("");
  const [savePhone, setSavePhone] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "sending" | "done" | "error" | "badphone">("idle");
  // The email offer is open whenever the cart opens, on phones too: most add-to-carts here are phone visitors
  // who leave without buying, and this is the moment they're most interested.
  const [offerOpen, setOfferOpen] = useState(false);
  // Phones: the email offer stays folded (one line) so the products and Check out stay visible. Desktop has room, so it opens.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follows the drawer opening, and the screen width
    if (isOpen) setOfferOpen(!window.matchMedia("(max-width: 640px)").matches);
  }, [isOpen]);

  // Phones: the cart is a bottom sheet. Drag the header down, or tap outside, to close it.
  const sheetRef = useRef<HTMLElement>(null);
  const dragY = useRef<number | null>(null);
  const onDragStart = (e: React.TouchEvent) => { dragY.current = e.touches[0].clientY; };
  const onDragMove = (e: React.TouchEvent) => {
    if (dragY.current == null || !sheetRef.current) return;
    const dy = Math.max(0, e.touches[0].clientY - dragY.current);
    sheetRef.current.style.transition = "none";
    sheetRef.current.style.transform = `translateY(${dy}px)`;
  };
  const onDragEnd = (e: React.TouchEvent) => {
    if (dragY.current == null || !sheetRef.current) return;
    const dy = e.changedTouches[0].clientY - dragY.current;
    dragY.current = null;
    sheetRef.current.style.transition = "";
    sheetRef.current.style.transform = "";
    if (dy > 70) cart.setOpen(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveEmail.trim()) return;
    const phone = savePhone.trim() ? normalizePhone(savePhone) : null;
    if (savePhone.trim() && !phone) {
      setSaveState("badphone");
      return;
    }
    setSaveState("sending");
    try {
      await saveCart(
        saveEmail,
        cart.items.map((i) => ({ productId: i.id, name: i.name, qty: i.qty, price: i.price, options: i.options, photo: i.photo })),
        cart.subtotal,
        phone,
      );
      setSaveState("done");
    } catch {
      setSaveState("error");
    }
  };

  const checkout = async () => {
    setChecking(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: cart.items.map((i) => ({
            productId: i.id,
            qty: i.qty,
            options: i.options,
          })),
          giftCover,
          attribution: attributionAttributes(),
          ...(giftMsg.on ? { gift: { message: giftMsg.msg.slice(0, GIFT_MSG_MAX) } } : {}),
        }),
      });
      const data = await res.json();
      // Lines Shopify no longer sells in those options come out of the cart with a note; checkout goes ahead without them.
      if (Array.isArray(data.skipped) && data.skipped.length) cart.drop(data.skipped.map((n: number) => cart.items[n]?.lineId).filter(Boolean));
      if (!res.ok || !data.checkoutUrl) throw new Error(data.error ?? "Checkout failed");

      // Meta Pixel: InitiateCheckout, then a short pause so the event is sent
      // before the redirect to Shopify unloads the page.
      trackThen(
        "InitiateCheckout",
        {
          value: cart.subtotal ?? 0,
          num_items: cart.items.reduce((s, i) => s + i.qty, 0),
          content_ids: cart.items.map((i) => i.id),
          contents: cart.items.map((i) => ({ id: i.id, quantity: i.qty, item_price: i.price ?? undefined })),
          content_type: "product",
        },
        () => {
          window.location.href = data.checkoutUrl;
        },
      );
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setChecking(false);
    }
  };

  useScrollLock(!page && cart.open);
  useEffect(() => {
    if (page || !cart.open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cart.setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cart, page]);

  return (
    <>
      {!page && <div className={"scrim" + (cart.open ? " on" : "")} onClick={close}></div>}
      <aside ref={sheetRef} className={"drawer" + (page ? " drawer-page on" : cart.open ? " on" : "")} aria-hidden={!isOpen} aria-label="Cart" inert={!isOpen}>
        {page ? (
          <div className="drawer-h"><h1 className="h3">Your cart</h1></div>
        ) : (
          <div className="drawer-h" onTouchStart={onDragStart} onTouchMove={onDragMove} onTouchEnd={onDragEnd}>
            <span className="drawer-grab" aria-hidden="true"></span>
            <div className="h3">Your cart</div>
            <button className="x" aria-label="Close cart" onClick={close}>×</button>
          </div>
        )}
        <div className="drawer-b">
          <CartNoticeBox onNavigate={close} />
          <CartUpgrade />
          {cart.items.length === 0 && (
            <div className="empty">
              <p className="body">Your cart is empty.</p>
              <Link href="/collections/all" className="btn" onClick={close}>Shop the collection</Link>
            </div>
          )}
          {groupLines(cart.items).map((g) =>
            g.bundle ? (
              <div className="line bundle-line" key={g.lines[0].lineId}>
                <div className="bundle-pics">
                  <Photo src={bundlePhotoFor(g.lines[0].options.find(([k]) => k === "_Bundle")?.[1] ?? "", bundleColorOf(g.lines))} label={bundleTitleFor(g.lines[0].options.find(([k]) => k === "_Bundle")?.[1] ?? "")} className="line-img" sizes="96px" preload />
                </div>
                <div>
                  <div className="line-top">
                    <span className="line-name">{bundleTitleFor(g.lines[0].options.find(([k]) => k === "_Bundle")?.[1] ?? "")}</span>
                    <span className="line-price">
                      <s className="price-was">{fmt(g.lines.reduce((s, i) => s + (i.price ?? 0), 0) * g.lines[0].qty)}</s>
                      {fmt(g.lines.reduce((s, i) => s + bundlePrice(i.price ?? 0), 0) * g.lines[0].qty)}
                    </span>
                  </div>
                  <div className="line-mode">{SALE.percent}% off{BUNDLE_CONFIG.whiteGloveIncluded ? " · Free white glove" : ""}</div>
                  {g.lines.map((i) => (
                    <div className="line-opt bundle-item" key={i.lineId}>
                      <strong>{i.id === BUNDLE_CONFIG.beddingSet.handle && i.options.some(([k, v]) => k === "_Bundle" && v === SLEEP_SUITE.name) ? SLEEP_SUITE_BEDDING_NAME : i.name}</strong>{" "}
                      {i.id === BUNDLE_CONFIG.beddingSet.handle
                        ? (() => { const o = (k: string) => i.options.find(([key]) => key === k)?.[1] ?? ""; return `${o("Mattress size")} · ${o("Pillow")} pillows, ${o("Pillow size")} in · ${o("Cover color")} covers · Mattress Protector`; })()
                        : i.options.filter(([k]) => !k.startsWith("_") && k !== "Feel").map(([, v]) => v).join(" · ")}
                    </div>
                  ))}
                  <LineActions line={g.lines[0]} />
                </div>
              </div>
            ) : (
              g.lines.map((i) => {
                const d = deliveryFor(i);
                return (
                  <div className="line" key={i.lineId}>
                    <Photo src={i.photo} label={i.name} className="line-img" sizes="96px" preload />
                    <div>
                      <div className="line-top">
                        <span className="line-name">{i.name}</span>
                        <span className="line-price">
                          {i.price == null ? "[PRICE]" : i.id === PILLOW_ID && pillowSetSave(pillowCount(cart.items)) > 0 ? <><s className="price-was">{fmt(i.price * i.qty)}</s>{fmt(pillowSetUnit(i.price, pillowCount(cart.items)) * i.qty)}</> : SALE.active ? <>{!NO_WAS_PRICE.has(i.id) && <s className="price-was">{fmt(i.price * i.qty)}</s>}{fmt(salePrice(i.price) * i.qty)}</> : fmt(i.price * i.qty)}
                        </span>
                      </div>
                      <div className="line-mode">{i.mode}{SALE.active && i.price != null ? ` · ${SALE.percent}% off` : ""}{i.id === PILLOW_ID && pillowSetSave(pillowCount(cart.items)) > 0 ? ` · ${SALE.active ? "plus " : ""}${pillowSetSave(pillowCount(cart.items))}% set saving` : ""}</div>
                      {i.options.filter(([k]) => !k.startsWith("_")).map(([k, v]) => (
                        <div className="line-opt" key={k}><span>{k}</span>{v}</div>
                      ))}
                      {d && !isFurnitureLine(i) && (
                        <div className="line-opt"><span>Delivery</span>{d.label} · {d.price === 0 ? "Complimentary" : fmt(d.price * i.qty)}</div>
                      )}
                      <LineActions line={i} />
                    </div>
                  </div>
                );
              })
            ),
          )}
          {cart.items.length > 0 && (
          // Scrolls with the items: only the subtotal and Check out stay pinned (a phone keeps room for the cart).
          <div className="drawer-more">
            <CartUpsell items={cart.items} onNavigate={close} />
            {giftEarned(cart.items) && <GiftPicker cover={giftCover} onPick={setGiftPick} />}
            <CartHoliday items={cart.items} gift={giftMsg} onGift={setGiftMsg} />
            <p className="fine">
              {cartNote(cart.items)}
            </p>
            <p className="fine" style={{ textAlign: "center" }}>
              Questions? Call or text <a href={`tel:${STUDIO_PHONE.replace(/\D/g, "")}`} style={{ textDecoration: "underline" }}>{STUDIO_PHONE}</a>
            </p>
            {saveState === "done" ? (
              <p className="fine">Saved. We&rsquo;ve emailed your cart.{!SALE.active && " Plus 15% off your first order from The Ashwick Letter."}</p>
            ) : (
              <form onSubmit={save} className="save-cart">
                <button type="button" className="save-cart-toggle" aria-expanded={offerOpen} aria-controls="save-cart-body" onClick={() => setOfferOpen((o) => !o)}>
                  <span>{SALE.active ? "Not ready? Email me this cart." : "Not ready? Email me this cart, plus 15% off."}</span>
                  <span aria-hidden="true">{offerOpen ? "−" : "+"}</span>
                </button>
                {offerOpen && (
                  <div id="save-cart-body" className="save-cart-body">
                    <div className="save-cart-row">
                      <input id="save-cart-email" type="email" required aria-label="Your email" placeholder="Your email" value={saveEmail} onChange={(e) => setSaveEmail(e.target.value)} />
                      <button type="submit" className="btn" disabled={saveState === "sending"}>{saveState === "sending" ? "Sending…" : "Send"}</button>
                    </div>
                    {saveState === "error" && <p className="fine" style={{ color: "var(--err, #b00)" }}>That didn&rsquo;t go through. Please try again.</p>}
                    <div className="save-cart-row">
                      <input id="save-cart-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="Phone (optional)" aria-label="Phone number, optional" value={savePhone} onChange={(e) => setSavePhone(e.target.value)} />
                    </div>
                    <p className="fine" style={{ fontSize: 11 }}>Prefer a text or a call? Add your number and we&rsquo;ll reach out about your cart. We&rsquo;ll only contact you about your order or cart. By sending, you join The Ashwick Letter. Unsubscribe any time.</p>
                    {saveState === "badphone" && <p className="fine" style={{ color: "var(--err, #b00)" }}>Please enter a 10-digit US phone number, or leave it blank.</p>}
                  </div>
                )}
              </form>
            )}
          </div>
        )}
        </div>
        {cart.items.length > 0 && (
          <div className="drawer-f">
            {orderDelivery(cart.items) > 0 && (
              <div className="sub" style={{ marginBottom: 4 }}>
                <span className="eyebrow">White glove delivery, furniture (one flat charge per order)</span>
                <span className="sub-v">{fmt(orderDelivery(cart.items))}</span>
              </div>
            )}
            <div className="sub">
              <span className="eyebrow">Subtotal</span>
              <span className="sub-v">{fmt(cart.subtotal)}</span>
            </div>
            {checkoutError && <p className="fine" style={{ color: "var(--err, #b00)" }}>{checkoutError}</p>}
            <button className="btn full" onClick={checkout} disabled={checking}>
              {checking ? "Redirecting…" : "Check out"}
            </button>
            {HOLD.active && (
              <p className="fine hold-line">
                Not ready to decide? <Link href={HOLD.path} onClick={close} className="inl">Hold your {SALE.percent}% for {HOLD.days} days</Link>
              </p>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
