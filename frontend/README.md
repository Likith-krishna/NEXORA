# NEXORA web client

A static single-page app: plain HTML, CSS and JavaScript with no build step
and no npm dependencies. It talks to the NEXORA REST API (`docs/api.md`) for
everything it shows and does.

| File | What it is |
| --- | --- |
| `index.html` | Page shell: scroll-animated landing page and the app layout |
| `app.css` | Styles |
| `app.js` | The app: hash router, pages, and the live API layer (sign-in, loading, actions) |
| `config.js` | Optional `window.NEXORA_API_URL` override |
| `vendor/ethers.umd.min.js` | ethers 6 (same version as the backend), used to sign in with a local test wallet and to send contract transactions |
| `vendor/abi/` | CommitmentRegistry, EscrowManager and MockERC20 ABIs, copied from `blockchain/abi` |
| `frames/`, `cards/` | Landing animation frames and guided-demo card images |
| `server.mjs` | Zero-dependency static server for development |
| `scripts/build.mjs` | Copies the served files into `dist/` for the single-container image |

## Run it

```bash
# 1. PostgreSQL (any 14+ works)
docker run -d --name nexora-pg -e POSTGRES_USER=nexora -e POSTGRES_PASSWORD=nexora_local \
  -e POSTGRES_DB=nexora -p 5432:5432 postgres:16

# 2. Backend: backend/.env from backend/.env.example, with DATABASE_URL and a JWT_SECRET
npm --prefix backend ci
npm --prefix backend run prisma:deploy
npm --prefix backend run start:dev          # http://localhost:4000/api

# 3. Web client
npm --prefix frontend run dev               # http://localhost:5173

# Optional: realistic data through the API (three maintainer wallets)
npm run seed
```

The client finds the API by itself:

- served on port 5173 or 8765: `http://<same host>:4000/api`, which the
  backend's default `CORS_ORIGINS=http://localhost:5173` allows;
- served by the API (`STATIC_DIR`, the Docker image): `/api` on the same origin;
- anything else: set `window.NEXORA_API_URL` in `config.js`, and add the
  client's origin to `CORS_ORIGINS`.

## Signing in

Every page except System health needs a signed-in wallet: the client asks the
API for a one-time EIP-4361 message (`POST /auth/nonce`), the wallet signs it,
and `POST /auth/verify` returns the bearer token (kept in `localStorage`).

- **MetaMask** (any injected EIP-1193 wallet) works everywhere.
- **Local test wallets** appear only on `localhost`: throwaway keys kept in this
  browser, handy for acting as several maintainers (a submitter cannot approve
  their own migration). `npm run seed` writes its wallets to
  `scripts/.seed-wallets.json` (git-ignored).

## Pages and API routes

| Page | Routes |
| --- | --- |
| Dashboard | `GET /overview`, escrow records and events for the weekly charts |
| Projects, project | `GET/POST /projects`, `GET/PATCH/DELETE /projects/:id`, maintainers, `GET /projects/:id/risk`, repository check and ownership verification, webhook settings and secret rotation |
| Dependency graph | `GET/POST/DELETE /dependencies` |
| Commitment studio, commitment, new/edit | `GET/POST/PATCH /commitments` (with the optional token contract), `POST /commitments/validate`, activate, cancel, `GET /commitments/:id/funding`, `/audit`, `POST /commitments/expire-overdue` (admin) |
| On-chain escrow (`#onchain-<commitment id>`, from a commitment's On-chain tab) | `GET /chain/commitments/:id/registration`, `/activity`, `GET /chain/config`, `POST /chain/faucet`; wallet transactions `CommitmentRegistry.register`/`registerWithMilestones`, `activate`, `cancel`, ERC-20 `approve`, `EscrowManager.deposit`/`refund`, and `heldBalance` reads |
| Escrow ledger | `GET /escrow`, `POST /escrow/deposits` |
| Risk radar | `GET /risk/projects`, `GET /projects/:id/risk` |
| What-if simulator | `POST /simulations/incidents` |
| Event monitor, event | `GET/POST /events`, `POST /events/:id/process`, `POST /chain/events/:id/verify` |
| Migration workspace, migration | `GET /migrations`, `POST /commitments/:id/migrations`, refresh metadata, release signature |
| Maintainer review | approvals eligibility, `POST /migrations/:id/approvals` |
| Execution explorer, execution | `GET /executions`, `POST /executions/:id/retry`, release package |
| Journey, guided demo | `GET /commitments/:id/journey` and the stored records |
| Notifications | `GET /notifications`, mark read, read all |
| Chain status | `GET /chain/config`, `/chain/status`, faucet, re-verify (admin) |
| Audit log | `GET /audit?entityType&entityId` |
| System health | `GET /health`, `/health/live`, `/health/ready` (public) |
| Users & roles | `GET /users/:id` for every maintainer, submitter and approver, `PATCH /users/:id/role` (admin), role history from `GET /audit?entityType=User` |
| Profile | `GET /auth/me`, `PATCH /users/me` |

`node scripts/api-contract-check.mjs` (repository root) starts the built
backend without a database and checks that every call in `app.js` has a route.

## On-chain escrow on a local chain

```bash
cd blockchain && npm ci
npx hardhat node                                  # chain 31337 on :8545, keep it running
NEXORA_EVENT_ORACLE=<account 1> NEXORA_TOKEN_OWNER=<account 2> npm run deploy:local
```

Then set in `backend/.env` (addresses from `blockchain/deployments/localhost.json`,
keys of the matching Hardhat dev accounts) and restart the API:
`BLOCKCHAIN_ENABLED=true`, `CHAIN_ID=31337`, `CHAIN_RPC_URL` and
`CHAIN_PUBLIC_RPC_URL=http://127.0.0.1:8545`, `COMMITMENT_REGISTRY_ADDRESS`,
`ESCROW_MANAGER_ADDRESS`, `TEST_TOKEN_ADDRESS`, `CHAIN_FINALITY=1`,
`ORACLE_PRIVATE_KEY`, `FAUCET_PRIVATE_KEY` (the token owner), `RELAYER_PRIVATE_KEY`.

The sponsor opens a commitment's On-chain tab → Register on-chain. Local test
wallets sign through `CHAIN_PUBLIC_RPC_URL`; on chain 31337 the page can top up
their gas, and the faucet mints test tokens. MetaMask signs everywhere else.
When the API serves the client (`connect-src 'self'`), only MetaMask can sign,
because the browser may not call the RPC URL directly.

Admins are the wallets in `ADMIN_WALLET_ADDRESSES` (granted at sign-in) and
anyone an admin promotes on the Users & roles page.

## Content-Security-Policy

When the API serves the client it sends `style-src 'self'`, which makes the
browser skip inline `style=""` attributes (it logs a console line for each).
`app.js` re-applies them through `element.style`, which the policy allows, so
the layout is unchanged and the policy stays strict.
