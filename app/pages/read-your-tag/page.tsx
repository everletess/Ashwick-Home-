import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/sections";
import { INSTAGRAM_URL, STUDIO_PHONE } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/pages/read-your-tag" },
  title: "How to Read a Furniture Tag",
  description: "Every sofa, chair and mattress carries a tag that lists what's inside. Here's where to find it, and what the words mean, in plain English.",
};

// The Instagram "Read your tag" DMs link here (Tessa, Dec 4). Wording rules: say what a material is, never "toxic";
// never name or criticise another brand. The glossary matches the reply library in the DM sequence doc.
const WHERE: [string, string][] = [
  ["Sofas and chairs", "Lift the seat cushions and check the deck underneath, or turn the piece over and look under the frame."],
  ["Cushions", "Removable cushions often have their own tag, sewn inside the zipper."],
  ["Mattresses", "Along the side seam, usually at the head or the foot."],
];

const PARTS: [string, string][] = [
  ["“All new material consisting of”", "The filling, listed by material, usually largest first."],
  ["The percentages", "By weight, not by volume. A light material can fill most of a cushion and still be a small number."],
  ["“Reg. No.” and license numbers", "The maker's registration with a state. They tell you who made the piece, not what's in it."],
  ["“Under penalty of law”", "Only the seller is barred from removing the tag. Once it's yours, you can."],
  ["The cover fabric", "Often listed on a separate tag, or not at all. The law tag is mostly about what's inside."],
  ["A flammability line", "Upholstered furniture sold in California, and much of what's sold elsewhere, carries a TB 117-2013 label. It has to say whether the piece contains added flame retardant chemicals."],
];

const WORDS: [string, string][] = [
  ["Polyurethane foam", "A foam made from petroleum. It's the most common cushion and mattress filling."],
  ["Memory foam, viscoelastic foam", "A denser polyurethane foam that softens with body heat."],
  ["Polyester fiber, fiberfill", "A plastic fiber made from petroleum, used for padding and cushion wraps."],
  ["Polypropylene, spunbond", "A plastic fabric, usually the dust cover under the seat or the backing."],
  ["Latex (without “natural”)", "Could be natural, synthetic or a blend. The tag doesn't say which."],
  ["Rayon, viscose, “fire barrier”", "A fiber made from processed wood pulp. As a fire barrier it's usually treated to resist flame; the tag doesn't say how."],
  ["Cotton, wool, linen", "Natural fibers. If it doesn't say organic, the farming isn't certified."],
  ["Feathers, down", "Bird feathers, usually from ducks or geese, often in back cushions."],
  ["“Contains NO added flame retardant chemicals”", "What it says: the maker didn't add flame retardants to the upholstery materials."],
  ["“16 CFR 1633” (mattresses)", "The federal open-flame standard every mattress has to meet. It's usually met with a fire barrier; the tag won't say which kind."],
];

const DM_URL = "https://ig.me/m/ashwickhome";

export default function ReadYourTagPage() {
  return (
    <main>
      <PageHero
        photo="materials-band-fabrics"
        alt="Folded oat linen, cream bouclé and terracotta fabrics stacked in soft light"
        eyebrow="A guide from Ashwick Home"
        title="How to read a furniture tag."
        body="Every sofa, chair and mattress sold in the US carries a tag that lists what's inside. Most of us have never read one. Here's where to find it, and what the words mean."
      />

      <section className="sec linen">
        <div className="wrap specs">
          <div>
            <div className="eyebrow">Step one</div>
            <h2 className="h2">Find the tag.</h2>
          </div>
          <div className="spec-grid">
            {WHERE.map(([h, t]) => (
              <div className="spec" key={h}>
                <div className="eyebrow">{h}</div>
                <p>{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap specs">
          <div>
            <div className="eyebrow">Step two</div>
            <h2 className="h2">Know what you&apos;re looking at.</h2>
          </div>
          <div className="spec-grid">
            {PARTS.map(([h, t]) => (
              <div className="spec" key={h}>
                <div className="eyebrow">{h}</div>
                <p>{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec linen">
        <div className="wrap specs">
          <div>
            <div className="eyebrow">Step three</div>
            <h2 className="h2">The words, in plain English.</h2>
          </div>
          <table className="terms-table">
            <thead>
              <tr><th scope="col">On the tag</th><th scope="col">What it means</th></tr>
            </thead>
            <tbody>
              {WORDS.map(([w, m]) => (
                <tr key={w}>
                  <th scope="row">{w}</th>
                  <td>{m}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="statement mat-leave statement-sm">
        <p>What&apos;s in ours.</p>
        <ul className="leave-list">
          {["Solid hardwood.", "Organic cotton, wool and linen.", "No polyurethane foam.", "No chemical flame retardants."].map((x) => <li key={x}>{x}</li>)}
        </ul>
      </section>

      <section className="sec">
        <div className="wrap center-head">
          <h2 className="h2">Want us to read yours?</h2>
          <p className="body" style={{ marginTop: 24 }}>
            Send a photo of your tag to us on Instagram, or text it to <span style={{ whiteSpace: "nowrap" }}>{STUDIO_PHONE}</span>. A real person on our team will tell you what&apos;s inside, usually within a few hours.
          </p>
          <div className="btns" style={{ justifyContent: "center" }}>
            <a href={DM_URL} className="btn" target="_blank" rel="noopener noreferrer">Message us on Instagram</a>
            <Link href="/pages/fabric-swatches" className="btn btn-ghost">Order free swatches</Link>
          </div>
          <p className="body small" style={{ marginTop: 28 }}>
            <Link href="/pages/furniture-materials" className="inl">Our furniture materials</Link>
            {" · "}
            <Link href="/pages/inside-the-ashbury" className="inl">Inside the Ashbury</Link>
            {" · "}
            <a href={INSTAGRAM_URL} className="inl" target="_blank" rel="noopener noreferrer">@ashwickhome</a>
          </p>
        </div>
      </section>
    </main>
  );
}
