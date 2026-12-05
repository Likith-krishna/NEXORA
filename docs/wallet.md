# Wallet integration (MetaMask)

How the web client connects to MetaMask, signs in, and sends contract
transactions. The wallet logic lives in `frontend/wallet.js`
(`globalThis.NexoraWallet`, no build step, unit-tested in
`frontend/test/wallet.test.mjs`); `frontend/app.js` uses it for sign-in, the
header button, the profile and chain pages and the on-chain escrow page.

**Verification status.** Every flow below was exercised on a **local Hardhat
chain (31337)**: sign-in, registration, approve, deposit and activation from
the browser with real transactions and receipts, recorded by the backend
listener. The MetaMask code path was exercised in the browser with an injected
test EIP-1193 provider (not MetaMask itself). **Real MetaMask and Polygon Amoy
have not been tested yet**; Amoy needs the contracts deployed first
([amoy-deployment.md](amoy-deployment.md)).

## 1. Install and configure MetaMask

1. Install MetaMask from <https://metamask.io/download/> (the browser
   extension). Create or import a wallet you use **for testing only**.
   NEXORA never asks for your seed phrase or private key.
2. You do not need to add Polygon Amoy by hand. When you connect, NEXORA asks
   MetaMask to switch to the chain the server is configured for and, if
   MetaMask does not know it, to add it with the server's published values
   (`GET /api/chain/config`: chain id, name, native currency, public RPC URL,
   explorer). For Amoy that is chain id **80002**, currency **POL**, explorer
   <https://amoy.polygonscan.com>.
3. Get test POL for gas from a Polygon Amoy faucet. Test tokens (tUSD) come
   from the app's **Request … test tokens** button (`POST /api/chain/faucet`)
   when the server has `FAUCET_PRIVATE_KEY` set.

## 2. Connect and sign in

Header button states (`NexoraWallet.buttonState`):

| Label | When |
| --- | --- |
| Connect Wallet | Not signed in |
| Connecting… | Waiting for MetaMask to share an account |
| Connected: 0x1234…5678 | Signed in; MetaMask on the right account and network (or a local test wallet) |
| Wrong Network | MetaMask is on another chain. Click to switch (or add) the configured chain |
| Wrong Account | MetaMask switched to an account other than the one signed in |
| Wallet Locked | MetaMask is locked or disconnected from the site. Click to reconnect |
| Connection Failed | Connecting or signing was rejected or failed; the reason is in the tooltip and the dialog |

Sign-in uses the existing backend flow; there is no second auth system and no
transaction is signed to log in:

1. `POST /api/auth/nonce { walletAddress }` returns a one-time EIP-4361
   message bound to `AUTH_DOMAIN`, `AUTH_URI` and the chain id.
2. MetaMask signs it with `personal_sign` (EIP-191). This costs no gas.
3. `POST /api/auth/verify { walletAddress, nonce, signature }` recovers the
   signer server-side, consumes the nonce once and returns a JWT.
4. `GET /api/auth/me` loads the user. The token is kept in `sessionStorage`
   (`nexora.token`): it lasts until the tab closes. A copy left in
   `localStorage` by older versions is deleted on load.

After a refresh the page reconnects silently (`eth_accounts`, no prompt) and
listens for `accountsChanged`, `chainChanged` and `disconnect`; listeners are
removed on `pagehide`. MetaMask injected late is picked up through the
`ethereum#initialized` event. Signing out ends the NEXORA session only; to
remove the site's access, use MetaMask → Connected sites.

## 3. Transactions

Contract functions called from the browser (real ABIs in
`frontend/vendor/abi/`, addresses from `GET /api/chain/config`):

| Contract | Function | Page action |
| --- | --- | --- |
| CommitmentRegistry | `register`, `registerWithMilestones` | Sign registration |
| CommitmentRegistry | `activate`, `cancel` | Activate on-chain, Cancel on-chain |
| EscrowManager | `deposit`, `refund` | 2. Deposit, Refund |
| ERC-20 (test token) | `approve` | 1. Approve |
| reads | `balanceOf`, `allowance`, `decimals`, `symbol`, `heldBalance`, native balance | Wallet and escrow cards |

Releases are not sent from the owner's wallet: approvers sign an EIP-712
release approval and the backend relayer submits `EscrowManager.release`
([blockchain-integration.md](blockchain-integration.md)).

Every transaction goes through `NexoraWallet.createTxRunner()`:

1. the contract addresses are checked (missing or zero address → stop);
2. MetaMask must be on the signed-in account and the configured chain
   (it is asked to switch; a refused switch blocks the transaction);
3. gas is estimated first, so a revert (missing allowance, insufficient
   balance, wrong state) is reported before the wallet prompt;
4. the wallet signs and sends; the hash is shown as **Pending**;
5. the receipt is awaited; only `status === 1` counts as success. A
   status-0 receipt or a `CALL_EXCEPTION` is reported as reverted;
6. the page shows the block and confirmations, then **Confirmed** once the
   backend listener has recorded the event from a final block, and refreshes
   the escrow and balances.

The same action cannot be submitted twice while one is in flight. Errors are
classified into plain messages: rejected in wallet, request already pending,
wallet locked, wrong network, insufficient gas funds, insufficient allowance,
insufficient token balance, reverted. Transaction hashes and addresses link
to the configured explorer (https only).

## 4. Configure a testnet deployment

1. Deploy the contracts ([amoy-deployment.md](amoy-deployment.md) §2–4). The
   addresses are written to `blockchain/deployments/amoy.json`.
2. In `backend/.env` (git-ignored) set `BLOCKCHAIN_ENABLED=true`, `CHAIN_ID=80002`,
   `CHAIN_RPC_URL`, `COMMITMENT_REGISTRY_ADDRESS`, `ESCROW_MANAGER_ADDRESS`,
   `TEST_TOKEN_ADDRESS`, `CHAIN_START_BLOCK`, and optionally
   `CHAIN_PUBLIC_RPC_URL` / `CHAIN_EXPLORER_URL` ([environment.md](environment.md)).
   The browser gets these values only from `GET /api/chain/config`; nothing is
   hardcoded in the frontend.
3. `CHAIN_PUBLIC_RPC_URL` must be a **public, keyless** endpoint: it is sent
   to browsers and its origin is added to the page's CSP `connect-src`
   ([security.md](security.md)). Keep a keyed provider URL in `CHAIN_RPC_URL`
   only.

## 5. A real testnet transaction and PolygonScan

Follow [amoy-deployment.md](amoy-deployment.md) §6 with MetaMask. For each
transaction, open the hash link from the activity list on the on-chain escrow
page; on <https://amoy.polygonscan.com> check **Status: Success**, the
**To** address (CommitmentRegistry, EscrowManager or the token) and the
decoded event logs. `npm --prefix blockchain run verify:amoy` checks the same
from the command line (§6, "Independent checks").

## 6. Local development

`npm run scenario` (or `KEEP_RUNNING=1 npm run scenario`) starts Hardhat on
8550, the API and web client on 4110 and a GitHub stand-in on 4196. On
localhost the sign-in dialog also offers **local test wallets** (throwaway keys
kept in this browser's `localStorage`, never sent to the server) with
"Top up gas" and "Get test tokens" buttons. They use the same transaction
lifecycle as MetaMask.
