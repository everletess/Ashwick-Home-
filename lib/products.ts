// Catalogue data. Shaped so it can later be swapped for the Shopify Storefront
// API (handles = product ids, collections = categories).
import { TINTABLE, type PhotoKey } from "@/lib/photos";

export type FabricId = "linen" | "boucle" | "wool" | "leather" | "belgian" | "cotton" | "irish";
export type Category = "sofas" | "chairs";
/** "mattress" lists the Ashbury, which lives in lib/mattress.ts rather than PRODUCTS. */
export type CollectionHandle = "all" | Category | "mattress";

export type FabricColor = { id: string; label: string; code?: string; swatch: string; /** A photo of the real swatch, shown on the swatch page. */ photo?: PhotoKey };
export type Fabric = {
  id: FabricId;
  label: string;
  swatch: string;
  tex: string;
  /** Composition / mill line shown under the fabric picker. */
  detail?: string;
  /** Colorways; the first is the default. */
  colors?: FabricColor[];
};
export type Option = { id: string; label: string };

export const FABRICS: Record<FabricId, Fabric> = {
  linen: { id: "linen", label: "Organic linen", swatch: "#DDD3BE", tex: "linen" },
  boucle: { id: "boucle", label: "Organic wool bouclé", swatch: "#ECE5D8", tex: "boucle" },
  wool: { id: "wool", label: "Brushed organic wool", swatch: "#B8AB96", tex: "wool" },
  leather: { id: "leather", label: "Vegetable-tanned leather", swatch: "#A36A40", tex: "leather" },
  belgian: {
    // Linden (named Dec 4, Tessa): the 51/49 Belgian linen and wool cloth, FAQ559.
    id: "belgian", label: "Linden", swatch: "#B9AD94", tex: "linen",
    detail: "51% Belgian linen, 49% wool. OEKO-TEX certified.",
    colors: [
      { id: "coco", label: "Coco", code: "FAQ559 0007", swatch: "#A48C71" },
      { id: "moss", label: "Moss", code: "FAQ559 0001", swatch: "#756855" },
      { id: "ivory", label: "Ivory", code: "FAQ559 0005", swatch: "#9B9782" },
    ],
  },
  cotton: {
    id: "cotton", label: "Organic Cotton", swatch: "#D6D2C4", tex: "linen",
    detail: "100% certified organic cotton.",
    colors: [
      { id: "cream", label: "Cream", code: "FA152", swatch: "#A39076", photo: "cotton-swatch-cream" }, // Tessa's photo of the real swatch, Dec 4
      { id: "natural", label: "Natural", code: "FA151", swatch: "#C9C5B5" },
      { id: "khaki", label: "Khaki", code: "FA154", swatch: "#8D957F" },
    ],
  },
  irish: {
    // 100% organic Irish linen in every color (Tessa checked each Marlowe color with the workroom, Nov 20). No mill codes
    // here: the old FA60xx codes belonged to a different (linen-poly) cloth and sent the wrong swatches out.
    id: "irish", label: "Irish Linen", swatch: "#E3DDD2", tex: "linen",
    colors: [
      { id: "white", label: "White", swatch: "#F1EEE7" },
      { id: "cream", label: "Cream", swatch: "#E8E0CF" },
      { id: "flax", label: "Flax", swatch: "#CDBE9F" },
      { id: "oatmeal", label: "Oatmeal", swatch: "#D8CDB9" },
      { id: "ivory", label: "Ivory", swatch: "#E2DCCF" },
      { id: "sand", label: "Sand", swatch: "#CDC3B1" },
      { id: "coco", label: "Coco", swatch: "#A5896A" },
      { id: "dove", label: "Dove", swatch: "#B8B3A9" },
    ],
  },
};

/** Plinth woods for pieces that offer them (replaces the finish option). */
export const WOODS: Option[] = [
  { id: "red-oak", label: "Red Oak" },
];
/** Woods some older photos still show (walnut and white oak are no longer offered), for "Photo shows the walnut plinth". */
export const PHOTO_WOODS: Option[] = [...WOODS, { id: "walnut", label: "Walnut" }, { id: "oak", label: "Oak" }];
/** Fabrics in the swatch grid (Trade page). Linden is on the swatch page under its Nook colors. */
export const SWATCH_ORDER: FabricId[] = ["irish", "cotton"];


export type Product = {
  id: string;
  name: string;
  type: "Sofa" | "Loveseat" | "Chair" | "Ottoman";
  category: Category;
  price: number;
  priceFrom?: boolean;
  line: string;
  /** First photo leads the gallery and is the card image unless cardPhoto is set. */
  photos: PhotoKey[];
  /** Square version of the first photo for cards and the cart, when the original is too wide to crop. */
  cardPhoto?: PhotoKey;
  /** Don't crossfade to the second photo on card hover. */
  cardSingle?: boolean;
  fabrics: FabricId[];
  designedFabric: FabricId;
  /** Limit a fabric's colors for this piece (default: all of that fabric's colors). */
  fabricColors?: Partial<Record<FabricId, string[]>>;
  /** This piece's own names for a fabric's colors (same swatches), by color id. */
  colorNames?: Partial<Record<FabricId, Record<string, string>>>;
  materials: string;
  /** Shown on the product page when set, e.g. pieces held ready to ship. */
  leadTime?: string;
  /** Price by fabric where it differs from the base price. */
  fabricPrices?: Partial<Record<FabricId, number>>;
  /** Caption under the main gallery image, e.g. a photo showing a custom fabric. */
  photoNotes?: Partial<Record<PhotoKey, string>>;
  /** What each photo shows, so picking options can jump to the closest match. */
  photoTags?: Partial<Record<PhotoKey, PhotoTag>>;
  /** Taken off the site for now (no page, card or link); set back to false to restore it. */
  hidden?: boolean;
  /** Pre-order only — not yet ready to ship. */
  preorder?: boolean;
  /** Leave out of the home page's list of names (e.g. the Marlowe's companion pieces). */
  hideInNames?: boolean;
  /** Plinth wood choice, in place of the finish option. */
  wood?: boolean;
  /** Furniture delivery: one flat charge per order on top of the pieces (see FURNITURE_DELIVERY_PRICE). */
  delivery?: { label: string; price: number };
  /** Measurements in inches: overall size first, then the detail rows. */
  dimensions?: { overall: string; rows: [string, string][] };
};

export type PhotoTag = { wood?: string; fabric?: FabricId; color?: string };

export const colorsFor = (p: Product, f: FabricId) => {
  const ids = p.fabricColors?.[f];
  const names = p.colorNames?.[f];
  const all = names ? FABRICS[f].colors?.map((c) => (names[c.id] ? { ...c, label: names[c.id] } : c)) : FABRICS[f].colors;
  return ids && all ? ids.map((id) => all.find((c) => c.id === id)!).filter(Boolean) : all;
};
export const priceFor = (p: Product, fabric: FabricId) => p.fabricPrices?.[fabric] ?? p.price;

/** Lowest price, and whether to prefix it with "From" (several prices, or a "from" base price). */
export function cardPrice(p: Product) {
  const prices = p.fabrics.map((f) => priceFor(p, f));
  const min = Math.min(p.price, ...prices);
  return { price: min, from: !!p.priceFrom || prices.some((x) => x !== min) };
}

/** The photo whose tags best match a selection; tags that are set must all match, except ignored ones. */
export function photoFor(p: Product, sel: PhotoTag, ignore: (keyof PhotoTag)[] = []): PhotoKey | undefined {
  let best: PhotoKey | undefined;
  let bestScore = 0;
  for (const ph of p.photos) {
    const tag = p.photoTags?.[ph];
    if (!tag) continue;
    const keys = (Object.keys(tag) as (keyof PhotoTag)[]).filter((k) => !ignore.includes(k));
    if (keys.some((k) => tag[k] !== sel[k])) continue;
    if (keys.length > bestScore) [best, bestScore] = [ph, keys.length];
  }
  return best;
}

/**
 * Closest photo for a selection: exact, then ignoring the color (the page can recolor it), the wood,
 * both, and finally the fabric too.
 */
export const nearestPhoto = (p: Product, sel: PhotoTag) =>
  photoFor(p, sel) ??
  photoFor(p, sel, ["color"]) ??
  photoFor(p, sel, ["wood"]) ??
  photoFor(p, sel, ["wood", "color"]) ??
  // Nothing in this fabric: a photo the page can recolor, else any tagged one.
  p.photos.find((ph) => p.photoTags?.[ph] && TINTABLE[ph]) ??
  p.photos.find((ph) => p.photoTags?.[ph]);

/** Furniture white glove: one flat charge per ORDER (not per piece). Must equal the Shopify "White Glove Delivery" profile rate. */
export const FURNITURE_DELIVERY_PRICE = 450;
const WHITE_GLOVE = { label: "White glove delivery", price: FURNITURE_DELIVERY_PRICE };

/** Construction spec from the workshop (Sue). Same for every sofa, and for every chair. */
export type Construction = { statement: string; intro: string; rows: [string, string][] };

const NO_PETROCHEMICALS = "No petrochemicals. No plastic polyurethane foams.";
const FOUNDATIONS = "Solid wood, coconut coir and wool.";
const VEGAN = "TENCEL\u2122 and cotton can replace the wool in the seats, backs and foundations.";

export function constructionFor(p: Product): Construction {
  const short = p.name.replace(/^The /, "");
  if (p.type === "Sofa" || p.type === "Loveseat") {
    return {
      statement: NO_PETROCHEMICALS,
      intro: `The ${short} is handcrafted using only organic and natural materials.`,
      rows: [
        ["Foundations", FOUNDATIONS],
        ["Back and side cushions", "Organic wool."],
        ["Vegan models available", VEGAN],
      ],
    };
  }
  if (p.type === "Ottoman") {
    return {
      statement: NO_PETROCHEMICALS,
      intro: `The ${short} is handcrafted using organic and natural materials.`,
      rows: [
        ["Foundations", FOUNDATIONS],
        ["Vegan models available", VEGAN],
      ],
    };
  }
  return {
    statement: NO_PETROCHEMICALS,
    intro: `The ${short} is handcrafted using organic and natural materials.`,
    rows: [
      ["Foundations", FOUNDATIONS],
      ["Vegan models available", VEGAN],
    ],
  };
}

/** Price of one fabric swatch. */
/** Fabric swatches are free, up to this many per order (Tessa, 09/11). */
export const SWATCH_MAX = 4;

/** Every piece is made by hand to order. As designed, and when customized (see /pages/terms#orders). */
export const LEAD_TIME = "Ships within 3–4 weeks as designed.";
/** The Marlowe pieces' names for the Irish Linen colors (Oct 2026); the swatches are unchanged. */
const MARLOWE_COLORS: Record<string, string> = {
  white: "Fleece", cream: "Oat", flax: "Reed", oatmeal: "Flax", ivory: "Chalk", sand: "Fawn", coco: "Saddle", dove: "Flint",
};

/** The Nook's names for the Belgian linen-and-wool colors (the Nook's cover is this fabric; FAQ559 0001/0005/0007). */
export const NOOK_COLORS: Record<string, string> = { moss: "Olive", ivory: "Oat", coco: "Toffee" };

export const CUSTOM_LEAD_TIME = "Ships within 8–12 weeks when customized.";
export const LEAD_TIMES = "Ships within 3–4 weeks as designed, or 8–12 weeks when customized.";

const ALL_PRODUCTS: Product[] = [
  {
    id: "marlowe", name: "The Marlowe Sofa", type: "Sofa", category: "sofas", price: 9800,
    line: "A deep sofa on a hand-fluted solid red oak plinth, in Irish Linen.",
    photos: [
      // White linen studio and room shots (Oct 2026). The walnut/oak plinth renders were removed from this gallery (files kept).
      "marlowe-studio-linen", "marlowe-room-linen",
      // One per color, in swatch order (the studio and room shots above are Fleece too).
      "marlowe-sofa-fleece", "marlowe-sofa-oat", "marlowe-sofa-reed", "marlowe-sofa-flax", "marlowe-sofa-chalk",
      "marlowe-sofa-fawn", "marlowe-sofa-saddle", "marlowe-sofa-flint",
    ],
    cardSingle: true,
    // Choosing a color shows its photo; colors without one show the nearest, with a note naming what it shows.
    photoTags: {
      "marlowe-studio-linen": { wood: "red-oak", fabric: "irish", color: "white" },
      "marlowe-room-linen": { wood: "red-oak", fabric: "irish", color: "white" },
      "marlowe-sofa-oat": { wood: "red-oak", fabric: "irish", color: "cream" },
      "marlowe-sofa-reed": { wood: "red-oak", fabric: "irish", color: "flax" },
      "marlowe-sofa-fleece": { wood: "red-oak", fabric: "irish", color: "white" },
      "marlowe-sofa-flax": { wood: "red-oak", fabric: "irish", color: "oatmeal" },
      "marlowe-sofa-chalk": { wood: "red-oak", fabric: "irish", color: "ivory" },
      "marlowe-sofa-fawn": { wood: "red-oak", fabric: "irish", color: "sand" },
      "marlowe-sofa-saddle": { wood: "red-oak", fabric: "irish", color: "coco" },
      "marlowe-sofa-flint": { wood: "red-oak", fabric: "irish", color: "dove" },
    },
    fabrics: ["irish"], designedFabric: "irish", wood: true,
    colorNames: { irish: MARLOWE_COLORS },
    delivery: WHITE_GLOVE,
    materials: "Hand-fluted solid red oak plinth · Irish Linen upholstery · Natural oil finish",
    dimensions: {
      overall: "87″ W × 40″ D × 27″ H",
      rows: [
        ["Seat width", "80″"],
        ["Seat depth", "30″ without cushions · 26″ with cushions"],
        ["Arm height", "27″ (floor to top of arm)"],
        ["Seat cushion", "7″ thick"],
        ["Plinth", "80″ W × 32.5″ D × 7″ H"],
      ],
    },
  },
  {
    id: "marlowe-loveseat", name: "The Marlowe Loveseat", type: "Loveseat", category: "sofas", price: 6500,
    line: "The Marlowe as a two-seat loveseat, on the same hand-fluted solid red oak plinth, in Irish Linen.",
    photos: ["marlowe-loveseat-walnut-linen"], hideInNames: true,
    cardPhoto: "marlowe-loveseat-card",
    photoTags: { "marlowe-loveseat-walnut-linen": { wood: "walnut", fabric: "irish", color: "white" } },
    fabrics: ["irish"], designedFabric: "irish", wood: true,
    colorNames: { irish: MARLOWE_COLORS },
    delivery: WHITE_GLOVE,
    materials: "Hand-fluted solid red oak plinth · Irish Linen upholstery · Natural oil finish",
  },
  {
    id: "chatsworth", name: "The Chatsworth", type: "Sofa", category: "sofas", price: 10500,
    preorder: true,
    line: "A sculptural curved sofa, in Irish Linen, Organic Cotton or Linden.",
    photos: ["chatsworth-hero", "chatsworth-s1"],
    photoTags: { "chatsworth-s1": { fabric: "irish", color: "ivory" } },
    fabrics: ["irish", "cotton", "belgian"], designedFabric: "irish",
    fabricColors: { irish: ["ivory", "sand", "coco", "dove", "white", "cream", "flax", "oatmeal"] },
    materials: "Solid hardwood frame · Irish Linen, Organic Cotton or Linden upholstery",
    delivery: WHITE_GLOVE,
  },
  {
    id: "cotswold", name: "The Cotswold", type: "Sofa", category: "sofas", price: 8500, priceFrom: true,
    preorder: true,
    line: "A deep, curved modular sofa with a chaise, in Irish Linen, Organic Cotton or Linden.",
    photos: ["csofa-hero-2", "csofa-hero", "csofa-studio", "csofa-b", "csofa-c", "csofa-a", "cchair-c", "csofa-d"], cardSingle: true,
    cardPhoto: "csofa-hero-2",
    photoTags: { "csofa-hero": { fabric: "irish", color: "ivory" }, "csofa-studio": { fabric: "irish", color: "ivory" } },
    fabrics: ["irish", "cotton", "belgian"], designedFabric: "irish",
    fabricColors: { irish: ["ivory", "sand", "coco", "dove", "white", "cream", "flax", "oatmeal"] },
    materials: "Solid hardwood frame · Modular sections with chaise · Irish Linen, Organic Cotton or Linden upholstery",
    delivery: WHITE_GLOVE,
  },
  {
    id: "burford", name: "The Burford", type: "Sofa", category: "sofas", price: 6500, priceFrom: true,
    preorder: true,
    line: "A deep, slipcovered sofa with a tailored skirt, in Irish Linen, Organic Cotton or Linden.",
    photos: ["burford-hero", "burford-1", "burford-2", "burford-3"],
    photoTags: { "burford-1": { fabric: "irish", color: "white" } },
    fabrics: ["irish", "cotton", "belgian"], designedFabric: "irish",
    materials: "Solid hardwood frame · Removable slipcover in Irish Linen, Organic Cotton or Linden",
    delivery: WHITE_GLOVE,
  },
  {
    id: "pembroke", name: "The Pembroke", type: "Chair", category: "chairs", price: 5000,
    line: "A sculptural wingback lounge chair on a swivel base, in Irish Linen or Linden.",
    // Fabrics (Tessa, Nov 23): the Marlowe's Irish Linen in all eight of its colors and names, plus the Nook's cover
    // fabric (Belgian linen and wool) in the Nook's three colors. Organic Cotton is off the Pembroke. One price for both.
    // Photos (Tessa, Nov 23): renders of the real chair (Higgsfield, from pembroke-hero) in each color, then the
    // real photo (every color has a render as of Nov 23; pembroke-hero stays recolorable as a fallback) (public/tint/pembroke-hero.png). The older
    // pembroke-blend/-belgian/-cotton/-1/-2 files show a different chair and stay off the page.
    photos: [
      "pembroke-irish-fleece", "pembroke-irish-oat", "pembroke-irish-reed", "pembroke-irish-flax", "pembroke-irish-chalk", "pembroke-irish-fawn", "pembroke-irish-saddle", "pembroke-irish-flint",
      "pembroke-belgian-olive", "pembroke-belgian-oat", "pembroke-belgian-toffee",
      "pembroke-hero",
    ],
    cardSingle: true,
    photoTags: {
      "pembroke-irish-fleece": { fabric: "irish", color: "white" },
      "pembroke-irish-oat": { fabric: "irish", color: "cream" },
      "pembroke-irish-chalk": { fabric: "irish", color: "ivory" },
      "pembroke-irish-flax": { fabric: "irish", color: "oatmeal" },
      "pembroke-irish-fawn": { fabric: "irish", color: "sand" },
      "pembroke-irish-saddle": { fabric: "irish", color: "coco" },
      "pembroke-irish-flint": { fabric: "irish", color: "dove" },
      "pembroke-irish-reed": { fabric: "irish", color: "flax" },
      "pembroke-belgian-olive": { fabric: "belgian", color: "moss" },
      "pembroke-belgian-oat": { fabric: "belgian", color: "ivory" },
      "pembroke-belgian-toffee": { fabric: "belgian", color: "coco" },
      "pembroke-hero": { fabric: "irish" },
    },
    fabrics: ["irish", "belgian"], designedFabric: "irish",
    // Irish Linen in the Marlowe's order (Fleece, Oat, Reed, Flax, Chalk, Fawn, Saddle, Flint).
    fabricColors: { irish: ["white", "cream", "flax", "oatmeal", "ivory", "sand", "coco", "dove"], belgian: ["moss", "ivory", "coco"] },
    colorNames: { irish: MARLOWE_COLORS, belgian: NOOK_COLORS },
    delivery: WHITE_GLOVE,
    materials: "Solid hardwood frame · Swivel base · Irish Linen or Linden (Belgian linen and wool) upholstery",
    dimensions: {
      overall: "36″ W × 36.5″ D × 39″ H",
      rows: [
        ["Seat height", "18.5″"],
        ["Seat width", "22.5″"],
        ["Seat depth", "22.5″"],
        ["Arm height", "24″"],
        ["Inside back height", "23″"],
        ["Base width", "34.5″"],
      ],
    },
  },
  {
    id: "cotswold-chair", name: "The Cotswold Chair", type: "Chair", category: "chairs", price: 4000,
    preorder: true,
    line: "A deep, rounded lounge chair made to sit beside the Cotswold sofa, in Irish Linen, Organic Cotton or Linden.",
    photos: ["cchair-studio", "cchair-c"], cardSingle: true,
    photoTags: { "cchair-studio": { fabric: "irish", color: "ivory" } },
    fabrics: ["irish", "cotton", "belgian"], designedFabric: "irish",
    fabricColors: { irish: ["ivory", "sand", "coco", "dove", "white", "cream", "flax", "oatmeal"] },
    materials: "Solid hardwood frame · Irish Linen, Organic Cotton or Linden upholstery",
    delivery: WHITE_GLOVE,
  },
  {
    id: "clifton", name: "The Clifton", type: "Chair", category: "chairs", price: 5500, hidden: true,
    line: "A rounded swivel lounge chair in textured ivory weave, with an olive back, a stitched leather band and a walnut base.",
    photos: ["clifton-s1", "clifton-s2"],
    fabrics: ["boucle", "wool", "linen"], designedFabric: "boucle",
    materials: "Solid walnut swivel base · Textured organic wool weave · Stitched vegetable-tanned leather band",
    delivery: WHITE_GLOVE,
  },
  {
    id: "marlowe-chair", name: "The Marlowe Chair", type: "Chair", category: "chairs", price: 4500,
    line: "A deep lounge chair on a hand-fluted solid red oak plinth, made to sit beside the Marlowe sofa. In Irish Linen.",
    photos: ["marlowe-chair-walnut-linen"], hideInNames: true,
    cardPhoto: "marlowe-chair-card",
    photoTags: { "marlowe-chair-walnut-linen": { wood: "walnut", fabric: "irish", color: "white" } },
    fabrics: ["irish"], designedFabric: "irish", wood: true,
    colorNames: { irish: MARLOWE_COLORS },
    delivery: WHITE_GLOVE,
    materials: "Hand-fluted solid red oak plinth · Irish Linen upholstery · Natural oil finish",
  },
  {
    id: "marlowe-ottoman", name: "The Marlowe Ottoman", type: "Ottoman", category: "chairs", price: 2500,
    line: "An ottoman on a hand-fluted solid red oak plinth, to pair with the Marlowe sofa or chair. In Irish Linen.",
    photos: ["marlowe-ottoman-walnut-linen"], hideInNames: true,
    cardPhoto: "marlowe-ottoman-card",
    photoTags: { "marlowe-ottoman-walnut-linen": { wood: "walnut", fabric: "irish", color: "white" } },
    fabrics: ["irish"], designedFabric: "irish", wood: true,
    colorNames: { irish: MARLOWE_COLORS },
    delivery: WHITE_GLOVE,
    materials: "Hand-fluted solid red oak plinth · Irish Linen upholstery · Natural oil finish",
  },
];

/** Products on the site. */
export const PRODUCTS = ALL_PRODUCTS.filter((p) => !p.hidden);

export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);

export const COLLECTIONS: Record<CollectionHandle, { title: string; description: string }> = {
  all: { title: "The collection", description: "Sofas, chairs, an ottoman and the Ashbury mattress. Order each as we designed it, or make it yours." },
  sofas: { title: "Sofas", description: "Sofas and a loveseat, each made to order by hand." },
  chairs: { title: "Chairs", description: "Chairs and an ottoman, each made to order by hand." },
  mattress: { title: "Mattress", description: "The Ashbury: an all-natural mattress, hand-tufted and made in color." },
};

export const productsIn = (handle: CollectionHandle) =>
  handle === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === handle);
/** Whether the Ashbury card shows in this collection. */
export const showsMattress = (handle: CollectionHandle) => handle === "all" || handle === "mattress";

/** Three more pieces, same category first. */
export const relatedTo = (p: Product) =>
  PRODUCTS.filter((o) => o.id !== p.id && o.category === p.category)
    .concat(PRODUCTS.filter((o) => o.category !== p.category))
    .slice(0, 3);

export const fmt = (n: number | null) =>
  n == null ? "[PRICE]" : "$" + n.toLocaleString("en-US", Number.isInteger(n) ? undefined : { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const MATERIALS: [string, string][] = [
  ["Solid hardwood", "Frames built to hold for generations."],
  ["Wool", "Natural loft and resilience in every cushion."],
  ["Linen", "Breathable, and softer with every year."],
  ["Coconut coir", "Firm, springy fiber from the coconut husk, in place of foam."],
  ["Agave", "A strong natural fiber from the agave plant, grown with little water."],
  ["Natural oils", "Plant-based finishes for the wood."],
]
