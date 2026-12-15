/**
 * The Ashbury (Organic Luxury Collection): every price, size, name and policy value used on the mattress page, Inside
 * the Ashbury and the Guarantee & warranty page. Change values here, not in the page markup.
 *
 * Anything in [square brackets] is pending confirmation and is shown on the pages as written so it gets caught in
 * review.
 */
import type { PhotoKey } from "@/lib/photos";

export const MATTRESS_PATH = "/products/luxury-organic-mattress";
export const GUARANTEE_PATH = "/pages/guarantee-warranty";

export type MattressSize = { id: string; label: string; dims: string; price: number };
/** photos: this color's own shots, first one leading the gallery (and shown on the home page feature); then its cutaway. */
export type MattressColor = { id: string; label: string; swatch: PhotoKey; photos: PhotoKey[]; cutaway: PhotoKey; /** The cutaway with numbered layers and a legend, shown in the gallery. */ layers?: PhotoKey; alt: string };

export const MATTRESS = {
  id: "natural-mattress",
  /** Shopify product handle. */
  handle: "natural-mattress",
  title: "The Ashbury",
  /** Shown beneath the title. */
  collection: "Organic Luxury Collection",
  /** Name in running copy and buttons ("the Ashbury", "Shop the Ashbury"). */
  shortName: "Ashbury",
  type: "Mattress",
  vendor: "Ashwick Home",

  /** Prices include the sewn-on 3" pillow top and shipping. */
  sizes: [
    { id: "twin-xl", label: "Twin XL", dims: '38" × 80"', price: 3800 },
    { id: "full", label: "Full", dims: '54" × 75"', price: 4200 },
    { id: "queen", label: "Queen", dims: '60" × 80"', price: 4800 },
    { id: "eastern-king", label: "King", dims: '76" × 80"', price: 5800 },
    { id: "cal-king", label: "Cal King", dims: '72" × 84"', price: 5800 },
  ] satisfies MattressSize[],
  /** Size selected when the page opens. */
  defaultSize: "queen",

  /** Same price for both feels. */
  feels: [
    { id: "soft", label: "Soft" },
    { id: "firm", label: "Firm" },
  ],

  /**
   * Same price for every color, in this order on the page. Ids are the original color ids (kept so variants don't
   * change); labels are the current names. File names still use the old names (mocha, safari, dove, khaki, natural).
   */
  colors: [
    { id: "natural", label: "Fleece", swatch: "mattress-swatch-natural", photos: ["mattress-room-fleece", "mattress-studio-natural"], cutaway: "mattress-cutaway-fleece", layers: "mattress-layers-fleece", alt: "The Ashbury in Fleece" },
    { id: "dove", label: "Flint", swatch: "mattress-swatch-dove", photos: ["mattress-room-flint", "mattress-studio-dove"], cutaway: "mattress-cutaway-flint", layers: "mattress-layers-flint", alt: "The Ashbury in Flint" },
    // Moss (khaki) was retired in Oct 2026; its photos are kept, unused.
    // Was "Hazel" (and before that "Safari"); the brown Hazel photos are kept, unused.
    { id: "safari", label: "Flax", swatch: "mattress-swatch-safari", photos: ["mattress-room-flax", "mattress-studio-safari"], cutaway: "mattress-cutaway-flax", layers: "mattress-layers-flax", alt: "The Ashbury in Flax" },
    { id: "mocha", label: "Sorrel", swatch: "mattress-swatch-mocha", photos: ["mattress-room-sorrel", "mattress-studio-mocha"], cutaway: "mattress-cutaway", layers: "mattress-layers-sorrel", alt: "The Ashbury in Sorrel" },
  ] satisfies MattressColor[],
  /** Color selected when the page opens (its first photo leads the gallery and the social preview). */
  defaultColor: "mocha",

  /** false shows "Coming soon" in place of Add to cart. */
  available: true,
  leadTime: "Made to order. Ships within 3–4 days.",
  /** Added per mattress in the cart; Shopify charges it at checkout as the mattress's shipping rate. */
  delivery: { label: "White glove delivery", price: 200 },
  shipping: "White glove delivery, $200. Our delivery team will contact you to schedule it once your mattress is made.",
  guarantee: "100-night money-back guarantee",
  guaranteeNights: 100,
  /** One free exchange for the other feel during the trial (Tessa, Nov 16). */
  exchangeLine: "Prefer a different feel? Exchange it once for free.",
  exchangeQ: "Can I switch from Soft to Firm (or Firm to Soft)?",
  exchangeA: "Yes. After 30 nights, you can exchange once for the other feel, free, with pickup and delivery included.",
  /** Nights a mattress must be slept on before a return can be requested. */
  guaranteeMinNights: 30,
  warranty: "Lifetime limited warranty",
  /** The pillow top is sewn to the base: one 13" mattress, not a separate topper (Tessa, Dec 14 2026). */
  baseHeight: '10"',
  pillowTopHeight: '3"',
  combinedHeight: '13"',
  customSize: "Custom sizes available. A surcharge applies; we'll quote it on request.",
  gotsManufacturer: "IDFL No. 32860",
};

export const sizeById = (id: string) => MATTRESS.sizes.find((s) => s.id === id) ?? MATTRESS.sizes[0];
export const colorById = (id: string) => MATTRESS.colors.find((c) => c.id === id) ?? MATTRESS.colors[0];

/** Link to the mattress page with a color selected, by its current name (?color=sorrel). */
export const mattressColorHref = (id: string) => `${MATTRESS_PATH}?color=${colorById(id).label.toLowerCase()}`;
/** Earlier names of a color, so older links still find it. */
const FORMER_NAMES: Record<string, string[]> = { safari: ["hazel"] };
/** The color id for a ?color= value: its current name, a former name, or the original id that older links and the feed used. */
export const colorFromParam = (v: string | null) => {
  const q = v?.toLowerCase();
  return q ? MATTRESS.colors.find((c) => c.label.toLowerCase() === q || c.id === q || FORMER_NAMES[c.id]?.includes(q))?.id : undefined;
};
