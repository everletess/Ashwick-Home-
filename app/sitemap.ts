import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/products";
import { PILLOW_STANDALONE_FILLS } from "@/lib/pillow";
import { BUNDLE, SALE, SLEEP_SUITE } from "@/lib/sale";
import { DOG_BED_PATH, NOOK_PATH, hideDogBedHref } from "@/lib/dog-bed";
import { GIFTS_PATH, giftsActive } from "@/lib/holiday";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ashwickhome.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages = [
    { url: `${BASE}/`, priority: 1.0 },
    { url: `${BASE}/products/luxury-organic-mattress`, priority: 1.0 },
    { url: `${BASE}/collections/pillows`, priority: 0.8 },
    ...PILLOW_STANDALONE_FILLS.map((f) => ({ url: `${BASE}${f.path}`, priority: 0.8 })),
    { url: `${BASE}/pages/inside-the-ashbury`, priority: 0.9 },
    { url: `${BASE}/collections/all`, priority: 0.8 },
    { url: `${BASE}/collections/sofas`, priority: 0.8 },
    { url: `${BASE}/collections/chairs`, priority: 0.8 },
    { url: `${BASE}/collections/dog-beds`, priority: 0.8 },
    { url: `${BASE}${DOG_BED_PATH}`, priority: 0.8 },
    { url: `${BASE}${NOOK_PATH}`, priority: 0.8 },
    { url: `${BASE}/pages/our-story`, priority: 0.7 },
    { url: `${BASE}/pages/materials`, priority: 0.7 },
    { url: `${BASE}/pages/furniture-materials`, priority: 0.7 },
    { url: `${BASE}/pages/bespoke`, priority: 0.7 },
    { url: `${BASE}/pages/guarantee-warranty`, priority: 0.6 },
    { url: `${BASE}/pages/fabric-swatches`, priority: 0.5 },
    { url: `${BASE}/pages/read-your-tag`, priority: 0.5 },
    { url: `${BASE}/pages/trade`, priority: 0.4 },
    { url: `${BASE}/pages/faqs`, priority: 0.5 },
    { url: `${BASE}/pages/delivery`, priority: 0.4 },
    { url: `${BASE}/pages/ordering`, priority: 0.4 },
    { url: `${BASE}/pages/care`, priority: 0.4 },
    { url: `${BASE}/pages/privacy`, priority: 0.2 },
    { url: `${BASE}/pages/terms`, priority: 0.2 },
  ]
    .concat(giftsActive() ? [{ url: `${BASE}${GIFTS_PATH}`, priority: 0.9 }] : [])
    .concat(SALE.active ? [{ url: `${BASE}${SALE.path}`, priority: 0.9 }, { url: `${BASE}${BUNDLE.path}`, priority: 0.8 }, { url: `${BASE}${SLEEP_SUITE.path}`, priority: 0.8 }] : [])
    .filter((p) => !hideDogBedHref(p.url.replace(BASE, "")))
    .map((p) => ({ ...p, lastModified: now, changeFrequency: "monthly" as const }));

  const productPages = PRODUCTS.map((p) => ({
    url: `${BASE}/products/${p.id}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticPages, ...productPages];
}
