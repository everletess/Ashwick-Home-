import type { Metadata } from "next";
import { Suspense } from "react";
import { Photo } from "@/components/photo";
import { RoomPreviewForm } from "@/components/room-preview-form";
import { MATTRESS } from "@/lib/mattress";
import { PRODUCTS } from "@/lib/products";
import { ROOM_PREVIEW } from "@/lib/room-preview";

const R = ROOM_PREVIEW;

export const metadata: Metadata = {
  alternates: { canonical: R.path },
  title: R.name,
  description: "Send us a photo of your room and we'll show you an Ashwick piece in it, in the fabric you choose. Free, with no obligation.",
};

// Furniture first, then the Ashbury: what a customer might want to see in their room.
const PIECES = [
  ...PRODUCTS.filter((p) => !p.hidden && (p.category === "sofas" || p.category === "chairs")).map((p) => ({ id: p.id, name: p.name })),
  { id: "ashbury", name: MATTRESS.title },
];

const STEPS: [string, string][] = [
  ["Send us your room.", "A photo or two of the space, and the piece you're considering. Tell us the fabric and color, or ask us to suggest one."],
  ["We place it.", `We send you a picture of your piece in your room, to scale, in the fabric you chose, ${R.reply}.`],
  ["Feel it, then decide.", "Add free swatches and we'll mail them too, so you can hold the fabric against your walls. Questions? Reply and we'll talk it through."],
];

/** /pages/see-it-in-your-space (Tessa, Dec 9): phase 1 of the design experience. */
export default function SeeItInYourSpacePage() {
  return (
    <main className="hx gx">
      <section className="hx-deal hx-oat" aria-labelledby="room-h">
        <div className="hx-deal-img">
          <Photo src="marlowe-room-linen" label="The Marlowe Sofa in a sunlit living room" fill preload sizes="(max-width: 860px) 100vw, 55vw" />
        </div>
        <div className="hx-deal-t">
          <p className="hx-no"><em>Free</em> · No obligation</p>
          <h1 className="hx-h2" id="room-h">See it in your space.</h1>
          <p className="hx-line">
            A sofa is a big decision to make from a photo of someone else&apos;s room. Send us yours, and we&apos;ll show you how
            the piece looks in it, in the fabric you love, before you buy.
          </p>
          <div className="hx-cta"><a href="#room-form" className="btn">Send us your room</a></div>
        </div>
      </section>

      <section className="hx-sec hx-alabaster" aria-labelledby="room-how">
        <div className="wrap room-wrap">
          <p className="hx-no"><em>How it works</em></p>
          <h2 className="hx-h2" id="room-how">Your room, your piece.</h2>
          <ol className="steps">
            {STEPS.map(([t, d], i) => (
              <li className="step" key={t}>
                <span className="step-n">{String(i + 1).padStart(2, "0")}</span>
                <div><div className="step-t">{t}</div><p className="step-d">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="hx-sec hx-oat" id="room-form" aria-labelledby="room-form-h">
        <div className="wrap room-wrap">
          <h2 className="hx-h2" id="room-form-h">Send us your room.</h2>
          <div className="room-form">
            <Suspense fallback={null}><RoomPreviewForm pieces={PIECES} /></Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
