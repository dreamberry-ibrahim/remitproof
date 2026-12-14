import assert from "node:assert";
import { canonicalRecord, fingerprint, anchorPayload, verify, fetchAnchor } from "../src/proof.mjs";

const rec = { sender: "Ibrahim (Al Lith)", receiver: "Family (Chattogram)", amount: "500.00", currency: "SAR", corridor: "SA->BD", date: "2026-12-20", reference: "DEMO-001" };

// Deterministic regardless of key order
const shuffled = Object.fromEntries(Object.entries(rec).reverse());
assert.equal(canonicalRecord(rec), canonicalRecord(shuffled));

const fp = await fingerprint(rec);
assert.match(fp, /^[0-9a-f]{64}$/);
assert.equal(await fingerprint(rec), fp, "stable fingerprint");
assert.equal(await verify(rec, fp), true);
assert.equal(await verify({ ...rec, amount: "501.00" }, fp), false, "tampered amount must fail");
assert.deepEqual(anchorPayload(fp), { key: "remitproof", value: fp });
assert.throws(() => canonicalRecord({ ...rec, amount: "-5" }), /positive/);
assert.throws(() => canonicalRecord({ ...rec, receiver: " " }), /missing/);

// Horizon decoding with a stubbed fetch (no network in tests)
const stub = async () => ({ ok: true, json: async () => ({ data: { remitproof: btoa(fp) } }) });
assert.equal(await fetchAnchor("GTEST", "testnet", stub), fp);

console.log("ALL TESTS PASSED", fp);
