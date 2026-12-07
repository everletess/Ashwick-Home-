import type { Metadata, Viewport } from "next";
import { PriceOnRequestProvider } from "@/components/price-on-request";
import { getPriceOnRequestIds } from "@/lib/price-on-request";
import { Cormorant_Garamond, Jost } from "next/font/google";
import Script from "next/script";
import { CartProvider } from "@/components/cart";
import { Assistant } from "@/components/assistant";
import { EmailPopup, ProductLetter } from "@/components/email-popup";
import { UtmCapture } from "@/components/utm-capture";
import { KlaviyoProductView } from "@/components/klaviyo-product-view";
import { Footer } from "@/components/footer";
import { AnnouncementBar, CartDrawer, Header } from "@/components/shell";
import { PHOTOS } from "@/lib/photos";
import { AttributionCapture } from "@/components/attribution-capture";
import { SALE } from "@/lib/sale";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://ashwickhome.com"),
  title: { default: "Ashwick Home — Made of nature. Built to last.", template: "%s — Ashwick Home" },
  description:
    "Organic furniture and natural mattresses, handmade to order in the USA. Solid hardwood, organic wool, horsehair and linen — nothing synthetic. The Ashbury organic mattress from $3,800.",
  // The link preview (iMessage, Facebook, Instagram, X). During the sale it carries the Black Friday message; when
  // SALE.active goes false it reverts to the standard wording by itself.
  openGraph: SALE.active
    ? {
        type: "website",
        siteName: "Ashwick Home",
        title: `${SALE.name} at Ashwick: ${SALE.percent}% off everything`,
        description: `${SALE.percent}% off the whole collection, mattresses included. Plus two bundles with free white glove delivery for the mattress. Organic furniture and mattresses, handmade to order in the USA.`,
        images: [{ url: PHOTOS["bf-share"].src, width: 1200, height: 630, alt: "A terracotta Ashbury mattress, a boucle chair and a cream sofa on a rug in an autumn hillside landscape" }],
      }
    : { type: "website", siteName: "Ashwick Home", title: "Ashwick Home — Made of nature. Built to last.", images: [{ url: PHOTOS["holiday-share"].src, width: 1200, height: 630, alt: "A cream Marlowe sofa on an oak base in a living room with a lit Christmas tree, stockings and a fireplace" }] },
  twitter: { card: "summary_large_image" },
};

// Matches the header, so the mobile browser chrome blends into the page.
/** Regenerate pages every five minutes, so the sale (SALE.endsAt) and the NEW badges switch off on their own. */
export const revalidate = 300;

export const viewport: Viewport = { themeColor: "#F6F2EC" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body>
        <AttributionCapture />
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];
              // The stub above queues every fbq() call; the library itself downloads after the page has loaded, so it
              // doesn't compete with the hero photo. Nothing is dropped: the queue is replayed when it arrives.
              var load=function(){t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)};
              if(b.readyState==='complete')setTimeout(load,0);else f.addEventListener('load',function(){setTimeout(load,0)})}(window,document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '1118741870615996');
              // PageView with an event ID; the same event goes to Meta from our server (app/api/meta-events decides when).
              var pv='pv-'+(window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
              fbq('track', 'PageView', {}, {eventID: pv});
              try {
                var em=null;try{em=localStorage.getItem('aw-subscriber-email')}catch(e){}
                var send=function(h){var b=JSON.stringify({event_name:'PageView',event_id:pv,event_source_url:location.href,em:h});
                  if(!(navigator.sendBeacon&&navigator.sendBeacon('/api/meta-events',new Blob([b],{type:'application/json'}))))fetch('/api/meta-events',{method:'POST',headers:{'Content-Type':'application/json'},body:b,keepalive:true})};
                if(em&&em.indexOf('@')>0&&window.crypto&&crypto.subtle)crypto.subtle.digest('SHA-256',new TextEncoder().encode(em.trim().toLowerCase())).then(function(d){send(Array.from(new Uint8Array(d)).map(function(x){return x.toString(16).padStart(2,'0')}).join(''))},function(){send()});else send();
              } catch(e) {}
            `,
          }}
        />
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-DF7TVX6FPJ" strategy="lazyOnload" />
        <Script
          id="ga4"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              // Only the live site is measured: Vercel preview builds and bots on other hosts are left out.
              if (/(^|\\.)ashwickhome\\.com$/.test(location.hostname)) gtag('config', 'G-DF7TVX6FPJ');
            `,
          }}
        />
        <Script
          id="ms-clarity-tag"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              if (/(^|\\.)ashwickhome\\.com$/.test(location.hostname)) (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "z3cfi09a5t");
            `,
          }}
        />
        {/* Klaviyo on-site (klaviyo.js): recognises returning subscribers, records Active on Site, and receives the
            Viewed Product / Added to Cart events (components/klaviyo-product-view.tsx, lib/subscribe.ts). Live site only,
            and the library downloads after the page has loaded; calls made before then are queued, not lost. */}
        {process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID ? (
          <Script
            id="klaviyo-onsite"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
              if (/(^|\\.)ashwickhome\\.com$/.test(location.hostname)) {
                !function(){if(!window.klaviyo){window._klOnsite=window._klOnsite||[];try{window.klaviyo=new Proxy({},{get:function(n,i){return"push"===i?function(){var n;(n=window._klOnsite).push.apply(n,arguments)}:function(){for(var n=arguments.length,o=new Array(n),w=0;w<n;w++)o[w]=arguments[w];var t="function"==typeof o[o.length-1]?o.pop():void 0,e=new Promise((function(n){window._klOnsite.push([i].concat(o,[function(i){t&&t(i),n(i)}]))}));return e}}})}catch(n){window.klaviyo=window.klaviyo||[],window.klaviyo.push=function(){var n;(n=window._klOnsite).push.apply(n,arguments)}}}}();
                var kload=function(){var s=document.createElement('script');s.async=true;
                  s.src='https://static.klaviyo.com/onsite/js/${process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID}/klaviyo.js?company_id=${process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID}';
                  document.head.appendChild(s)};
                if(document.readyState==='complete')setTimeout(kload,0);else window.addEventListener('load',function(){setTimeout(kload,0)});
                // A subscriber who signed up on this device is recognised straight away.
                try{var kem=localStorage.getItem('aw-subscriber-email');if(kem&&kem.indexOf('@')>0)window.klaviyo.identify({email:kem})}catch(e){}
              }
            `,
            }}
          />
        ) : null}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1118741870615996&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <PriceOnRequestProvider ids={await getPriceOnRequestIds()}>
        <CartProvider>
          <UtmCapture />
          <KlaviyoProductView />
          <AnnouncementBar />
          <Header />
          {children}
          <ProductLetter />
          <Footer />
          <CartDrawer />
          <EmailPopup />
          {/* The chat button only shows once the Anthropic key is set in Vercel (redeploy after adding it). */}
          {process.env.ANTHROPIC_API_KEY ? <Assistant /> : null}
        </CartProvider>
        </PriceOnRequestProvider>
      </body>
    </html>
  );
}
