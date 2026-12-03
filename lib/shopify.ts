/**
 * Ashwick Home — Shopify Storefront API client.
 * Used server-side only (API routes) to create carts and checkouts.
 * The public Storefront token is safe to ship in env; it's unauthenticated-read only.
 */

const STORE = process.env.SHOPIFY_STORE_ASHWICK!;
const TOKEN = process.env.SHOPIFY_STOREFRONT_TOKEN_ASHWICK!;
const API = `https://${STORE}/api/2024-10/graphql.json`;

async function storefrontFetch(query: string, variables?: Record<string, unknown>) {
  const res = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": TOKEN,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Storefront API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

/** A single line in the Shopify cart — maps from our CartLine. */
export type CheckoutLine = {
  variantId: string; // Shopify variant GID
  quantity: number;
  customAttributes?: { key: string; value: string }[];
};

/**
 * Create a Shopify cart from the given lines and return the web checkout URL.
 * Each line must supply a Shopify variant GID:
 *   "gid://shopify/ProductVariant/<numeric_id>"
 */
/** `attributes` become the order's cart attributes (lib/attribution.ts: where the shopper came from). */
export async function createCheckout(lines: CheckoutLine[], attributes: { key: string; value: string }[] = [], note?: string): Promise<string> {
  const data = await storefrontFetch(
    `mutation cartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart { checkoutUrl }
        userErrors { field message }
      }
    }`,
    {
      input: {
        ...(attributes.length ? { attributes } : {}),
        ...(note ? { note } : {}),
        lines: lines.map((l) => ({
          merchandiseId: l.variantId,
          quantity: l.quantity,
          attributes: l.customAttributes ?? [],
        })),
      },
    }
  );
  const { cart, userErrors } = data.cartCreate;
  if (userErrors?.length) throw new Error(userErrors.map((e: { message: string }) => e.message).join(", "));
  return cart.checkoutUrl as string;
}

export type ShopifyVariant = { productHandle: string; productTitle: string; productType: string; variantId: string; title: string; price: number };

/** Fetch all product variants the website's sales channel can see, for ID mapping. */
export async function fetchProductVariants(): Promise<ShopifyVariant[]> {
  const data = await storefrontFetch(
    `{ products(first: 250) {
        edges { node {
          handle
          title
          productType
          variants(first: 100) {
            edges { node { id title price { amount } } }
          }
        }}
      }
    }`
  );
  const results: ShopifyVariant[] = [];
  for (const { node: product } of data.products.edges) {
    for (const { node: variant } of product.variants.edges) {
      results.push({ productHandle: product.handle, productTitle: product.title, productType: product.productType, variantId: variant.id, title: variant.title, price: Number(variant.price?.amount ?? 0) });
    }
  }
  return results;
}

export type ShopPolicy = { title: string; body: string };
export type PolicyKind = "privacyPolicy" | "termsOfService" | "refundPolicy" | "shippingPolicy";

/** A store policy as written in Shopify admin (Settings → Policies), or null if it isn't set or Shopify can't be reached. */
export async function fetchShopPolicy(kind: PolicyKind): Promise<ShopPolicy | null> {
  if (!STORE || !TOKEN) return null;
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": TOKEN },
      body: JSON.stringify({ query: `{ shop { ${kind} { title body } } }` }),
      // Policy edits in Shopify show on the site within the hour.
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const policy = (await res.json()).data?.shop?.[kind];
    return policy?.body ? policy : null;
  } catch {
    return null;
  }
}

export type PricedVariant = { handle: string; title: string; price: number };

/** Every variant's price (USD) on the website's sales channel, for /api/price-check. */
export async function fetchVariantPrices(): Promise<PricedVariant[]> {
  const data = await storefrontFetch(
    `{ products(first: 250) { edges { node { handle variants(first: 100) { edges { node { title price { amount } } } } } } } }`
  );
  const out: PricedVariant[] = [];
  for (const { node: p } of data.products.edges) {
    for (const { node: v } of p.variants.edges) out.push({ handle: p.handle, title: v.title, price: Number(v.price.amount) });
  }
  return out;
}

/** The tag that puts a product on "Price upon request" (Tessa, Nov 22). */
export const PRICE_ON_REQUEST_TAG = "price-on-request";

/**
 * Handles of products tagged `price-on-request` in Shopify. Cached for 5 minutes (a tag change shows on the site
 * within that). Returns null when Shopify can't be reached, so the caller can fall back.
 */
export async function fetchPriceOnRequestHandles(): Promise<string[] | null> {
  if (!STORE || !TOKEN) return null;
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": TOKEN },
      body: JSON.stringify({ query: `{ products(first: 100, query: "tag:'${PRICE_ON_REQUEST_TAG}'") { edges { node { handle tags } } } }` }),
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json.errors) return null;
    // The search matches the tag; checking `tags` as well guards against a loose search match.
    return json.data.products.edges
      .map((e: { node: { handle: string; tags?: string[] } }) => e.node)
      .filter((n: { tags?: string[] }) => !n.tags || n.tags.map((t) => t.toLowerCase()).includes(PRICE_ON_REQUEST_TAG))
      .map((n: { handle: string }) => n.handle);
  } catch {
    return null;
  }
}

export type GiftCardProduct = { title: string; variants: { id: string; title: string; price: number }[] };

/**
 * The Ashwick gift card (lib/gift-card.ts) as the website's sales channel sees it: its amounts, cheapest first.
 * Returns null when it isn't there (not created or not published to the site's channel), isn't a Shopify gift card
 * product, or Shopify can't be reached.
 */
export async function fetchGiftCard(handle: string): Promise<GiftCardProduct | null> {
  if (!STORE || !TOKEN) return null;
  try {
    const data = await storefrontFetch(
      `query($h: String!) { product(handle: $h) { title isGiftCard variants(first: 250) { edges { node { id title availableForSale price { amount } } } } } }`,
      { h: handle }
    );
    const p = data.product;
    if (!p || !p.isGiftCard) return null;
    const variants = p.variants.edges
      .map(({ node: v }: { node: { id: string; title: string; availableForSale: boolean; price: { amount: string } } }) => ({ id: v.id, title: v.title, price: Number(v.price.amount), ok: v.availableForSale }))
      .filter((v: { ok: boolean; price: number }) => v.ok && v.price > 0)
      .map(({ id, title, price }: { id: string; title: string; price: number }) => ({ id, title, price }))
      .sort((a: { price: number }, b: { price: number }) => a.price - b.price);
    return variants.length ? { title: p.title, variants } : null;
  } catch (err) {
    console.error("[fetchGiftCard]", err instanceof Error ? err.message : err);
    return null;
  }
}
