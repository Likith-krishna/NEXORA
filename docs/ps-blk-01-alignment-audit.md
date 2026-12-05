# PS-BLK-01 alignment audit (stages 1–3)

Audit of this repository (`F:\Nexora`, commit `1e06aa8`) against **PS-BLK-01 —
Chain of Consequences**. Every "verified" below was run in this audit on
2026-12-05; nothing is marked verified because a file exists.

## Test runs in this audit

| Suite | Command | Result |
| --- | --- | --- |
| Backend unit | `npm --prefix backend test` | 104 / 104 passed |
| Contracts (Hardhat) | `npm --prefix blockchain test` | 80 / 80 passed (78 mocha, 2 solidity) |
| Backend e2e, all | `TEST_DATABASE_URL=…/nexora_test npm --prefix backend run test:e2e` | 124 / 124 passed, 10 files |
| PS-BLK-01 scenario only | same, `test/ps-blk-01-scenario.e2e-spec.ts --reporter=verbose` | **24 / 24 passed**, real Hardhat node, real contracts |

Before this audit the e2e suites **could not run on Windows**: the test
harness started `npx` without a shell and stopped Hardhat with a Unix process
group signal. Fixed in `backend/test/global-setup.ts` and
`backend/test/chain-helpers.ts` (no assertion changed). On Linux/macOS they
were already runnable, but only with `TEST_DATABASE_URL` set; without it the
suites are **skipped**, silently from an evaluator's point of view.

## Requirement-to-implementation matrix

Legend: **FV** fully implemented and verified · **ND** implemented but not
clearly demonstrated · **PI** partially implemented · **NI** not implemented ·
**NV** not verified.

| # | Official requirement | Implementation (file → function) | Verified in this audit | Missing functionality or evidence | Improvement | Status |
| --- | --- | --- | --- | --- | --- | --- |
| G1 | Ecosystem graph: Library A upstream, B and C downstream | `dependencies/dependencies.service.ts`, `graph.service.ts`; `Dependency.versionRange` | Scenario test "registers B, C and D with their declared version ranges" | The running dev data has no A → B → C chain; seed uses unrelated pairs | Scenario runner that builds A → B → C in the dev stack (P2) | ND |
| G2 | Direct and transitive impact, affected vs unaffected | `events/events.service.ts` (impact walk), `dependencies/version-impact.ts → assessVersionImpact` | Test "2–4 … finds the affected projects": B direct, C transitive, D (on A 2.x) unaffected | Shown in Event page impact table only when such an event exists | P2 data; README mapping (P1) | ND |
| W1 | WHEN / IF / THEN commitment, executable | `commitments/commitments.dto.ts` (trigger, conditions, action, milestones); `commitment-rules.ts → evaluateCommitment, validateCommitmentTerms` | Test "6. B creates a WHEN/IF/THEN commitment…"; unit tests on rules | — (structured terms, per-condition pass/fail, not free text) | Explain the rule engine in README (P1) | FV |
| E1 | B deposits testnet funds into escrow | `blockchain/contracts/EscrowManager.sol → deposit`; listener `chain-event-handlers.service.ts`; UI `#onchain-<id>` | Tests "7. B funds the escrow…", "16. deposited = released + refunded + held"; deposit done by hand in the UI on a local chain (this session) | **Public testnet**: no Polygon Amoy deployment or transaction exists; only a local Hardhat chain (31337) | State this precisely everywhere; Amoy only with your approval | PI (local chain FV, testnet NV) |
| X1 | Simulated critical release in Library A | `events/events.service.ts → create` (source `SIMULATED`), `chain-reaction/simulation.service.ts` | Covered in core-workflow e2e | — | — | FV |
| X2 | Event adapter notifies B: signature, dedup, provenance | `event-adapter/event-adapter.service.ts → handle, releaseEvent`; `webhook-signature.ts`; `events/event-fingerprint.ts`; notifications | Tests: unsigned / mis-signed rejected, duplicate and re-sent deliveries = one event, release verified on GitHub (recorded fixture), oracle triggers only verified events | Real GitHub delivery to a public URL: never done (no public deployment) | Say "GitHub API verified with recorded fixtures in tests; live webhook verified locally" | FV (local) / NV (live GitHub) |
| M1 | Contributor submits migration PR | `migrations/migrations.service.ts`; GitHub PR metadata via `github.service.ts` | Test "9–10. the contributor submits the PR…" | — | — | FV |
| M2 | Authorised maintainer approves (EIP-712) | `approvals/approvals.service.ts`; `blockchain/release-signatures.service.ts`; on-chain signature check in `EscrowManager.sol` | Tests "12. … EIP-712 release signature", "13. refuses self-approval, downstream approval and outsiders" | UI signs EIP-712 **only with MetaMask**; a local demo with test wallets cannot sign a release from the UI | Frontend checklist item (friend's area) | FV (backend) / ND (UI) |
| S1 | Smart contract releases escrow | `chain-relayer.service.ts`; `EscrowManager.sol → release` | Tests "14–15. releases milestone 1 on-chain", insufficient escrow refused, reverted release fails the execution, retry rules, "refuses to pay the same pull request twice" | Dev DB has 0 confirmed executions | P2 | ND |
| C1 | Second downstream commitment reacts automatically | On-chain: `CommitmentRegistry.sol` parent / `parentMilestone` linkage; off-chain: `chain-reaction/chain-reaction.service.ts → handleConfirmedExecution` | Tests "18. C reacts automatically after the finalized parent release", "triggers the child exactly once", child waits for finality | Not visible in any running instance; dev DB has 0 parent-linked commitments | P2 + guided demo evidence | ND |
| J1 | End-to-end journey with provenance | `journey/journey.service.ts`; UI Journey + guided demo (`#demo`, six stages) | Test "Journey view (20–22) … honest provenance labels" | Guided demo shows "none exists yet" without scenario data | P2 | ND |
| D1 | Documentation maps the problem to the build | `README.md` | Read in full | README never names **PS-BLK-01** / "Chain of Consequences" or lists the seven steps; every doc link points to another repository (`anishwathvs/nexora`); `docs/` is **absent from this repo** (removed when the project was moved into this folder) | P1 | PI |

## Why Problem Statement Alignment may have scored 0

Evidence-based, most likely first. The scoring method itself is not visible
from the repository, so the last point cannot be checked from here.

1. **The repository an evaluator sees does not say which problem it solves.**
   `PS-BLK-01` appears only in a test file and code comments. The README never
   names the problem or walks through its seven steps, and its documentation
   links lead to a different GitHub repository. The detailed scenario
   document (`docs/ps-blk-01-scenario.md`) is not in this repository at all.
2. **The executable proof is invisible by default.** The 24-test acceptance
   suite is skipped without `TEST_DATABASE_URL`, and could not start on
   Windows. An automated run reports "skipped", not "passed".
3. **A running instance does not show the chain of consequences.** The seed
   data has no A → B → C chain, no confirmed on-chain release and no
   parent-linked commitment, so the guided demo and Journey cannot show
   steps 6–7.
4. **The web client is one generated 226 KB `app.js`** with no source
   modules, which is hard for a reviewer or a code-reading evaluator to
   inspect. It is being replaced by the incoming frontend.
5. **Unknown:** the Hack2skill project description. If it describes NEXORA as
   escrow or dependency monitoring, that alone could explain a zero. Please
   share the current text.

The implementation itself is not the gap: every required step is built and
passes on a real local chain. The gaps are **discoverability, runnable
evidence and demonstration**.

## Ranked gaps

1. README and docs do not map PS-BLK-01 → implementation → tests (D1).
2. No way to produce a real A → B → C run in the dev stack for the demo (G1, S1, C1, J1).
3. Acceptance suite skipped by default; Windows harness broken (fixed).
4. UI cannot sign the EIP-712 release with local test wallets (M2, frontend).
5. "Testnet" means a local Hardhat chain; no Amoy deployment (E1). Honest wording needed; deployment only with approval.

## Proposed changes (stage 3, awaiting approval)

| ID | Change | Files | Risk |
| --- | --- | --- | --- |
| P1 | Restore the original `docs/` into this repository and point README links back to it. Add a **PS-BLK-01** section at the top of README: the seven steps → code → test → UI page, a workflow diagram (Library A → event adapter → impact analysis → B commitment → escrow → PR → EIP-712 approval → on-chain release → C commitment), and honest status (local Hardhat only, no Amoy, no public URL) | `docs/*`, `README.md`, `frontend/README.md`, `backend/README.md`, `blockchain/README.md` | Low: documentation only. Docs written for the old React client need their UI references checked |
| P2 | `npm run scenario` runner: drives the real A → B → C flow against the running local stack through the public API and real wallet transactions on the local Hardhat chain, so Journey and the guided demo show actual records with real local transaction hashes. Event marked **SIMULATED** or GitHub-verified exactly as the backend records it | `scripts/scenario-ps-blk-01.mjs`, `package.json` | Medium: must reuse the e2e flow without test doubles; GitHub verification needs network access (60 unauthenticated requests/hour) or a `GITHUB_TOKEN` |
| P3 | `npm run test:scenario` and README instructions for `TEST_DATABASE_URL`, so reviewers can run the acceptance suite in one command. Keep the Windows harness fix | `package.json`, `backend/package.json`, README | Low |
| P4 | Frontend integration checklist for your friend (no frontend code changes): screens and API calls per PS-BLK-01 stage, the EIP-712 test-wallet gap, hard-coded "Polygon Amoy" text, guided-demo data needs | `docs/frontend-integration-checklist.md` | None |
| P5 | Recommended Hack2skill description and demo recording order (in the final report) | — | None |

Not proposed: contract changes, new backend features, Amoy or Cloud Run
deployment, or any frontend redesign.

## Stages 4–7: changes made and results (P1–P4 approved)

### Files changed

| File | Why |
| --- | --- |
| `README.md` | PS-BLK-01 named at the top; the seven steps → code → proof table; workflow diagram; how to run the proof; Testing and Stack tables corrected (removed React suites no longer in the repo); links to local docs |
| `docs/*` (restored from the original repository) | Architecture, API, data model, event adapter, blockchain integration, scenario, guided demo, security, Cloud Run, Amoy runbook. Corrected where they described the removed React client: screens and routes, test commands, CSP note, token storage (`localStorage`, not `sessionStorage`), chain label ("local Hardhat tested · Amoy not deployed"), `design-system.md` rewritten for the current tokens |
| `docs/frontend-integration-checklist.md` (new) | P4: per-stage screen requirements and API sources; eight defects with locations and fixes |
| `scripts/scenario-ps-blk-01.mjs` (new), `package.json` | P2: `npm run scenario` — the A → B → C flow on a fresh local stack with real transactions, hashes read back from the chain; `KEEP_RUNNING=1` to browse the demo. Adapted from the original repository's deleted `frontend/e2e/scenario.mjs` (browser checks replaced by chain and journey checks; Windows support; every project proves repository control) |
| `backend/package.json`, `package.json` | P3: `npm run test:scenario` |
| `backend/test/global-setup.ts`, `backend/test/chain-helpers.ts` | e2e harness runs on Windows (shell for `npx`, `taskkill` for the Hardhat tree). No assertion changed |

No contract, backend source or frontend source was changed. Nothing was
deployed.

### Tests executed after the changes

| Suite | Result |
| --- | --- |
| Backend unit | 104 / 104 |
| Contracts | 80 / 80 |
| Backend e2e (all) | 124 / 124 |
| `npm run test:scenario` | 24 / 24 |
| `npm run scenario` | 7 / 7 steps, twice; scratch database dropped and ports freed afterwards |
| Backend typecheck, lint | clean (exit 0) |
| `npm run test:frontend` | passed |
| API contract check | 79 / 79 calls matched |

### A → B → C verification (one `npm run scenario` run)

All on a local Hardhat chain (31337), read back from the chain as successful
transactions to the right contract:

1. A, B (`^1.4.0`), C (on B), D (`^2.0.0`) registered; each repository's control proved by a signed webhook.
2. B's WHEN breaking change / IF severity ≥ HIGH / THEN 1000 tUSD in two milestones registered on-chain, activated, deposit mined.
3. C registered as on-chain child of B's milestone 1, funded.
4. v2.0.0 webhook: unsigned → 401, signed → processed and verified, repeat → duplicate; oracle triggered B on-chain; C not triggered by A.
5. PR #42 submitted; contributor and sponsor approvals → 403; Library A maintainer approved with an EIP-712 signature.
6. Milestone 1 (600 tUSD) released to B's recipient; balances 1000 = 600 released + 400 held; C triggered on-chain.
7. Journey C: exactly one confirmed `triggerByParent`; deposit, release and trigger receipts successful.

In the browser (guided demo of a later run, after fixing checklist items 1–2
in `frontend/app.js`): all six steps show "Recorded". Step 3 shows TUSD at the
run's token address, the `EscrowManager` address from `GET /chain/config` and
"Local Hardhat · chain 31337"; step 6 shows C's `triggerByParent` hash and
block, identical to the hash the scenario printed. Before the fix, step 3
showed fixed Polygon Amoy addresses and step 6 left the hash blank.

### Remaining limitations

- No public testnet: nothing is deployed to Polygon Amoy; "testnet funds" are local Hardhat test tokens.
- GitHub in tests and in `npm run scenario` is a recorded stand-in; real GitHub webhooks to a public URL have not been exercised.
- The guided demo has the two high-severity display defects above until the frontend is fixed.
- The Hack2skill evaluator's method and the current submission text are unknown; a re-score is not guaranteed.

### Recommended Hack2skill description

> **NEXORA — PS-BLK-01 Chain of Consequences.** An event-driven economic
> coordination protocol for open-source dependencies. Downstream projects
> write enforceable WHEN / IF / THEN commitments (WHEN Library A ships a
> breaking release, IF it is severe and our version range is affected, THEN
> pay 1000 tUSD in milestones for the migration) and lock the funds in an
> ERC-20 escrow contract. A signed GitHub webhook (or a labelled simulated
> event) enters NEXORA's event adapter, which verifies and de-duplicates it,
> computes direct and transitive version-aware impact, and has an oracle
> trigger the affected commitment on-chain. A contributor submits the
> migration PR; only upstream maintainers can approve, with EIP-712
> signatures the escrow contract verifies; the relayer releases the
> milestone. That confirmed release triggers Project C's dependent commitment
> on-chain (`triggerByParent`), exactly once. Built with Solidity +
> Hardhat, NestJS + PostgreSQL, and a static web client. Verified end to end
> on a local Hardhat chain: 24-test acceptance suite (`npm run
> test:scenario`) and a scenario runner (`npm run scenario`). Not yet deployed
> to Polygon Amoy.

### Recommended demo recording order

1. README "PS-BLK-01" table (30 s): the seven steps and where each lives.
2. `npm run test:scenario`: 24 passing tests, names visible (1 min).
3. `KEEP_RUNNING=1 npm run scenario`: the seven ✔ lines and the three hashes.
4. Open the printed guided-demo URL; walk steps 1–6.
5. Open Journey of C: event → B → PR → approval → release → reaction → C.
6. Event page of v2.0.0: affected B (direct), C (transitive), D unaffected with reasons.
7. Close on the limitations: local chain, GitHub stand-in, Amoy not deployed.

### Ready for re-evaluation?

Not fully. The implementation satisfies every PS-BLK-01 step on a local
chain, and the repository now says so with runnable proof. Before
re-submitting: commit and push these changes and update the Hack2skill
description. Frontend checklist items 1–2 are fixed; items 3–5 (prototype
step pictures, remaining fixed "Polygon Amoy" text, sample data) are still
worth fixing before recording the demo.

## Score improvement pass (2026-12-05, branch `improve/score-pass`)

Backend, CI and tests only; the web client is unchanged.

- **CI**: `.github/workflows/ci.yml` runs the contract tests; backend lint,
  typecheck, unit and e2e (PostgreSQL 16 service, contracts built first); and
  the web-client checks plus the API contract check. No deploy steps, no
  secrets. It has not run on GitHub until the branch is pushed.
- **Refactor (behaviour-preserving)**: `ChainEventHandlersService` (959
  lines) is now a dispatcher over `RegistryEventHandlers`,
  `EscrowEventHandlers` and `MilestoneEventHandlers`;
  `CommitmentsService` (878 lines) delegates to
  `CommitmentValidationService`, `CommitmentLifecycleService` and
  `CommitmentQueriesService`. Public methods, routes and exported types are
  unchanged; the largest new or remaining file of the split is 385 lines.
  Four other services are still 464–528 lines (chain client, executions,
  event adapter, events).
- **Tests**: new unit tests for `ProjectAccessService`, `AuditService`,
  `RepositoryVerificationService` (database-writing paths),
  `ChainClientService` (verification, roles, deployments, finality,
  timeouts, error redaction) and milestone accounting.
- **Coverage**: `npm --prefix backend run test:cov:all` (unit + e2e merged)
  and `npm --prefix blockchain run coverage` (Hardhat 3 built-in).
- The CSP doc comment in `backend/src/common/http/security.ts` now describes
  the static client (the policy is unchanged).

| Suite | Before | After |
| --- | --- | --- |
| Backend unit | 104 / 104 | 147 / 147 |
| Contracts | 80 / 80 | 80 / 80 |
| Backend e2e (all) | 124 / 124 | 124 / 124 |
| `npm run test:scenario` | 24 / 24 | 24 / 24 |
| `npm run scenario` | 7 / 7 | 7 / 7 |
| API contract check | 81 / 81 | 81 / 81 |
| Backend lint, typecheck; `test:frontend` | clean; passed | clean; passed |
| Backend line coverage, unit + e2e merged | not measured | 87.2% |
| Contract line coverage | not measured | 99.15% |

Unit line coverage of the previously weakest files: chain client 8.8% →
94.6%, project access 9% → 100%, audit 40% → 100%, repository verification
43% → 100%. (The API contract check reported 81 / 81 before this pass; the
79 / 79 in the results table above is from the earlier audit.)

Still open, in the web client (frontend checklist items 3–5, contrast, skip
link, inline styles, token storage, fonts): not part of this pass.
