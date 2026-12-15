import Link from "next/link";
import { NO_WAS_PRICE } from "@/lib/sale";
import { FURNITURE_MATERIALS_PATH } from "@/lib/materials";
import { Photo } from "@/components/photo";
import { MATERIALS, cardPrice, fmt, type Product } from "@/lib/products";
import { Price, SaleTag } from "@/components/sale";
import { MATTRESS, MATTRESS_PATH } from "@/lib/mattress";
import { holidayCardPhoto } from "@/lib/holiday";

const CARD_SIZES = "(max-width: 620px) 100vw, (max-width: 1180px) 50vw, 460px";

export function ProductCard({ p, custom, por }: { p: Product; custom?: boolean; por?: boolean }) {
  return (
    <Link href={"/products/" + p.id + (custom ? "/customize" : "")} className="card" data-price={por ? undefined : cardPrice(p).price} data-por={por ? "1" : undefined} data-name={p.name}>
      <div className="card-img">
        <Photo src={holidayCardPhoto(p.id) ?? p.cardPhoto ?? p.photos[0]} label={p.name} fill sizes={CARD_SIZES} />
        {p.photos[1] && !p.cardSingle && <Photo src={p.photos[1]} label={p.name} className="alt" fill sizes={CARD_SIZES} />}
        {!custom && !por && <SaleTag />}
        <span className="card-cta">{custom ? "Customize" : "Shop now"}</span>
      </div>
      <div className="card-row">
        <span className="card-name">{p.name}</span>
        <span className="card-price">{por ? "Price upon request" : custom ? <>{cardPrice(p).from ? "From " : ""}{fmt(cardPrice(p).price)}</> : <Price price={cardPrice(p).price} from={cardPrice(p).from} was={!NO_WAS_PRICE.has(p.id)} />}</span>
      </div>
      <p className="card-line">{p.line}</p>
      <div className="card-meta">{p.type} · Made to order · Customizable</div>
    </Link>
  );
}

/** The Ashbury, in the same card style as the furniture. `custom` is the Bespoke page's "Tailor a piece" version. */
export function MattressCard({ custom }: { custom?: boolean }) {
  const M = MATTRESS;
  const from = Math.min(...M.sizes.map((z) => z.price));
  return (
    <Link href={MATTRESS_PATH} className="card" data-price={from} data-name={M.title} data-fast="1">
      <div className="card-img">
        <Photo src="mattress-room-sorrel" label={`${M.title} in Sorrel`} fill sizes={CARD_SIZES} />
        <Photo src="mattress-studio-mocha" label={`${M.title} in Sorrel`} className="alt" fill sizes={CARD_SIZES} />
        {!custom && <SaleTag />}
        <span className="card-cta">{custom ? "Customize" : "Shop now"}</span>
      </div>
      <div className="card-row">
        <span className="card-name">{M.title}</span>
        <span className="card-price">{custom ? <>From {fmt(from)}</> : <Price price={from} from />}</span>
      </div>
      <p className="card-line">{custom ? "Choose size, feel and color. Custom sizes on request." : "An all-natural mattress, hand-tufted and made in four colors."}</p>
      <div className="card-meta">{M.type} · Made to order · {M.combinedHeight} with a hand-tufted pillow top</div>
    </Link>
  );
}

/** `por`: site product ids priced upon request (from getPriceOnRequestIds()). */
export function ProductGrid({ products, custom, mattress, por = [] }: { products: Product[]; custom?: boolean; mattress?: boolean; por?: string[] }) {
  return (
    <div className="grid3 coll-grid" data-grid>
      {products.map((p) => <ProductCard key={p.id} p={p} custom={custom} por={por.includes(p.id)} />)}
      {mattress && <MattressCard custom={custom} />}
    </div>
  );
}

export function MaterialsBlock({ heading = true }: { heading?: boolean }) {
  return (
    <>
      {heading && (
        <div className="center-head">
          <div className="eyebrow">What goes into it</div>
          <h2 className="h2">Materials you&apos;d recognize.</h2>
        </div>
      )}
      <div className="mat-grid">
        {MATERIALS.map(([t, d]) => (
          <div className="mat" key={t}>
            <div className="mat-t">{t}</div>
            <p className="mat-d">{d}</p>
          </div>
        ))}
      </div>
      <p className="closing">Nothing synthetic. No polyurethane foam, no chemical flame retardants, no plastic.</p>
      <div className="mat-recap-link"><Link href={FURNITURE_MATERIALS_PATH} className="ulink">Explore furniture materials →</Link></div>
    </>
  );
}

export function MadeByHand() {
  const steps: [string, string][] = [
    ["The frame", "Cut and joined by hand."],
    ["The fill", "Layered by hand."],
    ["The cover", "Fitted and stitched by hand."],
  ];
  return (
    <section className="sec">
      <div className="wrap made">
        <Photo src="frame-fill-cover" label="The frame, the fill, the cover" className="made-img" sizes="(max-width: 960px) 100vw, 50vw" />
        <div>
          <div className="eyebrow">Made by hand, in the USA</div>
          <h2 className="h2">Started when you order it. Finished for your home.</h2>
          <p className="body" style={{ marginTop: 28 }}>
            Every piece is built to order by skilled craftspeople in our American workshop. Nothing sits in a warehouse.
          </p>
          <div className="steps">
            {steps.map(([t, d], i) => (
              <div className="step" key={t}>
                <span className="step-n">0{i + 1}</span>
                <div>
                  <div className="step-t">{t}</div>
                  <div className="step-d">{d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Short full-bleed photo header used by Bespoke, Trade and the materials pages. */
export function PageHero({ photo, alt, eyebrow, title, body, children, tall }: {
  photo: Parameters<typeof Photo>[0]["src"];
  alt: string;
  eyebrow: string;
  title: string;
  body: string;
  children?: React.ReactNode;
  /** Full-height, like the home hero. */
  tall?: boolean;
}) {
  return (
    <section className={tall ? "hero" : "hero hero-sm"}>
      <Photo src={photo} label={alt} fill preload />
      <div className="hero-scrim"></div>
      <div className="hero-txt">
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="h1">{title}</h1>
        <p className="hero-body">{body}</p>
        {children}
      </div>
    </section>
  );
}
