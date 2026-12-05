# Frontend integration checklist (PS-BLK-01)

For whoever builds or replaces the web client. The backend already implements
and tests every PS-BLK-01 step (24-test acceptance suite, `npm run
test:scenario`). What a judge sees depends on the frontend showing it. This
list is written against the current static client (`frontend/app.js`) as of
2026-12-05; nothing in the frontend was changed to produce it.

## How to check your frontend against real data

```bash
KEEP_RUNNING=1 npm run scenario
```

This builds `frontend/dist`, starts a fresh local stack (Hardhat chain, API
with listener, oracle and relayer, GitHub stand-in) with the API serving the
client on one origin, runs Library A → B → C with real transactions, and
prints the guided-demo and journey URLs. Sign in with **New test wallet**.
Every value the pages show should match the hashes it prints.

To try a different client, build it into `frontend/dist` (the script runs
`frontend/scripts/build.mjs`, which copies `index.html`, `app.css`, `app.js`,
`config.js`, `vendor/`, `frames/`, `cards/`). The API serves it with a strict
CSP: same-origin scripts and styles only, no inline `<script>`, no third-party
`connect-src` (so the browser cannot call a chain RPC directly; MetaMask can).

## Defects found in the current client

Items 1–2 were fixed in `app.js` (`applyJ`, `NETOF`, `demoCid`): the demo and journey pages now read the network and `triggerByParent` from the journey API and the escrow address from `GET /chain/config`.

| # | Severity | Where | What is wrong | Fix |
| --- | --- | --- | --- | --- |
| 1 | **Fixed 2026-12-05** (was High: fabricated chain data) | `app.js` line 491: `NET='Polygon Amoy · chain 80002'`, `TOKEN='0x51b9…c6e0'`, `ESCROW='0x8f02…14ad'`; used by demo step 3 (`demoFacts`, line 558) | The guided demo's escrow step shows a fixed token address, escrow address and "Polygon Amoy" for every run. On a local run all three are wrong | Take the network from the commitment's `onchainChainId` and `GET /chain/config` (`chainName`, `chainId`), the escrow address from `config.contracts.EscrowManager` (only when the chain ids match), the token from the commitment's `tokenAddress` / journey `funding` |
| 2 | **Fixed 2026-12-05** (was High: hid the chain reaction's proof) | demo step 6 (`demoFacts`), `ch.tbp` | "triggerByParent —" is blank although the backend returns the confirmed transaction | Read it from `GET /commitments/:childId/journey`: the child node's `transactions[]` entry with `kind === 'TRIGGER_BY_PARENT'` and `status === 'CONFIRMED'` (`txHash`, `blockNumber`). The live mapper sets `tbp: null` and never fills it |
| 3 | Medium: misleading pictures | `frontend/cards/s1.webp` … `s6.webp` | Step images show prototype projects ("tinyhttp-core", "cryptkit", "nexora-app") next to the run's real projects | Remove them, or replace with neutral illustrations without project names |
| 4 | Medium | `app.js` lines 253, 382, 604 | Fixed "Polygon Amoy" text: commitment On-chain tab placeholder, the faucet card ("Get mUSDC on Polygon Amoy"), the sign-in note | Use `chainName` from `GET /chain/config` |
| 5 | Medium | `app.js` prototype data (`P`, `D`, `C`, `E`, `PR`, `X`, `ES` initial arrays, line ~56 onward) and the landing's "How it works" copy (line ~400: "EscrowManager on Polygon Amoy", `deposit(id, 4000)`) | The live layer replaces the arrays after loading, but the sample records and fake hashes are still in the shipped code, and the landing describes a deployment that does not exist | Delete the sample data; make the landing copy describe the local / target network honestly |
| 6 | Medium: demo gap | Migration page "Sign release" | EIP-712 release signing works only with MetaMask; with local test wallets the approver cannot sign from the UI, so a local demo cannot complete step 5 in the browser | Sign `typedData` from `GET /chain/migrations/:id/release-approval` with the local wallet (`wallet.signTypedData(domain, types, message)`), as the On-chain escrow page already does for transactions |
| 7 | Low | `index.html` | Google Fonts are blocked by the API's CSP (`font-src 'self'`); the system fallback is used | Self-host the fonts under `frontend/` |
| 8 | Low: security | `api()` stores the JWT in `localStorage` | Readable by any injected script until it expires, across tabs | Prefer `sessionStorage` (the previous client did), or document the trade-off |

## What each PS-BLK-01 stage needs on screen

The guided demo should show, for every stage: what happened, why, which
component handled it, ids, evidence (hashes, URLs), status, and provenance
(real / simulated / local). All of it is in `GET /commitments/:id/journey`
plus the endpoints below.

| Stage | Must show | API |
| --- | --- | --- |
| 1. Ecosystem | Library A, B, C (and an unaffected D); each edge with its version range; repository found and control proved | `GET /projects/:id`, `GET /dependencies`, journey `event.impact` |
| 2. Commitment | WHEN (upstream, event type), IF (severity, major bump, full funding, approvals, deadline), THEN (amount, token, recipient, milestones); on-chain id and registration tx | `GET /commitments/:id`, journey node `onchain` |
| 3. Escrow | Deposited / released / refunded / held, the invariant, token and escrow address, **network from data**, deposit hashes | `GET /commitments/:id/funding`, `GET /chain/config`, journey `funding`, `escrowRecords` |
| 4. Upstream event | Release, version change, how it arrived (signed webhook / simulated / manual), verification, affected (direct, transitive) and unaffected projects with reasons | journey `root` (event, `impact`), `GET /events/:id` |
| 5. Migration | PR URL and stored GitHub metadata, approver set (upstream maintainers), approvals vs threshold, EIP-712 signature present | journey `migrations`, `onchain.approvers`; `GET /migrations/:id/approvals/eligibility` |
| 6. Chain reaction | Release amount, milestone, recipient, release tx, block, failed attempts; the reaction event; C's commitment, its status and **`triggerByParent` tx** | journey `executions[].reactions[].commitments[].transactions` |

Rules the backend already follows and the UI must not break:

- Show a step as recorded only when the records prove it; say what is missing otherwise.
- Never show a transaction hash, address or network that did not come from the API or the chain.
- Label simulated events as simulated, and the local chain as local.

## API coverage

`node scripts/api-contract-check.mjs` checks that every API call the client
makes has a backend route (81 / 81 on 2026-12-05). Run it against the new client.
