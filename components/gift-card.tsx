"use client";

import { useState } from "react";
import { OptGroup } from "@/components/product-view";
import { attributionAttributes } from "@/lib/attribution";
import { GIFT_CARD, localToday } from "@/lib/gift-card";
import { STUDIO_EMAIL, STUDIO_PHONE, STUDIO_PHONE_HREF } from "@/lib/site";

const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86400000).toISOString().slice(0, 10);

/** Pick an amount, for yourself or sent as a gift, then straight to Shopify's checkout (a gift card never goes in the cart). */
export function GiftCardBuy({ variants }: { variants: { id: string; price: number }[] }) {
  const picks = GIFT_CARD.quickPicks.filter((a) => variants.some((v) => v.price === a));
  const [pick, setPick] = useState<number | "custom">(picks[1] ?? picks[0] ?? "custom");
  const [custom, setCustom] = useState("");
  const [asGift, setAsGift] = useState(false);
  const [to, setTo] = useState({ name: "", email: "", message: "", sendOn: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const today = localToday();

  // The amount: a quick pick, or a typed amount that must match one of the card's amounts (every $50 step), and stays
  // under the point where we ask people to get in touch.
  const typed = custom.replace(/[$,\s]/g, "");
  const amount = pick === "custom" ? (/^\d+(\.\d{1,2})?$/.test(typed) ? Number(typed) : NaN) : pick;
  const overCap = Number.isFinite(amount) && amount >= GIFT_CARD.contactFrom;
  const sel = Number.isFinite(amount) && !overCap ? variants.find((v) => v.price === amount) : undefined;
  let hint = "";
  if (pick === "custom" && typed && !overCap && !sel) {
    if (!Number.isFinite(amount) || amount < GIFT_CARD.min) hint = `Enter an amount from ${fmt(GIFT_CARD.min)}.`;
    else {
      const lo = Math.max(GIFT_CARD.min, Math.floor(amount / GIFT_CARD.step) * GIFT_CARD.step);
      const hi = Math.min(GIFT_CARD.contactFrom - GIFT_CARD.step, lo + GIFT_CARD.step);
      hint = `Gift cards come in ${fmt(GIFT_CARD.step)} steps: try ${fmt(lo)}${hi !== lo ? ` or ${fmt(hi)}` : ""}.`;
    }
  }

  const buy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !sel) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/gift-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: sel.id,
          // A date of today means "now": Shopify sends it right after checkout either way.
          recipient: asGift ? { ...to, sendOn: to.sendOn && to.sendOn > today ? to.sendOn : undefined, offset: new Date().getTimezoneOffset() } : undefined,
          attribution: attributionAttributes(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.checkoutUrl) throw new Error(data.error ?? "Checkout failed");
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  const set = (k: keyof typeof to) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setTo({ ...to, [k]: e.target.value });

  return (
    <form className="choices" onSubmit={buy}>
      <OptGroup label="Amount" value={sel ? fmt(sel.price) : ""}>
        {picks.map((a) => (
          <button key={a} type="button" className={"pill" + (pick === a ? " on" : "")} aria-pressed={pick === a} onClick={() => setPick(a)}>
            {fmt(a)}
          </button>
        ))}
        <button type="button" className={"pill" + (pick === "custom" ? " on" : "")} aria-pressed={pick === "custom"} onClick={() => setPick("custom")}>
          Other amount
        </button>
      </OptGroup>
      {pick === "custom" && (
        <div className="gc-amount">
          <label>
            <span>Amount</span>
            <span className="gc-dollar">
              <span aria-hidden="true">$</span>
              <input inputMode="numeric" autoFocus value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="1,200" aria-describedby="gc-amount-hint" />
            </span>
          </label>
          <p className="fine" id="gc-amount-hint" role={hint || overCap ? "alert" : undefined}>
            {overCap ? (
              <>For gift cards of {fmt(GIFT_CARD.contactFrom)} or more, we&rsquo;ll set it up with you: write to{" "}
                <a href={`mailto:${STUDIO_EMAIL}`} className="inl">{STUDIO_EMAIL}</a> or call{" "}
                <a href={STUDIO_PHONE_HREF} className="inl">{STUDIO_PHONE}</a>.</>
            ) : hint || `Any amount from ${fmt(GIFT_CARD.min)} to ${fmt(GIFT_CARD.contactFrom - GIFT_CARD.step)}, in ${fmt(GIFT_CARD.step)} steps.`}
          </p>
        </div>
      )}

      <label className="cart-gift-toggle">
        <input type="checkbox" checked={asGift} onChange={(e) => setAsGift(e.target.checked)} />
        <span>Send it as a gift</span>
      </label>
      {asGift && (
        <div className="gc-to">
          <label><span>Their name</span><input value={to.name} onChange={set("name")} maxLength={GIFT_CARD.nameMax} autoComplete="off" /></label>
          <label><span>Their email *</span><input type="email" required value={to.email} onChange={set("email")} autoComplete="off" /></label>
          <label className="full">
            <span>Message (optional)</span>
            <textarea rows={3} maxLength={GIFT_CARD.messageMax} value={to.message} onChange={set("message")} placeholder="Merry Christmas! Something real, for your home." />
          </label>
          <label>
            <span>Send on</span>
            <input type="date" min={today} max={addDays(today, GIFT_CARD.sendOnMaxDays)} value={to.sendOn || today} onChange={set("sendOn")} />
          </label>
          <p className="fine full">We&rsquo;ll email the gift card to them on that day, with your message. Your receipt comes to you.</p>
        </div>
      )}

      <button className="btn full" type="submit" disabled={busy || !sel}>{busy ? "Taking you to checkout…" : `${asGift ? "Send" : "Buy"} gift card${sel ? ` · ${fmt(sel.price)}` : ""}`}</button>
      {error && <p className="fine" role="alert" style={{ color: "var(--err, #b00)", textAlign: "center" }}>{error}</p>}
    </form>
  );
}
