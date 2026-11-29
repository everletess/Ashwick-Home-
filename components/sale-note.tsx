"use client";

import { useEffect, useState } from "react";
import { SALE, giftActive, giftLine, saleEndWords } from "@/lib/sale";

export function SaleNote() {
  // The end date ("Ends Tuesday, 11:59pm PT") appears once mounted, so server and first paint agree; checked each minute.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock starts after mount
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!SALE.active) return null;
  const ends = now != null ? saleEndWords(now) : "";
  return (
    <p className="fine sale-note">
      {SALE.name}: {SALE.percent}% off, applied automatically at checkout.{ends && ` ${ends}.`}{giftActive() && " " + giftLine()}
    </p>
  );
}
