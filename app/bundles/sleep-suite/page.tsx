import type { Metadata } from "next";
import { SleepSuiteBuilder } from "@/components/bundle-view";
import { Reviews } from "@/components/reviews";
import { SLEEP_SUITE } from "@/lib/sale";

export const metadata: Metadata = {
  title: SLEEP_SUITE.name,
  description: "One Ashbury organic mattress, chosen in your size, feel and color, with a bedding set (two pillows and a Mattress Protector). Free white glove delivery for the mattress is included.",
  alternates: { canonical: SLEEP_SUITE.path },
};

export default function SleepSuitePage() {
  // Year-round at regular prices (Tessa, Dec 27 2026); the sale discount applies only while SALE is active.
  return (
    <main>
      <SleepSuiteBuilder />
      <Reviews product="ashbury" name="Ashbury" />
    </main>
  );
}
