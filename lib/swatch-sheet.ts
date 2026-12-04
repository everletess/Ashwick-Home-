// Logs every free-swatch request as a row in the "Ashwick Swatch Tracker" Google Sheet.
// Best effort: a failure here never blocks the customer or the studio email.

const SHEET_ID = process.env.SWATCH_SHEET_ID;
const TAB = "Swatch requests";

// Google OAuth refresh token (spreadsheets scope only) for the tracker owner's account.
async function accessToken(): Promise<string | null> {
  const id = process.env.GOOGLE_SHEETS_CLIENT_ID, secret = process.env.GOOGLE_SHEETS_CLIENT_SECRET, refresh = process.env.GOOGLE_SHEETS_REFRESH_TOKEN;
  if (!id || !secret || !refresh) return null;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }),
  });
  if (!res.ok) return null;
  return ((await res.json()) as { access_token?: string }).access_token ?? null;
}

const get = (d: FormData, k: string) => String(d.get(k) ?? "").trim();

/** Appends one swatch request to the tracker. Column order matches the sheet header. */
export async function logSwatchRequest(data: FormData): Promise<void> {
  if (!SHEET_ID) return;
  try {
    const token = await accessToken();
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
