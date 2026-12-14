// Shared helpers for the Claude endpoints: Firebase sign-in check and the Claude API call.
const crypto = require("crypto");

const PROJECT_ID = "macro-tracker-53023";
// Only these Firebase users (Joseph and Laura) may use the Claude features.
const ALLOWED_UIDS = ["Zb0aByrvCMSlff0JjCU2Lz6nz1P2", "24kDTnnhMKQc6IBeABBL0BO3eBc2"];
const CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let certCache = { at: 0, certs: null };
async function getCerts() {
  if (certCache.certs && Date.now() - certCache.at < 3600 * 1000) return certCache.certs;
  const r = await fetch(CERTS_URL);
  if (!r.ok) throw new Error("Could not load Google sign-in keys");
  certCache = { at: Date.now(), certs: await r.json() };
  return certCache.certs;
}

const b64url = (s) => Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");

// Verifies a Firebase ID token and returns its user id, or throws.
async function verifyUser(req) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  const parts = token.split(".");
  if (parts.length !== 3) throw Object.assign(new Error("Sign in to use Claude"), { status: 401 });
  const header = JSON.parse(b64url(parts[0]).toString("utf8"));
  const payload = JSON.parse(b64url(parts[1]).toString("utf8"));
  const certs = await getCerts();
  const cert = certs[header.kid];
  if (header.alg !== "RS256" || !cert) throw Object.assign(new Error("Bad sign-in token"), { status: 401 });
  const ok = crypto.createVerify("RSA-SHA256").update(parts[0] + "." + parts[1]).verify(cert, b64url(parts[2]));
  const now = Math.floor(Date.now() / 1000);
  if (
    !ok ||
    payload.aud !== PROJECT_ID ||
    payload.iss !== "https://securetoken.google.com/" + PROJECT_ID ||
    !payload.sub ||
    payload.exp < now ||
    payload.iat > now + 300
  )
    throw Object.assign(new Error("Sign-in expired, try again"), { status: 401 });
  if (!ALLOWED_UIDS.includes(payload.sub)) throw Object.assign(new Error("Claude isn't turned on for this account"), { status: 403 });
  return payload.sub;
}

// Calls the Claude Messages API and returns the response JSON.
async function claude(body) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw Object.assign(new Error("Claude isn't set up yet (missing API key)"), { status: 500 });
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error("Claude API error", r.status, JSON.stringify(data).slice(0, 500));
    throw Object.assign(new Error(r.status === 429 ? "Claude is busy, try again in a minute" : "Claude couldn't answer right now"), { status: 502 });
  }
  return data;
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try {
    return JSON.parse(req.body || "{}");
  } catch (e) {
    return {};
  }
}

// Wraps a handler with POST-only, sign-in check and error replies.
function handler(fn) {
  return async (req, res) => {
    if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
    try {
      const uid = await verifyUser(req);
      const out = await fn(readBody(req), uid);
      res.status(200).json(out);
    } catch (e) {
      if (!e.status) console.error(e);
      res.status(e.status || 500).json({ error: e.message || "Something went wrong" });
    }
  };
}

const clip = (v, n) => (typeof v === "string" ? v.slice(0, n) : JSON.stringify(v || {}).slice(0, n));

module.exports = { handler, claude, clip, verifyUser };
