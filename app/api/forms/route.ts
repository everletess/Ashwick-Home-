// Emails every site form submission to the studio through Resend (https://resend.com), and records it in Klaviyo
// as a "Submitted Site Form" event as a backup, so no request is lost if an email is filtered or fails.
// Needs RESEND_API_KEY and a verified sending domain; see README "Forms".

import { STUDIO_EMAIL } from "@/lib/site";
import { logSwatchRequest } from "@/lib/swatch-sheet";

const FORMS = {
  newsletter: "Newsletter sign-up",
  bespoke: "Bespoke enquiry",
  trade: "Trade application",
  hospitality: "Hospitality request",
  custom: "Customization request",
  swatches: "Swatch request",
  "price-request": "Price request",
  "hold-price": "Hold my price",
  "room-preview": "See it in your space request",
  cart: "Added to cart",
} as const;
type FormName = keyof typeof FORMS;

// Notifications go to the shared inbox and straight to Tessa's mailbox. Dec 11, 2026: from Dec 6 the notifications
// (sent from hello@ to hello@) stopped reaching the inbox although Resend accepted them, so they now come from a
// separate sender address and also go to a personal mailbox.
const TO = [...new Set([...(process.env.FORMS_TO ?? STUDIO_EMAIL).split(","), "tessa@ashwickhome.com"].map((a) => a.trim()).filter(Boolean))];
const FROM = process.env.FORMS_NOTIFY_FROM ?? "Ashwick Website <forms@ashwickhome.com>";
const KLAVIYO_COMPANY_ID = process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID ?? "";
const RESEND_URL = process.env.RESEND_API_URL ?? "https://api.resend.com/emails";
// Vercel caps request bodies at 4.5 MB, so attachments must fit under that.
const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;
const MAX_FILES = 10;

// "firstName" -> "First name", for readable emails.
const label = (field: string) => {
  const words = field.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const isFormName = (v: unknown): v is FormName => typeof v === "string" && v in FORMS;
const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status });

/** Setup check: open /api/forms in a browser to see whether email is configured (no secrets are shown). */
export function GET() {
  return Response.json({ emailConfigured: !!process.env.RESEND_API_KEY, from: FROM, to: TO, backup: !!KLAVIYO_COMPANY_ID });
}

/** The swatch list as the customer should see it: no mill codes "(FA154)" or "[mill color: Cream]", for the swatch emails. */
const customerSwatchList = (s: string) => s.replace(/\s*\([^)]*\)/g, "").replace(/\s*\[[^\]]*\]/g, "").replace(/\s*;\s*/g, " · ").trim();

/** Name and mailing address onto the Klaviyo profile, so follow-up emails can greet people by first name (swatch flow). */
function profileExtras(f: Record<string, string>) {
  const name = (f["Name"] || [f["First name"], f["Last name"]].filter(Boolean).join(" ")).trim().split(/\s+/).filter(Boolean);
  const out: Record<string, unknown> = {};
  if (name.length) {
    out.first_name = name[0];
    if (name.length > 1) out.last_name = name.slice(1).join(" ");
  }
  if (f["Address"] || f["City"] || f["Zip"]) {
    out.location = { address1: f["Address"] || undefined, city: f["City"] || undefined, region: f["State"] || undefined, zip: f["Zip"] || undefined, country: "United States" };
  }
  return out;
}

/** Backup copy of the submission in Klaviyo (public client API, the same one the site uses for sign-ups). */
async function logToKlaviyo(form: FormName, email: string, phone: string, fields: Record<string, string>): Promise<boolean> {
  if (!KLAVIYO_COMPANY_ID || !email) return false;
  try {
    const r = await fetch(`https://a.klaviyo.com/client/events/?company_id=${KLAVIYO_COMPANY_ID}`, {
      method: "POST",
      headers: { "Content-Type": "application/vnd.api+json", revision: "2024-10-15" },
      body: JSON.stringify({
        data: {
          type: "event",
          attributes: {
            metric: { data: { type: "metric", attributes: { name: "Submitted Site Form" } } },
            profile: { data: { type: "profile", attributes: { email, ...(phone.length === 10 ? { phone_number: `+1${phone}` } : {}), ...profileExtras(fields) } } },
            properties: { Form: FORMS[form], ...fields, ...(fields["Swatches"] ? { SwatchList: customerSwatchList(fields["Swatches"]) } : {}) },
          },
        },
      }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return fail(503, "Email is not set up yet.");

  let data: FormData;
  try {
    data = await req.formData();
  } catch {
    return fail(400, "Could not read the form.");
  }

  const form = data.get("form");
  if (!isFormName(form)) return fail(400, "Unknown form.");
  // Honeypot: real visitors never see or fill this field.
  if (data.get("_gotcha")) return Response.json({ ok: true });

  const email = String(data.get("email") ?? "").trim();
  // "Hold my price" asks for a phone number (the studio texts back); email is optional there and required everywhere else.
  const phoneOnly = form === "hold-price";
  if ((email || !phoneOnly) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, "Please enter a valid email address.");
  const phone = String(data.get("phone") ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (phoneOnly && phone.length !== 10) return fail(400, "Please enter a 10-digit US phone number.");

  const lines: string[] = [];
  const fields: Record<string, string> = {};
  const attachments: { filename: string; content: string }[] = [];
  let bytes = 0;
  for (const [name, value] of data) {
    if (name === "form" || name === "_gotcha") continue;
    if (typeof value === "string") {
      if (value.trim()) {
        lines.push(`${label(name)}: ${value.trim()}`);
        fields[label(name)] = value.trim().slice(0, 2000);
      }
      continue;
    }
    if (value.size === 0) continue;
    bytes += value.size;
    if (attachments.length >= MAX_FILES || bytes > MAX_ATTACHMENT_BYTES) {
      return fail(413, "Attachments must be under 4 MB in total.");
    }
    attachments.push({
      filename: value.name || name,
      content: Buffer.from(await value.arrayBuffer()).toString("base64"),
    });
  }

  const backup = logToKlaviyo(form, email, phone, fields);
  const who = String(data.get("name") ?? [data.get("firstName"), data.get("lastName")].filter(Boolean).join(" ")).trim();
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: TO,
      reply_to: email || undefined,
      // The phone goes in the subject so the studio can text back straight from the notification.
      subject: `${FORMS[form]}${who ? ` from ${who}` : ""}${phoneOnly ? ` · ${phone.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3")}` : ""}`,
      text: `${FORMS[form]} from ashwickhome.com\n\n${lines.join("\n")}`,
      attachments: attachments.length ? attachments : undefined,
    }),
  }).catch(() => null);

  const logged = await backup;
  if (!res?.ok) {
    console.error("Form email failed", form, res?.status, res && (await res.text().catch(() => "")));
    // The Klaviyo copy holds the request, so the customer is not told to try again.
    if (!logged) return fail(502, "We couldn't send that just now.");
  }
  // Swatch requests are also logged to the tracker sheet (best effort; the studio email above is the backup).
  if (form === "swatches") await logSwatchRequest(data);
  return Response.json({ ok: true });
}
