/**
 * See it in your space (Tessa, Dec 9; phase 1 of the design experience). A customer sends a photo of their room and the
 * piece they're considering; the studio sends back a picture of that piece in their room, in the fabric they chose.
 * Free, no obligation. Never say how the pictures are made.
 */
export const ROOM_PREVIEW = {
  name: "See it in your space",
  path: "/pages/see-it-in-your-space",
  /** The reply promise on the page and in the thank-you. */
  reply: "within two business days",
  /** Photos per request. Each is shrunk in the browser to fit the 4 MB form limit together. */
  maxPhotos: 3,
};
