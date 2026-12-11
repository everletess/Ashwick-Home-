// Newsletter sign-up, shared by the pop-up, the homepage form and the footer form.
// Adds the email to the Klaviyo list (which starts the welcome flow with ASHWICK15) using Klaviyo's public
// client API, so only the public company ID is used, never a secret key. Also notifies the studio (best effort).

import { PHOTOS, type PhotoKey } from "@/lib/photos";
import { klaviyoKnowsVisitor, klaviyoTrack } from "@/lib/klaviyo";
import { track } from "@/lib/pixel";
import { attributionAttributes } from "@/lib/attribution";
import { bundleColorOf, bundlePhotoFor } from "@/lib/sale";

const KLAVIYO_COMPANY_ID = process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID ?? "";
const KLAVIYO_LIST_ID = process.env.NEXT_PUBLIC_KLAVIYO_LIST_ID ?? "";
export const SUBSCRIBED_KEY = "aw-popup-dismissed";
/** The subscriber's email, kept on this device so add-to-cart can be matched to them in Klaviyo. */
export const SUBSCRIBER_EMAIL_KEY = "aw-subscriber-email";
/** Fired on window after any successful sign-up, so the pop-up and the 15% tab hide everywhere. */
export const SUBSCRIBED_EVENT = "ashwick:subscribed";

const ATTRIBUTION_KEY = "aw-attribution";
const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/** Stores the UTM tags from the landing URL (first touch wins; only overwritten by a newer tagged visit). */
export function captureAttribution(): void {
  try {
    const q = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const k of UTM_FIELDS) {
      const v = q.get(k);
      if (v) found[k] = v.slice(0, 120);
    }
    if (Object.keys(found).length === 0) return;
    found.landing_path = window.location.pathname;
    localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(found));
  } catch {}
}

/** Klaviyo profile properties describing the ad/link that brought this visitor ("Signup ..." fields). */
function attributionProps(): Record<string, string> {
  try {
    const raw = localStorage.getItem(ATTRIBUTION_KEY);
    const a: Record<string, string> = raw ? JSON.parse(raw) : {};
    const out: Record<string, string> = {};
    if (a.utm_source) out["Signup UTM Source"] = a.utm_source;
    if (a.utm_medium) out["Signup UTM Medium"] = a.utm_medium;
    if (a.utm_campaign) out["Signup UTM Campaign"] = a.utm_campaign;
    if (a.utm_content) out["Signup UTM Content"] = a.utm_content;
    if (a.utm_term) out["Signup UTM Term"] = a.utm_term;
    if (a.landing_path) out["Signup Landing Page"] = a.landing_path;
    out["Signup Page"] = window.location.pathname;
    return out;
  } catch {
    return {};
  }
}

export type SubscribeResult = { klaviyo: boolean };

export async function subscribeEmail(email: string, source: string): Promise<SubscribeResult> {
  const value = email.trim();
  const klaviyo = (async () => {
    if (!KLAVIYO_COMPANY_ID || !KLAVIYO_LIST_ID) return false;
    const r = await fetch(`https://a.klaviyo.com/client/subscriptions/?company_id=${KLAVIYO_COMPANY_ID}`, {
      method: "POST",
      headers: { "Content-Type": "application/vnd.api+json", revision: "2024-10-15" },
      body: JSON.stringify({
        data: {
          type: "subscription",
          attributes: {
            custom_source: source,
            profile: { data: { type: "profile", attributes: { email: value, properties: attributionProps() } } },
          },
          relationships: { list: { data: { type: "list", id: KLAVIYO_LIST_ID } } },
        },
      }),
    });
    return r.ok; // 202 Accepted
  })().catch(() => false);
  const studio = (async () => {
    const fd = new FormData();
    fd.append("form", "newsletter");
    fd.append("email", value);
    const r = await fetch("/api/forms", { method: "POST", body: fd });
    return r.ok;
  })().catch(() => false);
  const [k, s] = await Promise.all([klaviyo, studio]);
  if (!k && !s) throw new Error("We couldn't sign you up just now. Please try again.");
  // Pixel + server (Conversions API) Lead, with the email hashed in the browser for matching.
  track("Lead", { content_name: source }, value);
  try {
    localStorage.setItem(SUBSCRIBED_KEY, "subscribed"); // subscribers never see the pop-up or tab again
    localStorage.setItem(SUBSCRIBER_EMAIL_KEY, value);
  } catch {}
  if (source !== "Ashwick saved cart") void trackExistingCart(value);
  window.dispatchEvent(new Event(SUBSCRIBED_EVENT));
  return { klaviyo: k };
}

export type SavedCartLine = { productId: string; name: string; qty: number; price: number | null; options: [string, string][]; photo?: PhotoKey };

/**
 * One cart line as the saved-cart and abandoned-cart emails read it: the shopper's own photo (absolute URL, resized),
 * and only the options a shopper chose. Internal tags such as _Bundle and _Bundle ID start with an underscore and stay out.
 */
const emailImage = (key?: PhotoKey) => {
  const src = key ? PHOTOS[key]?.src : undefined;
  return src ? `https://ashwickhome.com/_next/image?url=${encodeURIComponent(src)}&w=640&q=75` : "";
};

/** The email's hero: a bundle's own picture if the cart holds a bundle, else the first item's photo. */
function heroImage(lines: SavedCartLine[]) {
  const b = lines.map((l) => l.options.find(([k]) => k === "_Bundle")?.[1]).find(Boolean);
  return b ? emailImage(bundlePhotoFor(b, bundleColorOf(lines))) : emailImage(lines[0]?.photo);
}

function emailItem(l: SavedCartLine) {
  const src = l.photo ? PHOTOS[l.photo]?.src : undefined;
  return {
    name: l.name,
    qty: l.qty,
    price: l.price,
    image: src ? `https://ashwickhome.com/_next/image?url=${encodeURIComponent(src)}&w=640&q=75` : "",
    options: l.options.filter(([k]) => !k.startsWith("_")).map(([k, v]) => `${k}: ${v}`).join(" · "),
  };
}

/**
 * "Email me my cart": subscribes the address (so the welcome series and ASHWICK15 follow), then records a
 * "Saved Cart" event in Klaviyo carrying the items, a one-click checkout link and the total, which triggers
 * the saved-cart email. Uses only Klaviyo's public client API, like subscribeEmail above.
 */
/** US numbers only: returns +1XXXXXXXXXX, or null if it doesn't look like a valid number. */
export function normalizePhone(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  if (d.length === 10) return `+1${d}`;
  if (d.length === 11 && d.startsWith("1")) return `+${d}`;
  return null;
}

/**
 * Stores an optional phone number on the Klaviyo profile. This is a profile attribute only: it does not opt the
 * number in to SMS marketing. Used for a personal call or text about the customer's cart.
 */
async function saveProfilePhone(email: string, phone: string): Promise<void> {
  if (!KLAVIYO_COMPANY_ID) return;
  await fetch(`https://a.klaviyo.com/client/profiles/?company_id=${KLAVIYO_COMPANY_ID}`, {
    method: "POST",
    headers: { "Content-Type": "application/vnd.api+json", revision: "2024-10-15" },
    body: JSON.stringify({ data: { type: "profile", attributes: { email, phone_number: phone } } }),
  }).catch(() => {});
}

export async function saveCart(email: string, lines: SavedCartLine[], total: number | null, phone?: string | null): Promise<void> {
  const value = email.trim();
  await subscribeEmail(value, "Ashwick saved cart");
  if (phone) await saveProfilePhone(value, phone);
  let checkoutUrl = "https://ashwickhome.com/products/luxury-organic-mattress";
  try {
    const r = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: lines.map((l) => ({ productId: l.productId, qty: l.qty, options: l.options })), attribution: attributionAttributes() }),
    });
    const d = await r.json();
    if (r.ok && d.checkoutUrl) checkoutUrl = d.checkoutUrl;
  } catch {}
  if (!KLAVIYO_COMPANY_ID) return;
  await fetch(`https://a.klaviyo.com/client/events/?company_id=${KLAVIYO_COMPANY_ID}`, {
    method: "POST",
    headers: { "Content-Type": "application/vnd.api+json", revision: "2024-10-15" },
    body: JSON.stringify({
      data: {
        type: "event",
        attributes: {
          metric: { data: { type: "metric", attributes: { name: "Saved Cart" } } },
          profile: { data: { type: "profile", attributes: { email: value } } },
          value: total ?? 0,
          properties: {
            CheckoutURL: checkoutUrl,
            ItemNames: lines.map((l) => l.name),
            Items: lines.map(emailItem),
            HeroImage: heroImage(lines),
            Total: total,
          },
        },
      },
    }),
  }).catch(() => {});
}

/**
 * "Added to Cart": when a known subscriber (signed up via the pop-up, footer, homepage form or cart box) adds
 * something to their cart, record an "Added to Cart" event in Klaviyo with the items and a one-click checkout
 * link, so the abandoned-cart flow can follow up. Anonymous visitors are skipped (no email, nothing to match).
 * Public client API only; never blocks or breaks the add-to-cart.
 */
async function cartEventProps(lines: SavedCartLine[], total: number | null) {
  let checkoutUrl = "https://ashwickhome.com/products/luxury-organic-mattress";
  try {
    const r = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: lines.map((l) => ({ productId: l.productId, qty: l.qty, options: l.options })), attribution: attributionAttributes() }),
    });
    const d = await r.json();
    if (r.ok && d.checkoutUrl) checkoutUrl = d.checkoutUrl;
  } catch {}
  return {
    CheckoutURL: checkoutUrl,
    ItemNames: lines.map((l) => l.name),
    Items: lines.map(emailItem),
    HeroImage: heroImage(lines),
    Total: total,
  };
}

/** Tells the studio when a known shopper adds to their cart: one email per distinct cart, with their contact and items. */
async function notifyStudioOfCart(email: string, properties: Awaited<ReturnType<typeof cartEventProps>>): Promise<void> {
  try {
    const signature = `${email}|${properties.Items.map((i) => `${i.name}:${i.options}:${i.qty}`).join("|")}`;
    if (sessionStorage.getItem("aw-cart-notified") === signature) return;
    sessionStorage.setItem("aw-cart-notified", signature);
    const fd = new FormData();
    fd.append("form", "cart");
    fd.append("email", email);
    fd.append("items", properties.Items.map((i) => `${i.qty} × ${i.name}${i.options ? ` (${i.options})` : ""}${i.price != null ? ` · $${i.price.toLocaleString("en-US")}` : ""}`).join("\n"));
    if (properties.Total != null) fd.append("cartTotal", `$${properties.Total.toLocaleString("en-US")}`);
    fd.append("checkoutLink", properties.CheckoutURL);
    fd.append("page", location.pathname);
    await fetch("/api/forms", { method: "POST", body: fd });
  } catch {}
}

async function sendAddedToCart(email: string, lines: SavedCartLine[], total: number | null): Promise<void> {
  const properties = await cartEventProps(lines, total);
  void notifyStudioOfCart(email, properties);
  await fetch(`https://a.klaviyo.com/client/events/?company_id=${KLAVIYO_COMPANY_ID}`, {
    method: "POST",
    headers: { "Content-Type": "application/vnd.api+json", revision: "2024-10-15" },
    body: JSON.stringify({
      data: {
        type: "event",
        attributes: {
          metric: { data: { type: "metric", attributes: { name: "Added to Cart" } } },
          profile: { data: { type: "profile", attributes: { email } } },
          value: total ?? 0,
          properties,
        },
      },
    }),
  });
}

export async function trackAddedToCart(lines: SavedCartLine[], total: number | null): Promise<void> {
  try {
    if (!KLAVIYO_COMPANY_ID || lines.length === 0) return;
    const email = localStorage.getItem(SUBSCRIBER_EMAIL_KEY);
    if (email) {
      await sendAddedToCart(email, lines, total);
      return;
    }
    // No email saved on this device, but klaviyo.js may still recognise them (e.g. they came from an Ashwick email).
    if (!(await klaviyoKnowsVisitor())) return;
    klaviyoTrack("Added to Cart", { ...(await cartEventProps(lines, total)), $value: total ?? 0 });
  } catch {
    // Never let tracking break the site.
  }
}

/**
 * Shoppers from ads often add to cart first and sign up second, so their add-to-cart was never recorded.
 * At sign-up, if the cart already holds items, record them as an "Added to Cart" event on the new profile.
 */
async function trackExistingCart(email: string): Promise<void> {
  try {
    if (!KLAVIYO_COMPANY_ID) return;
    const raw = localStorage.getItem("ashwick-cart");
    if (!raw) return;
    const items = JSON.parse(raw) as { id: string; name: string; qty: number; price: number | null; options: [string, string][]; photo?: PhotoKey; delivery?: { price: number } }[];
    if (!Array.isArray(items) || items.length === 0) return;
    const lines = items.map((i) => ({ productId: i.id, name: i.name, qty: i.qty, price: i.price, options: i.options ?? [], photo: i.photo }));
    const unpriced = items.some((i) => i.price == null);
    const total = unpriced ? null : items.reduce((t, i) => t + ((i.price ?? 0) + (i.id === "natural-mattress" ? (i.delivery?.price ?? 0) : 0)) * i.qty, 0) + (items.some((i) => i.delivery && i.id !== "natural-mattress") ? 450 : 0);
    await sendAddedToCart(email, lines, total);
  } catch {
    // Never let tracking break sign-up.
  }
}

/**
 * A "Request pricing" enquiry (Price upon request pieces): creates or updates the Klaviyo profile with the piece asked
 * about (properties `price_request` and `price_request_tag`; Klaviyo profiles have no tags of their own, so segment on
 * these). It does not subscribe the email to marketing. SMS marketing only when the shopper ticked the box.
 */
export async function recordPriceRequest(email: string, product: string, phone: string | null, sms: boolean): Promise<void> {
  if (!KLAVIYO_COMPANY_ID) return;
  const headers = { "Content-Type": "application/vnd.api+json", revision: "2024-10-15" };
  await fetch(`https://a.klaviyo.com/client/profiles/?company_id=${KLAVIYO_COMPANY_ID}`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      data: {
        type: "profile",
        attributes: { email, ...(phone ? { phone_number: phone } : {}), properties: { price_request: product, price_request_tag: "price-request", ...attributionProps() } },
      },
    }),
  }).catch(() => {});
  if (sms && phone && KLAVIYO_LIST_ID) {
    await fetch(`https://a.klaviyo.com/client/subscriptions/?company_id=${KLAVIYO_COMPANY_ID}`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        data: {
          type: "subscription",
          attributes: {
            custom_source: "Price request",
            profile: { data: { type: "profile", attributes: { email, phone_number: phone, subscriptions: { sms: { marketing: { consent: "SUBSCRIBED" } } } } } },
          },
          relationships: { list: { data: { type: "list", id: KLAVIYO_LIST_ID } } },
        },
      }),
    }).catch(() => {});
  }
}
