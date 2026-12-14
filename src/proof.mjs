// RemitProof core — zero dependencies, runs in Node 18+ and browsers.
// A proof record binds remittance details to a SHA-256 fingerprint that can
// be anchored on Stellar testnet (manageData / memo) and re-verified by anyone.

export function canonicalRecord({ sender, receiver, amount, currency, corridor, date, reference }) {
  const fields = { sender, receiver, amount: String(amount), currency, corridor, date, reference };
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null || String(v).trim() === "") throw new Error(`missing field: ${k}`);
  }
  if (!/^\d+(\.\d{1,2})?$/.test(fields.amount) || Number(fields.amount) <= 0) throw new Error("amount must be a positive number");
  // Sorted keys => same input always produces the same fingerprint.
  return JSON.stringify(Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, String(v).trim()]).sort()));
}

export async function fingerprint(record) {
  const bytes = new TextEncoder().encode(canonicalRecord(record));
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Stellar manageData values are capped at 64 bytes; a hex SHA-256 is exactly 64.
export function anchorPayload(fp) {
  if (!/^[0-9a-f]{64}$/.test(fp)) throw new Error("fingerprint must be 64 hex chars");
  return { key: "remitproof", value: fp };
}

export async function verify(record, expectedFingerprint) {
  return (await fingerprint(record)) === expectedFingerprint.toLowerCase();
}

// Public Horizon lookup (no key needed) — judges can check the anchor themselves.
export async function fetchAnchor(accountId, network = "testnet", fetchFn = fetch) {
  const host = network === "mainnet" ? "https://horizon.stellar.org" : "https://horizon-testnet.stellar.org";
  const res = await fetchFn(`${host}/accounts/${accountId}`);
  if (!res.ok) throw new Error(`Horizon ${res.status} for account ${accountId}`);
  const acct = await res.json();
  const raw = acct.data?.remitproof;
  return raw ? atob(raw) : null; // Horizon returns data values base64-encoded
}
