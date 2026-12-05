# Guided demo: the Chain of Consequences in six steps

`#demo` (sidebar: **Overview → Guided demo**) walks a judge or a new user
through one recorded run of the PS-BLK-01 scenario: Library A ships a breaking
release, Project B's escrowed commitment pays for its migration, and that
confirmed payment sets off Project C's commitment.

## What it shows, and where each value comes from

The page is a view over records NEXORA already holds. It uses the journey
endpoint (`GET /commitments/:id/journey`) plus the read endpoints the app
already has. It has no data of its own and no fallback sample data.

| Step | Shows | Source |
| --- | --- | --- |
| 1. Register projects | Library A, Project B, Project C; their GitHub repositories; the dependency ranges NEXORA evaluated; whether GitHub's API found each repository and whether control was proved | journey (`event.impact`), `GET /projects/:id` |
| 2. Write a commitment | B's WHEN / IF / THEN terms, approval threshold, deadline and milestone allocation | journey, `GET /commitments/:id` |
| 3. Lock it in escrow | Deposited / released / refunded / held, token and token address, escrow contract address, network, the full hash of every confirmed deposit | journey (`funding`, `escrowRecords`), `GET /chain/config` |
| 4. An upstream event lands | Release title, previous and new version, how it arrived, verification status and detail, affected and unaffected projects | journey (`root`) |
| 5. Migrate and get approved | PR URL; "merged" only when GitHub's answer was stored; on-chain approver set; approvals against the threshold; whether each approval carries an EIP-712 release signature | journey (`migrations`, `onchain.approvers`) |
| 6. Money moves, chain reacts | Released amount and milestone, recipient, full release transaction hash, block and confirmation time, earlier failed attempts, the reaction event, C's commitment, status and `triggerByParent` transaction | journey (`executions`, `reactions`, `transactions`) |

The escrow contract address is shown only when the commitment's chain is the
chain the server is configured for. Otherwise the page says so and shows no
address.

## Honesty rules the page follows

- **A step is "Recorded" only when the records prove it.** For example,
  Step 3 needs a confirmed deposit. Step 6 needs a CONFIRMED execution with
  a transaction hash, plus C's confirmed trigger. Otherwise a step is
  "Partly recorded" or "Not reached yet", and the page says what is missing.
  The rules live in `demoModel` / `demoFacts` in `frontend/app.js`. They are
  not unit-tested in the current client.
- **Provenance labels come from the server**, never from the page:

  | Label | Meaning |
  | --- | --- |
  | GitHub-verified | Confirmed against GitHub's API |
  | GitHub · not verified yet | Claims to come from GitHub, not yet confirmed |
  | Manual entry | Entered by a person |
  | Simulated (demo) | A demonstration event, not a real release |
  | Chain reaction | Created from a release confirmed on-chain |
  | On-chain | Read from final contract logs |

- **Network labels** are "Local Hardhat · chain 31337" or "Polygon Amoy · chain
  80002", read from the commitment's recorded chain id. Nothing in this
  repository has been deployed to Polygon Amoy. A local run therefore never
  shows that label.
- **Transaction hashes are shown in full** and are the hashes NEXORA recorded.
  `npm run scenario` reads each one back from the chain and checks that it is
  a successful transaction to the right contract.
- **Read-only.** The page sends no transactions, asks for no signatures, and
  has no deposit, approve, release or retry buttons. It only issues GET
  requests. A notice at the top links to the real
  workflows: Commitment studio, Migration workspace, Maintainer review and
  Execution explorer.

## Known defects in the current web client

Found while checking a recorded run on 2026-12-05 (details and fixes in
[frontend-integration-checklist.md](frontend-integration-checklist.md)):

- Fixed on 2026-12-05: step 3 now takes the network from the commitment's
  journey node, the token from the commitment and the escrow address from
  `GET /chain/config` (only when the chain ids match); step 6 shows C's
  confirmed `triggerByParent` hash and block from the journey.
- **Step pictures** are static prototype images whose project names
  ("tinyhttp-core", "cryptkit", "nexora-app") are not the run's projects.

## Reproducing the demonstration

Prerequisites: Node 22+, PostgreSQL (this run creates and drops a scratch
database), the backend built (`npm --prefix backend run build`) and the
contracts compiled (`npm --prefix blockchain run build`).

```bash
KEEP_RUNNING=1 npm run scenario
```

It starts a Hardhat node, a local GitHub stand-in and the API (serving the
web client), performs the scenario with real wallet transactions, checks it,
and prints the guided-demo and journey URLs, for example
`http://localhost:4110/#demo?c=<C's commitment id>`. Sign in with **New test
wallet** (any wallet can read). Ctrl+C stops everything and drops the scratch
database.

### On any other deployment

Open `#demo`. The page picks the first commitment that a parent payment or an
event set off. If there are several, choose one with the **Recorded journey**
selector, or link to `#demo?c=<id>`. With no recorded journey, the
page says so and points to the workflows; it does not show sample data.

## Limits

- GitHub answers in the scripted run come from a local stand-in. NEXORA's
  real verification and PR-metadata code runs against them, but they say
  nothing about a real repository. See
  [ps-blk-01-scenario.md](ps-blk-01-scenario.md#what-is-not-proven-here).
- The pictures on the step cards are decorative images (`alt=""`). Every fact
  is in the page's HTML.
