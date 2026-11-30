"use client";

import Link from "next/link";
import { useMemo } from "react";
import { FormError, Honeypot, ThankYou, useFormSend } from "@/components/forms";
import { useCart } from "@/components/cart";
import { HOLD } from "@/lib/hold";
import { SALE } from "@/lib/sale";
import { STUDIO_PHONE } from "@/lib/site";

const TIMES = ["Morning", "Afternoon", "Evening", "Any time"];

/** The "Hold my price" request: a phone number, emailed to the studio, which texts back to set up a call. */
export function HoldPriceForm() {
  const { sent, sending, error, onSubmit } = useFormSend("hold-price");
  const cart = useCart();
  // Start the "what are you considering" field from the cart, so the studio knows what to hold.
  const inCart = useMemo(() => [...new Set(cart.items.map((i) => i.name))].join(", "), [cart.items]);

  if (!HOLD.active) {
    return (
      <p className="body">
        The {SALE.name} hold has ended. Questions about a piece? Call or text us at{" "}
        <a href={`tel:${STUDIO_PHONE.replace(/\D/g, "")}`} className="inl">{STUDIO_PHONE}</a>.
      </p>
    );
  }
  if (sent) {
    return (
      <ThankYou>
        We&rsquo;ll text you soon to find a time for the call. Your {SALE.percent}% is held{HOLD.untilWords ? ` through ${HOLD.untilWords}` : ` for ${HOLD.days} days`}.{" "}
        <Link href="/" className="inl">Keep browsing</Link>
      </ThankYou>
    );
  }
  return (
    <form className="tform" onSubmit={onSubmit}>
      <Honeypot />
      <label><span className="eyebrow">Name *</span><input name="name" autoComplete="name" required /></label>
      <label>
        <span className="eyebrow">Mobile number *</span>
        <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required pattern="[\s\d()+.\-]{10,}" title="A 10-digit US phone number" />
      </label>
      <label><span className="eyebrow">Email</span><input name="email" type="email" autoComplete="email" /></label>
      <label>
        <span className="eyebrow">Best time to text</span>
        <select name="bestTime" defaultValue="Any time">
          {TIMES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label className="full">
        <span className="eyebrow">What are you considering?</span>
        <input name="considering" defaultValue={inCart} key={inCart} placeholder="e.g. the Ashbury in Queen" />
      </label>
      <label className="full"><span className="eyebrow">Anything you&rsquo;d like to ask</span><textarea name="question" rows={3} /></label>
      <FormError message={error} />
      <button className="btn full" type="submit" disabled={sending}>{sending ? "Sending…" : "Hold my price"}</button>
      <p className="fine full">We&rsquo;ll only use your number to set up the call. Requests close when the sale ends.</p>
    </form>
  );
}
