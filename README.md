# RemitProof — verifiable remittance receipts on Stellar

**Who it's for:** expat workers (e.g. Saudi Arabia → Bangladesh corridor) who send money
home and have only a paper slip to prove it, and the families/employers/banks who need
to verify those payments later.

**What it does:** fingerprints a remittance record with SHA-256 and anchors the
fingerprint on Stellar (testnet or mainnet) via a `manageData` entry. Anyone can
recompute the fingerprint and compare it with the on-chain value — change one digit
of the amount and verification fails. No personal data goes on-chain, only the hash.

## Run it
```bash
npm test                 # zero-dependency core tests
npx serve .              # or open index.html via any static server
npm install              # only needed for the on-chain anchor script
npm run anchor           # creates/funds a testnet account (friendbot, free)
                         # and anchors the demo record; prints the tx hash
# reuse an account:  STELLAR_SECRET=S... npm run anchor
```

## Status / honesty box
- Core fingerprint + verify + Horizon lookup: **working, tested** (`test/proof.test.mjs`).
- On-chain anchor: **done on Stellar testnet** (2026-12-14).
  - Account: `GDGFG6ZGUBEN3SFXLBQN7O3PLLECME5UZ2GOTE7YYMFBS7D6RT3X3556`
  - Anchor tx: `82e0b232a5ad573c6621db79fc517159c3504e21b16ab022ec6682c924b676f7`
  - Explorer: https://stellar.expert/explorer/testnet/tx/82e0b232a5ad573c6621db79fc517159c3504e21b16ab022ec6682c924b676f7
  - The account's `remitproof` data entry holds the demo record fingerprint
    `47338dc3a6f1b513317496185fc566d6ce4f328a3a53b7bbb484875617f2dd79`,
    which `npm test` recomputes locally — compare the two to verify.
- Network used: **testnet** (no mainnet funds).
- Wallet signing in-browser (Freighter) and mainnet mode: roadmap, not built yet.

## Why Stellar
Sub-cent fees and 5-second finality make anchoring every receipt realistic;
`manageData`'s 64-byte value fits a hex SHA-256 exactly.

MIT licensed.
