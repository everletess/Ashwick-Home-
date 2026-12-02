"use client";

import { useState } from "react";
import { OptGroup } from "@/components/product-view";
import { attributionAttributes } from "@/lib/attribution";
import { GIFT_CARD, localToday } from "@/lib/gift-card";

const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86400000).toISOString().slice(0, 10);

/** Pick an amount, for yourself or sent as a gift, then straight to Shopify's checkout (a gift card never goes in the cart). */
export function GiftCardBuy({ variants }: { variants: { id: string; price: number }[] }) {
  const [id, setId] = useState(variants[Math.min(1, variants.length - 1)].id);
  const [asGift, setAsGift] = useState(false);
  const [to, setTo] = useState({ name: "", email: "", message: "", sendOn: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sel = variants.find((v) => v.id === id) ?? variants[0];
  const today = localToday();

  const buy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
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
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  const set = (k: keyof typeof to) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setTo({ ...to, [k]: e.target.value });

  return (
    <form className="choices" onSubmit={buy}>
      <OptGroup label="Amount" value={fmt(sel.price)}>
        {variants.map((v) => (
          <button key={v.id} type="button" className={"pill" + (v.id === sel.id ? " on" : "")} aria-pressed={v.id === sel.id} onClick={() => setId(v.id)}>
            {fmt(v.price)}
          </button>
        ))}
      </OptGroup>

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

      <button className="btn full" type="submit" disabled={busy}>{busy ? "Taking you to checkout…" : `${asGift ? "Send" : "Buy"} gift card · ${fmt(sel.price)}`}</button>
      {error && <p className="fine" role="alert" style={{ color: "var(--err, #b00)", textAlign: "center" }}>{error}</p>}
    </form>
  );
}
