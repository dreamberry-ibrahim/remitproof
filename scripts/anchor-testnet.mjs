// Anchor a RemitProof fingerprint on Stellar TESTNET (free, friendbot-funded).
// Usage (parent/browser step — needs network + the SDK):
//   npm install            # installs @stellar/stellar-sdk (declared in package.json)
//   STELLAR_SECRET=S... node scripts/anchor-testnet.mjs
// The secret is read from the environment only. NEVER commit it.
// If STELLAR_SECRET is unset, a fresh testnet keypair is generated and funded
// via friendbot, and its public key is printed (save the secret yourself).
import { fingerprint, anchorPayload } from "../src/proof.mjs";

const record = {
  sender: "Ibrahim (Al Lith)", receiver: "Family (Chattogram)", amount: "500.00",
  currency: "SAR", corridor: "SA->BD", date: "2026-12-20", reference: "DEMO-001",
};

let StellarSdk;
try { StellarSdk = await import("@stellar/stellar-sdk"); }
catch { console.error("Run `npm install` first (needs network)."); process.exit(1); }

const server = new StellarSdk.Horizon.Server("https://horizon-testnet.stellar.org");
let keypair;
if (process.env.STELLAR_SECRET) {
  keypair = StellarSdk.Keypair.fromSecret(process.env.STELLAR_SECRET);
} else {
  keypair = StellarSdk.Keypair.random();
  console.log("New testnet public key:", keypair.publicKey());
  console.log("Funding via friendbot… (secret NOT printed — rerun with STELLAR_SECRET to reuse an account)");
  const r = await fetch(`https://friendbot.stellar.org?addr=${keypair.publicKey()}`);
  if (!r.ok) throw new Error(`friendbot ${r.status}`);
}
const account = await server.loadAccount(keypair.publicKey());
const { key, value } = anchorPayload(await fingerprint(record));
const tx = new StellarSdk.TransactionBuilder(account, {
  fee: StellarSdk.BASE_FEE, networkPassphrase: StellarSdk.Networks.TESTNET,
}).addOperation(StellarSdk.Operation.manageData({ name: key, value }))
  .setTimeout(60).build();
tx.sign(keypair);
const result = await server.submitTransaction(tx);
console.log("Anchored. Account:", keypair.publicKey());
console.log("Tx hash (put this in the DoraHacks submission):", result.hash);
console.log("Explorer:", `https://stellar.expert/explorer/testnet/tx/${result.hash}`);
