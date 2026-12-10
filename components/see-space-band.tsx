import Link from "next/link";
import { ROOM_PREVIEW } from "@/lib/room-preview";

/**
 * See it in your space, made easy to find (Tessa, Dec 9: "no one can find it").
 * `SeeSpaceBand` sits on the homepage right under the hero, with the room loop; `SeeSpaceStrip` is the one-line
 * banner on the furniture collections.
 */
export function SeeSpaceBand() {
  return (
    <section className="he he-oat ssb" aria-labelledby="ssb-h">
      <div className="ssb-media">
        <video className="ssb-video" src="/video/see-space-loop.mp4" poster="/video/see-space-loop.jpg" autoPlay muted loop playsInline preload="metadata" aria-label="An empty sunlit living room, then the Marlowe sofa in it with a family reading" />
      </div>
      <div className="ssb-t">
        <p className="eyebrow">New · {ROOM_PREVIEW.name}</p>
        <h2 className="h2" id="ssb-h">See it in your room, before you buy.</h2>
        <ol className="ssb-steps">
          <li><span>1</span>Send us a photo of your room.</li>
          <li><span>2</span>Pick a piece and a fabric.</li>
          <li><span>3</span>We send it back with the piece in your room, {ROOM_PREVIEW.reply}.</li>
        </ol>
        <p className="ssb-free">Free, with no obligation.</p>
        <Link href={ROOM_PREVIEW.path} className="btn">Send a photo of your room</Link>
      </div>
    </section>
  );
}

export function SeeSpaceStrip({ piece }: { piece?: string }) {
  return (
    <Link href={piece ? `${ROOM_PREVIEW.path}?piece=${piece}` : ROOM_PREVIEW.path} className="ssb-strip">
      <strong>New · {ROOM_PREVIEW.name}.</strong> Send a photo of your room and we&apos;ll show you the piece in it, free. <span aria-hidden="true">→</span>
    </Link>
  );
}
