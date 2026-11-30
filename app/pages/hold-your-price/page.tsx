import type { Metadata } from "next";
import { HoldPriceForm } from "@/components/hold-price";
import { HOLD } from "@/lib/hold";
import { SALE } from "@/lib/sale";

export const metadata: Metadata = {
  alternates: { canonical: HOLD.path },
  title: "Hold your price",
  description: "Not ready to decide? Leave your number and we'll hold your Black Friday price while we talk it through.",
  robots: { index: false },
};

export default function HoldYourPricePage() {
  return (
    <main>
      <div className="wrap page-head">
        <div className="eyebrow">{SALE.name} · Hold your price</div>
        <h1 className="h1">Not ready to decide? We&rsquo;ll hold your {SALE.percent}%.</h1>
        <p className="body">
          A mattress or a sofa is a big decision. Leave your number and one of our founders will text you to set up a
          15-minute call: ask anything about the materials, the feel or delivery. Your {SALE.percent}% off is held for{" "}
          {HOLD.days} days after the sale ends{HOLD.untilWords ? `, through ${HOLD.untilWords}` : ""}.
        </p>
      </div>
      <div className="wrap" style={{ maxWidth: 760, paddingBottom: 96 }}>
        <HoldPriceForm />
      </div>
    </main>
  );
}
