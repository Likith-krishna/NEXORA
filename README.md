# NEXORA

[![CI](https://github.com/Likith-krishna/NEXORA/actions/workflows/ci.yml/badge.svg)](https://github.com/Likith-krishna/NEXORA/actions/workflows/ci.yml)

NEXORA is an event-driven blockchain protocol that coordinates economic
commitments between open-source projects when upstream dependency events occur.

It is built for hackathon problem **PS-BLK-01 — Chain of Consequences**: *an
event-driven economic coordination protocol that lets open-source projects
make enforceable cross-project commitments.*

## PS-BLK-01: the required scenario, step by step

Ecosystem: **Library A** (upstream) ← **Project B** (depends on A `^1.4.0`)
← **Project C** (depends on B). **Project D** depends on A `^2.0.0` and must
stay unaffected.

| # | Required step | How NEXORA does it | Code | Proof |
| --- | --- | --- | --- | --- |
| 0 | Ecosystem graph: Library A and two downstream projects | Projects and dependency edges with declared version ranges; impact is computed over direct and transitive edges, version-aware | `backend/src/modules/dependencies/` (`graph.service.ts`, `version-impact.ts`) | scenario test "registers B, C and D with their declared version ranges" |
| 1 | B creates a WHEN / IF / THEN commitment and deposits testnet funds into escrow | Structured terms (WHEN event type on an upstream; IF severity, major bump, full funding; THEN amount, token, milestones, approvals, deadline), validated by the backend, registered in `CommitmentRegistry`, funded in `EscrowManager` from B's own wallet | `commitments/commitment-rules.ts`, `CommitmentRegistry.sol`, `EscrowManager.sol` | tests 6–7, 16 |
| 2 | A simulated critical release in Library A | Either a signed GitHub `release` webhook or a **SIMULATED** event (labelled as such everywhere) | `event-adapter/`, `events/` | tests 2–4 |
| 3 | The event adapter notifies B | HMAC signature check, delivery and content dedup, verification against GitHub, impact analysis (B direct, C transitive, D unaffected), rule evaluation per commitment, on-chain trigger by the oracle | `event-adapter/event-adapter.service.ts`, `events/events.service.ts`, `blockchain/chain-relayer.service.ts` | tests 2–4, 8; invalid signature and duplicate tests |
| 4 | A contributor submits the migration PR | PR linked to the triggered commitment and milestone; GitHub metadata stored as evidence | `migrations/` | tests 9–10 |
| 5 | An authorised maintainer approves | Only **upstream** (Library A) maintainers can approve; self-approval and the sponsor are refused; approval carries an **EIP-712** release signature that `EscrowManager` verifies on-chain | `approvals/`, `blockchain/release-signatures.service.ts` | tests 12–13 |
| 6 | The smart contract releases escrow | The relayer submits the signed release; `EscrowManager` pays the milestone to B's recipient; insufficient escrow, reverts and double payment are refused | `blockchain/chain-relayer.service.ts`, `EscrowManager.sol` | tests 14–16, failed release and retry, duplicate payment |
| 7 | A second downstream commitment reacts automatically | C's commitment is registered on-chain as a **child of B's milestone 1**; once the release is final, `triggerByParent` fires it, exactly once, and the Chain Reaction Engine records a `MIGRATION_COMPLETED` event for B | `CommitmentRegistry.sol`, `chain-reaction/chain-reaction.service.ts` | tests 17–19 |

```mermaid
flowchart LR
  A[Library A<br/>v2.0.0 release] -->|signed webhook or simulated event| EA[Event adapter<br/>signature · dedup · GitHub verification]
  EA --> IA[Dependency impact<br/>B direct · C transitive · D unaffected]
  IA --> RB[B's WHEN / IF / THEN<br/>rule evaluation]
  RB -->|oracle trigger| REG[(CommitmentRegistry)]
  ESC[(EscrowManager<br/>B's deposit)] --> PAY
  RB --> PR[Contributor PR]
  PR --> AP[Library A maintainer<br/>EIP-712 approval]
  AP -->|relayer| PAY[On-chain milestone release]
  PAY -->|final block| CR[triggerByParent<br/>+ Chain Reaction Engine]
  CR --> C[Project C's commitment<br/>triggered once]
```

GitHub events are handled **off-chain** by the backend's event adapter; the
contracts never read GitHub. The oracle (a key holding only `TRIGGER_ROLE`)
brings verified events on-chain; funds move only with the approvers'
signatures.

**See it run** (local Hardhat chain, nothing deployed publicly):

```bash
npm run test:scenario        # 24-test acceptance suite (needs TEST_DATABASE_URL; see Testing)
npm run scenario             # the same scenario against a fresh local stack, 7 checked steps
KEEP_RUNNING=1 npm run scenario   # …and keep it up: open the printed guided-demo URL
```

Details: [docs/ps-blk-01-scenario.md](docs/ps-blk-01-scenario.md) ·
[docs/guided-demo.md](docs/guided-demo.md) ·
[docs/ps-blk-01-alignment-audit.md](docs/ps-blk-01-alignment-audit.md)

## The problem

Modern software is built on chains of open-source dependencies. When an
upstream project ships a breaking change, discloses a vulnerability or is
abandoned, every downstream project must migrate, usually unpaid and with no
agreement about who funds the work, who checks it, or how fast it must happen.
The cost lands on volunteer maintainers, migrations stall, and vulnerable
versions stay in production.

## How NEXORA solves it

| Need | What NEXORA does |
| --- | --- |
| Agree on funding **before** an incident | Sponsors write **WHEN / IF / THEN commitments**: *when* an upstream event of a given type and severity happens, *if* the dependency and conditions hold, *then* fund the downstream migration |
| Know who is exposed | A **dependency graph** and an explainable **Risk Radar** (five weighted factors with evidence) |
| Plan for incidents | A read-only **What-If Simulator** shows which projects and commitments an incident would hit, including chain reactions, and the funding gaps |
| Trust the trigger | Events are **verified against GitHub** (published release, advisory, archived repo) before the on-chain oracle triggers anything |
| Pay only for verified work | Downstream maintainers submit the migration PR as evidence; independent upstream maintainers approve with **EIP-712 signatures** checked on-chain |
| Pay fairly for long migrations | **Milestone escrow**: a reward split into 1–10 milestones, each with its own allocation, deadline and approval threshold, paid or refunded independently |
| Keep funds safe | ERC-20 **escrow contracts**: nobody, including NEXORA, can move funds without the approvers' signatures; unearned allocations return to the sponsor after the deadline |
| Propagate fixes | **Chain reactions**: a completed migration (or milestone) can automatically trigger the next commitment downstream |

## Status

Everything above is implemented and tested end to end against a **local
Hardhat chain**: PostgreSQL data model, REST API, web client with MetaMask
sign-in, Solidity contracts with milestone escrow, the chain listener (final
blocks only, idempotent), the GitHub verifying oracle and relayer, signed
GitHub webhooks, repository verification, the PS-BLK-01 Library A → Project B
→ Project C scenario and a read-only guided demo at `/demo`.

- **Not yet deployed to Polygon Amoy**; no Amoy transaction has been verified
  (see [docs/amoy-deployment.md](docs/amoy-deployment.md)). On-chain features
  are off unless `BLOCKCHAIN_ENABLED=true` (see
  [docs/blockchain-integration.md](docs/blockchain-integration.md)).
- **Not publicly deployed.** The Cloud Run deployment is prepared and tested
  as a local container only ([docs/cloud-run.md](docs/cloud-run.md)); there is
  no public URL yet.
- A pre-deployment security audit and its open risks are in
  [docs/security.md](docs/security.md).

## Quick start for reviewers

```bash
npm install && npm run install:all && npm run env:init
npm run db:deploy      # needs DATABASE_URL and JWT_SECRET in backend/.env
npm run dev            # http://localhost:5173
```

Sign in with MetaMask (a signature only, no gas), register two projects, add
a dependency, create a commitment in **Commitment Studio**, then explore the
**Dependency graph**, **Risk Radar** and **What-If Simulator**.

## Accessibility

The original React client targeted **WCAG 2.2 AA** and shipped an axe-core
suite (`frontend/e2e/a11y.mjs`, removed with that client). The current static
client keeps semantic landmarks, labelled controls and keyboard-reachable rows,
but has not been re-audited. The previous checks were:

- **axe-core** with the WCAG 2.0/2.1/2.2 A and AA rule sets: 25 screens and
  states — sign-in, dashboard, projects, project detail, dependency graph,
  commitments, Commitment Studio, commitment detail (milestones, escrow,
  audit trail), draft editor, risk radar, simulator, events, event detail,
  migrations, migration detail, maintainer review, executions, execution
  detail, notifications, 404, the guided demo (with and without a triggered
  commitment), the register dialog, a confirmation dialog and the account
  menu. Four of them are audited again at 200% zoom.
- **Keyboard, screen-reader and CSP checks** (40 in total): skip link moves focus
  to the main content; dialogs are named, take focus, never let Tab reach the
  page behind them, close on Escape and return focus to their opener; the
  account menu is a disclosure that closes on Escape and returns focus; form
  validation marks fields `aria-invalid`, ties the message with
  `aria-describedby`, exposes required fields and moves focus to the first
  error; server errors are announced as alerts; focus is visible on every
  focusable element of the busiest screen; against the production container,
  no screen triggers a Content-Security-Policy violation.
- **Graph alternative**: the dependency graph has a table of every edge with
  a "Details" button, and canvas nodes and edges can be selected with Tab and
  Enter.
- **200% zoom** (720×450 CSS pixels): no screen scrolls horizontally and the
  navigation opens from the keyboard.
- **Wallet transactions** are announced through one persistent live region
  per transaction (unit-tested in `TxStatus.test.tsx`); failures are alerts.
- Colour: text tokens meet 4.5:1 contrast; links in text are underlined;
  status is never shown by colour alone (always an icon or label).

Not covered by automation: real screen-reader runs (NVDA, VoiceOver) and
400% zoom (320 CSS pixels).

## Testing

| Suite | Count | Runs against |
| --- | --- | --- |
| Contracts (`blockchain/`) | 80 | Hardhat network: security negatives, replay, reentrancy, milestone accounting invariant |
| Backend unit | 147 | Mocked Prisma, provider and GitHub (no network) |
| Backend e2e | 124 | Real PostgreSQL and real Hardhat nodes (no mocked chain) |
| ↳ of which PS-BLK-01 (`npm run test:scenario`) | 24 | Library A → B → C on a Hardhat node, with every negative path |
| Scenario runner (`npm run scenario`) | 7 steps | A fresh local stack (chain, API, web client); hashes read back from the chain |
| Web client (`npm run test:frontend`) | syntax and file checks | `node --check`, referenced files exist |

Backend e2e tests need a disposable PostgreSQL database whose name contains
`test`:

```bash
TEST_DATABASE_URL=postgresql://<user>:<password>@localhost:5432/nexora_test?schema=public npm run test:scenario
```

Coverage (no thresholds are enforced):

```bash
npm --prefix blockchain run coverage   # Hardhat 3 built-in coverage of the contracts
npm --prefix backend run test:cov      # unit tests only, over every file in backend/src
# unit + e2e merged (needs TEST_DATABASE_URL, like the e2e suites):
TEST_DATABASE_URL=postgresql://<user>:<password>@localhost:5432/nexora_test npm --prefix backend run test:cov:all
```

Measured on 2026-12-05:

| Scope | Lines | Statements | Branches | Functions |
| --- | --- | --- | --- | --- |
| Contracts (`blockchain/contracts`) | 99.15% | 99.30% | — | — |
| Backend, unit + e2e merged (`test:cov:all`, 271 tests) | 87.2% | 85.7% | 74.2% | 90.8% |
| Backend, unit only (`test:cov`, every file counted) | 21.6% | 22.0% | 28.2% | 22.6% |

The unit-only figure counts every source file, including the services that
only the e2e suites exercise against a real database and chain.

CI (`.github/workflows/ci.yml`) runs the contract tests, backend lint,
typecheck, unit and e2e tests against a throwaway PostgreSQL 16 service,
and the web-client checks and API contract check, on every push and pull
request. It has no deploy steps and uses no secrets.

The React client's own suites (component tests, Playwright workflows, axe)
were removed with that client and are not part of this repository.

## Stack

| Area | Technology |
| --- | --- |
| Backend | NestJS 12 (ESM), REST, Vitest |
| Database | PostgreSQL, Prisma 7 (`@prisma/adapter-pg`) |
| Blockchain | Solidity 0.8.28, OpenZeppelin Contracts 5, Hardhat 3 + Ignition, ethers v6, mocha/chai |
| Network | Local Hardhat (tested); Polygon Amoy (chain id 80002) is the target, not yet deployed |
| Web client | Static HTML/CSS/JavaScript, no build step; MetaMask (EIP-1193) or local test wallets via ethers 6 |

## Repository layout

```
frontend/     static web client    → frontend/README.md
backend/      NestJS API + Prisma  → backend/README.md
blockchain/   Hardhat project      → blockchain/README.md
docs/         architecture, API, data model, PS-BLK-01 scenario, audit, …
scripts/      init-env, seed-demo, scenario-ps-blk-01, api-contract-check
```

Each package is self-contained (own `package.json`, lockfile, `.env.example`,
tests). The root `package.json` only orchestrates them.

## Prerequisites

- Node.js **22+** and npm 10+ (`.nvmrc` pins 22)
- PostgreSQL 14+ — only needed for database work; the API boots without it
- MetaMask (or another EIP-1193 browser wallet) to sign in to the web client
- Network access to `registry.npmjs.org` and, for Hardhat, `binaries.soliditylang.org`
  (the Solidity compiler is downloaded on first build)

## Setup

```bash
git clone <repository-url> nexora && cd nexora
npm install            # root tooling (concurrently)
npm run install:all    # backend (runs prisma generate), blockchain; the web client has no dependencies
npm run env:init       # create local .env files from the templates
```

### PostgreSQL

Create a database and user with your own credentials, then set `DATABASE_URL`
in `backend/.env`:

```
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/<database>?schema=public
```

If you use Docker, one option is (choose your own password):

```bash
docker run --name nexora-postgres -e POSTGRES_USER=nexora -e POSTGRES_PASSWORD=<choose-a-password> -e POSTGRES_DB=nexora -p 5432:5432 -d postgres:16
```

Apply the migrations and check connectivity:

```bash
npm run db:deploy
```

Then start the API and open `http://localhost:4000/api/health`. Also set
`JWT_SECRET` in `backend/.env` — the API refuses to start without it.

For the backend e2e tests create a second, disposable database whose name
contains `test` and set `TEST_DATABASE_URL` (see `backend/README.md`).

## Running

```bash
npm run dev            # backend (http://localhost:4000/api) + frontend (http://localhost:5173)
npm run dev:frontend   # frontend only
npm run dev:backend    # backend only
npm run chain:node     # local Hardhat JSON-RPC node (http://127.0.0.1:8545)
```

The web client calls the API on port 4000 directly. Open
**http://localhost:5173**: sign-in is only accepted from origins listed in the
backend's `CORS_ORIGINS` (the default allows it). `npm run seed` fills an empty
database through the API with three maintainer wallets, projects, a triggered
and approved commitment, events and a migration PR. See `frontend/README.md`.

## Root scripts

| Script | Runs |
| --- | --- |
| `install:all` | `npm install` in each package |
| `env:init` | Copies `.env.example` templates to local env files (never overwrites) |
| `dev`, `dev:frontend`, `dev:backend` | Dev servers |
| `chain:node` | Hardhat node |
| `build` (`build:frontend`, `build:backend`, `build:contracts`) | Production builds / compile (the web client is copied to `frontend/dist`) |
| `seed` | Seeds an empty local database through the API (`scripts/seed-demo.mjs`) |
| `scenario` | Runs the PS-BLK-01 Library A → B → C scenario on a fresh local stack (`scripts/scenario-ps-blk-01.mjs`) |
| `test:scenario` | Runs only the 24-test PS-BLK-01 acceptance suite (backend e2e) |
| `api:contract` | Checks every web-client API call against the backend's routes |
| `test` (`test:frontend`, `test:backend`, `test:contracts`) | Web client syntax and file checks, backend unit + e2e, Hardhat tests |
| `lint`, `typecheck` | Oxlint / TypeScript across packages |
| `db:generate`, `db:validate`, `db:migrate`, `db:deploy`, `db:studio` | Prisma commands (backend) |

## Environment variables

Documented in [docs/environment.md](docs/environment.md). Templates:
`backend/.env.example`, `blockchain/.env.example` (the web client needs none; see `frontend/config.js`).
Local env files are git-ignored. Never commit credentials; use the Hardhat
keystore for private keys.

## Documentation

- [Architecture](docs/architecture.md) — packages, modules, core business flow
- [REST API](docs/api.md) — every endpoint with access rules
- [Data model](docs/data-model.md) — Prisma models and constraints
- [Environment](docs/environment.md) — every variable, per package
- [Design system](docs/design-system.md) — tokens, components, layout
- [PS-BLK-01 scenario](docs/ps-blk-01-scenario.md) — Library A → Project B → Project C on a local chain: each step, each negative path, how to run it
- [PS-BLK-01 alignment audit](docs/ps-blk-01-alignment-audit.md) — requirement matrix, what is verified, what is not
- [Frontend integration checklist](docs/frontend-integration-checklist.md) — what the web client must show per stage, known defects
- [Guided demo](docs/guided-demo.md) — the read-only six-step walkthrough at `#demo`, where each value comes from, and how to reproduce it
- [GitHub event adapter](docs/event-adapter.md) — signed webhooks, simulated events, version-aware impact
- [Repository verification](docs/repository-verification.md) — exists / accessible / controlled, and the evidence for each
- [Blockchain integration](docs/blockchain-integration.md) — contract events, approval signatures, listener, oracle/relayer, wallet flows
- [Wallet integration](docs/wallet.md) — MetaMask setup, button states, sign-in flow, transaction lifecycle and errors, configuring a testnet deployment
- [Security](docs/security.md) — pre-deployment audit: findings, fixes, open risks
- [Cloud Run deployment](docs/cloud-run.md) — prepared, not deployed: architecture, Cloud SQL, Secret Manager, exact commands, migration job, cost estimate, risks
- [Polygon Amoy runbook](docs/amoy-deployment.md) — deployment, verification and the real testnet workflow (not yet executed)
