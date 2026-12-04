// Logs every free-swatch request as a row in the "Ashwick Swatch Tracker" Google Sheet.
// Uses a Google service account (GOOGLE_SERVICE_ACCOUNT_JSON, base64 or raw JSON) that has been shared on the sheet.
// Best effort: a failure here never blocks the customer or the studio email.

import { createSign } from "crypto";

const SHEET_ID = process.env.SWATCH_SHEET_ID;
const TAB = "Swatch requests";

const b64url = (v: string | Buffer) => Buffer.from(v).toString("base64url");

function credentials(): { client_email: string; private_key: string } | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    const text = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    const j = JSON.parse(text);
    return j.client_email && j.private_key ? j : null;
  } catch {
    return null;
  }
}

async function accessToken(c: { client_email: string; private_key: string }): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({ iss: c.client_email, scope: "https://www.googleapis.com/auth/spreadsheets", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3000 }),
  );
  const sig = createSign("RSA-SHA256").update(`${head}.${claim}`).sign(c.private_key).toString("base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${sig}` }),
  });
  if (!res.ok) return null;
  return ((await res.json()) as { access_token?: string }).access_token ?? null;
}

const get = (d: FormData, k: string) => String(d.get(k) ?? "").trim();

/** Appends one swatch request to the tracker. Column order matches the sheet header. */
export async function logSwatchRequest(data: FormData): Promise<void> {
  const c = credentials();
  if (!SHEET_ID || !c) return;
  try {
    const token = await accessToken(c);
    if (!token) return console.error("Swatch sheet: no access token");
    const total = get(data, "total");
    const count = total.match(/\((\d+)/)?.[1] ?? "";
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
    const name = get(data, "name") || [get(data, "firstName"), get(data, "lastName")].filter(Boolean).join(" ");
    const row = [
      date, name, get(data, "email"), get(data, "phone"), get(data, "address"), get(data, "city"), get(data, "state").toUpperCase(), get(data, "zip"),
      get(data, "swatches"), count, get(data, "notes"), "Requested", "", "", "", "", "", "", "", "", "", "", "website form",
    ];
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${encodeURIComponent(`${TAB}!A:W`)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ values: [row] }) },
    );
    if (!res.ok) console.error("Swatch sheet append failed", res.status, await res.text().catch(() => ""));
  } catch (e) {
    console.error("Swatch sheet error", e);
  }
}
