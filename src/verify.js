// Phone check by a one-time code sent to the customer's WhatsApp (Meta WhatsApp Business Cloud API).
// Nothing is sent until the Worker has both secrets WA_TOKEN and WA_PHONE_ID (set by the shop after
// Meta approves its number and the code template). Until then signup works as before, without a code.

export const CODE_MINUTES = 10;   // a code works for 10 minutes
export const CODE_TRIES = 5;      // 5 wrong tries and the code is gone
const GRAPH = "https://graph.facebook.com/v21.0";

export const verifyOn = env => !!(env.WA_TOKEN && env.WA_PHONE_ID);

/* Codes go only to country codes on this list (Meta charges per message by the receiver's country,
   and open lists get abused to run up the bill). Default: Oman only. env.WA_COUNTRIES="968,971,98" adds more. */
export function codeCountryOk(env, phone) {
  const list = String(env.WA_COUNTRIES || "968").split(",").map(s => s.trim()).filter(s => /^\d{1,4}$/.test(s));
  return list.some(cc => phone.startsWith(cc));
}

export function newCode() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, "0");
}
// the code is never stored, only this hash (with the phone and purpose mixed in)
export async function codeHash(phone, purpose, code) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${purpose}:${phone}:${code}`));
  return btoa(String.fromCharCode(...new Uint8Array(d)));
}

/* Sends the code with the approved "authentication" template (copy-code button).
   env.WA_TEMPLATE = template name (default zad_code); env.WA_LANG = its language code (default ar). */
export async function sendWhatsAppCode(env, phone, code, fetchImpl = fetch) {
  const body = {
    messaging_product: "whatsapp",
    to: phone,
    type: "template",
    template: {
      name: env.WA_TEMPLATE || "zad_code",
      language: { code: env.WA_LANG || "ar" },
      components: [
        { type: "body", parameters: [{ type: "text", text: code }] },
        { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: code }] },
      ],
    },
  };
  const r = await fetchImpl(`${GRAPH}/${encodeURIComponent(env.WA_PHONE_ID)}/messages`, {
    method: "POST",
    headers: { authorization: `Bearer ${env.WA_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.ok;
}

/* Saves a new code for (phone, purpose) and sends it. Returns { ok } or { error, status }. */
export async function startCode(env, DB, phone, purpose, fetchImpl) {
  if (!verifyOn(env)) return { error: "verify_off", status: 503 };
  // at most one code a minute per number (older codes are replaced)
  const last = await DB.prepare("SELECT 1 x FROM codes WHERE phone=? AND purpose=? AND created_at>datetime('now','-1 minute')").bind(phone, purpose).first();
  if (last) return { error: "code_wait", status: 429 };
  const code = newCode();
  await DB.prepare("INSERT INTO codes (phone,purpose,hash,expires_at,tries,created_at) VALUES (?,?,?,datetime('now',?),0,datetime('now')) ON CONFLICT(phone,purpose) DO UPDATE SET hash=excluded.hash, expires_at=excluded.expires_at, tries=0, created_at=excluded.created_at")
    .bind(phone, purpose, await codeHash(phone, purpose, code), `+${CODE_MINUTES} minutes`).run();
  let sent = false;
  try { sent = await sendWhatsAppCode(env, phone, code, fetchImpl); } catch { sent = false; }
  if (!sent) {
    await DB.prepare("DELETE FROM codes WHERE phone=? AND purpose=?").bind(phone, purpose).run();
    return { error: "code_not_sent", status: 502 };
  }
  return { ok: true };
}

/* true when the code is right; a right code is used up, a wrong one counts as a try */
export async function checkCode(DB, phone, purpose, code) {
  const c = String(code || "").replace(/\D/g, "");
  if (c.length !== 6) return false;
  const row = await DB.prepare("SELECT hash, tries FROM codes WHERE phone=? AND purpose=? AND expires_at>datetime('now')").bind(phone, purpose).first();
  if (!row || row.tries >= CODE_TRIES) return false;
  const h = await codeHash(phone, purpose, c);
  let diff = h.length ^ row.hash.length;
  for (let i = 0; i < Math.min(h.length, row.hash.length); i++) diff |= h.charCodeAt(i) ^ row.hash.charCodeAt(i);
  if (diff !== 0) {
    await DB.prepare("UPDATE codes SET tries=tries+1 WHERE phone=? AND purpose=?").bind(phone, purpose).run();
    return false;
  }
  await DB.prepare("DELETE FROM codes WHERE phone=? AND purpose=?").bind(phone, purpose).run();
  return true;
}
