"use client";

import { useState } from "react";
import { OptGroup } from "@/components/product-view";
import { attributionAttributes } from "@/lib/attribution";

const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

/** Pick an amount, then straight to Shopify's checkout (a gift card never goes in the cart). */
export function GiftCardBuy({ variants }: { variants: { id: string; price: number }[] }) {
  const [id, setId] = useState(variants[Math.min(1, variants.length - 1)].id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sel = variants.find((v) => v.id === id) ?? variants[0];

  const buy = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/gift-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: sel.id, attribution: attributionAttributes() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.checkoutUrl) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="choices">
      <OptGroup label="Amount" value={fmt(sel.price)}>
        {variants.map((v) => (
          <button key={v.id} type="button" className={"pill" + (v.id === sel.id ? " on" : "")} aria-pressed={v.id === sel.id} onClick={() => setId(v.id)}>
            {fmt(v.price)}
          </button>
        ))}
      </OptGroup>
      <button className="btn full" onClick={buy} disabled={busy}>{busy ? "Taking you to checkout…" : `Buy gift card · ${fmt(sel.price)}`}</button>
      {error && <p className="fine" role="alert" style={{ color: "var(--err, #b00)", textAlign: "center" }}>{error}</p>}
    </div>
  );
}
