/**
 * Give the Ashbury (Tessa, Dec 7). The mattress as a Christmas gift, past the Dec 10 mattress cutoff:
 * the buyer picks the size and pays the full Ashbury price now; a gift box (a swatch of each color, a lock of
 * Living Wool, a horsehair sample and a card) arrives by Christmas; in January the recipient chooses the color
 * and feel, and we make the mattress and deliver it. White glove delivery is free on every gift, even after Dec 10.
 */
export const GIVE_ASHBURY = {
  name: "Give the Ashbury",
  path: "/pages/give-the-ashbury",
  /** The cart line option that marks a gift (underscore options are not shown in the cart). */
  key: "_Gift",
  /** Order by this day for the gift box to arrive by Christmas (the same as pillows). */
  boxOrderBy: "Dec 19",
  /** Shown in place of the feel and the color on a gift line, and sent with the order. */
  later: "Recipient chooses in January",
  /** Shown in the cart and sent with the order as the "Gift" line property, so the team knows to send the box now. */
  orderNote: "Give the Ashbury: gift box ships now, by Christmas. Recipient chooses color and feel in January. Free white glove delivery.",
  /** Offered from today until the end of Christmas Eve (Pacific). */
  until: "2026-12-24T23:59:59-08:00",
  get active() {
    return Date.now() < Date.parse(this.until);
  },
};

export const isAshburyGift = (line: { options?: [string, string][] }) => !!line.options?.some(([k]) => k === GIVE_ASHBURY.key);
