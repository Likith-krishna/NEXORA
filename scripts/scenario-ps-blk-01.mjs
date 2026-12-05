#!/usr/bin/env node
/**
 * PS-BLK-01 "Chain of Consequences": Library A → Project B → Project C, run
 * end to end against a REAL local chain, with the web client served so the
 * recorded run can be browsed in the guided demo and the journey page.
 *
 *   npm run scenario                       # run, check, clean up
 *   KEEP_RUNNING=1 npm run scenario        # run, check, keep the stack up to browse
 *
 * Needs: PostgreSQL that this run may create a scratch database on (taken from
 * SCENARIO_DATABASE_URL, else from DATABASE_URL in backend/.env), the backend
 * built (`npm --prefix backend run build`) and the contracts compiled
 * (`npm --prefix blockchain run build`).
 *
 * What it starts, all on this machine and all stopped afterwards:
 *   - a Hardhat node (chain 31337) with CommitmentRegistry, EscrowManager and
 *     a test ERC-20 deployed from the build artifacts;
 *   - a local GitHub stand-in that answers for four `ps-demo/*` repositories
 *     with recorded release and pull-request data (nothing talks to github.com);
 *   - the NestJS API with its chain listener, oracle and relayer, on a scratch
 *     database, also serving the web client (STATIC_DIR), so app and API share
 *     one origin.
 *
 * What it does, with real wallet transactions mined on that node:
 *   1. Library A, Project B (on A ^1.4.0), Project C (on B) and Project D (on A
 *      ^2.0.0, so unaffected) are registered with their dependencies.
 *   2. B writes a WHEN/IF/THEN commitment (two milestones, 1000 tUSD),
 *      registers it in CommitmentRegistry, activates it and deposits into
 *      EscrowManager.
 *   3. C writes a commitment that is an on-chain child of B's milestone 1 and
 *      funds it.
 *   4. Library A's v2.0.0 release arrives as a GitHub webhook: an unsigned
 *      delivery is refused, the signed one is processed, a repeat is ignored;
 *      the oracle triggers B on-chain.
 *   5. The contributor submits the PR; self-approval and the sponsor are
 *      refused; a Library A maintainer approves with an EIP-712 signature.
 *   6. The relayer releases milestone 1 on-chain; C reacts through
 *      triggerByParent, exactly once.
 *   7. The journey API is checked against independent evidence: every
 *      transaction hash is read back from the chain as a successful call to
 *      the right contract.
 *
 * Provenance, stated plainly: the release and PR are verified by the backend's
 * real GitHub client against the local stand-in, so the backend records them
 * as GitHub-verified; the chain is a local Hardhat node, not Polygon Amoy.
 */
import { spawn, execFileSync } from 'node:child_process'
import { createHmac } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const backendRequire = createRequire(path.join(ROOT, 'backend', 'package.json'))
const pg = backendRequire('pg')
const { Contract, ContractFactory, HDNodeWallet, hexlify, JsonRpcProvider, Mnemonic, NonceManager, randomBytes } = backendRequire('ethers')

const WINDOWS = process.platform === 'win32'
const log = (...a) => console.log(...a)

// ─── Configuration ──────────────────────────────────────────────────────────
function serverUrl() {
  if (process.env.SCENARIO_DATABASE_URL) return process.env.SCENARIO_DATABASE_URL
  const envFile = path.join(ROOT, 'backend', '.env')
  const line = existsSync(envFile) && readFileSync(envFile, 'utf8').split(/\r?\n/).find((l) => l.startsWith('DATABASE_URL='))
  if (line) return line.slice('DATABASE_URL='.length).trim().replace(/^"|"$/g, '')
  console.error('Set SCENARIO_DATABASE_URL (or DATABASE_URL in backend/.env) to a PostgreSQL server this run may create a database on.')
  process.exit(2)
}
for (const [file, hint] of [
  [path.join(ROOT, 'backend', 'dist', 'main.js'), 'npm --prefix backend run build'],
  [path.join(ROOT, 'blockchain', 'artifacts', 'contracts', 'EscrowManager.sol', 'EscrowManager.json'), 'npm --prefix blockchain run build'],
]) {
  if (!existsSync(file)) {
    console.error(`${path.relative(ROOT, file)} is missing: run \`${hint}\` first.`)
    process.exit(2)
  }
}
const SERVER_URL = serverUrl()
const DB_NAME = `nexora_scenario_${Date.now().toString(36)}`
const DATABASE_URL = (() => {
  const u = new URL(SERVER_URL)
  u.pathname = `/${DB_NAME}`
  return u.toString()
})()
const CHAIN_PORT = Number(process.env.SCENARIO_CHAIN_PORT ?? 8550)
const API_PORT = Number(process.env.SCENARIO_API_PORT ?? 4110)
const GITHUB_PORT = Number(process.env.SCENARIO_GITHUB_PORT ?? 4196)
const APP = `http://localhost:${API_PORT}`
const API = `${APP}/api`
// A fresh random webhook master secret per run; never printed.
const WEBHOOK_MASTER = hexlify(randomBytes(32))
const OWNER = 'ps-demo'
const REPO_A_ID = 7001

// ─── Processes ──────────────────────────────────────────────────────────────
const children = []
function start(name, cmd, args, opts) {
  // npx is npx.cmd on Windows, which Node runs only through a shell; the
  // arguments here are fixed strings, so they are joined into one command.
  const viaShell = WINDOWS && cmd === 'npx'
  const child = viaShell
    ? spawn([cmd, ...args].join(' '), { stdio: ['ignore', 'pipe', 'pipe'], shell: true, ...opts })
    : spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], detached: !WINDOWS, ...opts })
  let output = ''
  child.stdout.on('data', (d) => (output += d))
  child.stderr.on('data', (d) => (output += d))
  children.push({ name, child, output: () => output })
}
function stop({ child }) {
  if (!child.pid || child.exitCode !== null) return
  try {
    if (WINDOWS) execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
    else process.kill(-child.pid, 'SIGTERM')
  } catch {
    // already gone
  }
}
async function waitFor(url, init, what, ms = 90_000) {
  const deadline = Date.now() + ms
  for (;;) {
    try {
      const res = await fetch(url, init)
      if (res.status < 500) return
    } catch {
      // not up yet
    }
    if (Date.now() > deadline) throw new Error(`${what} did not start`)
    await new Promise((r) => setTimeout(r, 300))
  }
}

// ─── Chain ──────────────────────────────────────────────────────────────────
// Hardhat's public development mnemonic: these keys hold only local test ETH.
const MNEMONIC = Mnemonic.fromPhrase('test test test test test test test test test test test junk')
const chainUrl = `http://127.0.0.1:${CHAIN_PORT}`
const provider = new JsonRpcProvider(chainUrl, 31337, { staticNetwork: true, pollingInterval: 200, cacheTimeout: -1 })
const key = (i) => HDNodeWallet.fromMnemonic(MNEMONIC, `m/44'/60'/0'/0/${i}`).connect(provider)
const admin = key(0)
const oracle = key(1)
const relayerKey = key(2)
// alice, erin: Library A maintainers · bob: Project B maintainer (sponsor) ·
// dave: Project B maintainer and contributor · carol: Project C · mallory: Project D
const w = { alice: key(3), erin: key(4), bob: key(5), dave: key(6), carol: key(7), mallory: key(8) }

const artifact = (name) => JSON.parse(readFileSync(path.join(ROOT, 'blockchain', 'artifacts', 'contracts', `${name}.sol`, `${name}.json`), 'utf8'))
async function deploy() {
  const signer = new NonceManager(admin)
  const make = async (name, args) => {
    const { abi, bytecode } = artifact(name)
    const c = await new ContractFactory(abi, bytecode, signer).deploy(...args)
    await c.waitForDeployment()
    return new Contract(await c.getAddress(), abi, signer)
  }
  const startBlock = await provider.getBlockNumber()
  const registry = await make('CommitmentRegistry', [admin.address])
  const escrow = await make('EscrowManager', [admin.address, await registry.getAddress()])
  await (await registry.getFunction('bindEscrowManager')(await escrow.getAddress())).wait()
  await (await registry.getFunction('grantRole')(await registry.getFunction('TRIGGER_ROLE')(), oracle.address)).wait()
  const token = await make('MockERC20', ['NEXORA Test USD', 'TUSD', 6, 0n, admin.address])
  return { registry, escrow, token, startBlock }
}
const send = async (contract, wallet, fn, ...args) => (await (await contract.connect(wallet).getFunction(fn)(...args)).wait())

// ─── GitHub stand-in (recorded answers, local only) ─────────────────────────
function startGithub() {
  const releases = ['v1.9.0', 'v2.0.0']
  const server = http.createServer((req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(JSON.stringify(body))
    }
    const url = new URL(req.url, 'http://x')
    const m = new RegExp(`^/repos/${OWNER}/([^/]+)(/.*)?$`).exec(url.pathname)
    if (!m) return reply(404, { message: 'Not Found' })
    const [, repo, rest = ''] = m
    const html = `https://github.com/${OWNER}/${repo}`
    const ids = { 'library-a': REPO_A_ID, 'project-b': 7002, 'project-c': 7003, 'project-d': 7004 }
    if (rest === '' && ids[repo]) return reply(200, { id: ids[repo], full_name: `${OWNER}/${repo}`, archived: false, private: false, default_branch: 'main', html_url: html })
    const release = (tag) => ({ tag_name: tag, draft: false, prerelease: false, published_at: '2026-12-05T09:00:00Z', html_url: `${html}/releases/tag/${tag}` })
    if (repo === 'library-a' && rest === '/releases') return reply(200, releases.map(release))
    const tag = /^\/releases\/tags\/(.+)$/.exec(rest)?.[1]
    if (repo === 'library-a' && tag && releases.includes(decodeURIComponent(tag))) return reply(200, release(decodeURIComponent(tag)))
    if (repo === 'project-b' && rest === '/pulls/42')
      return reply(200, {
        title: 'Migrate to Library A 2.0',
        state: 'closed',
        merged: true,
        merged_at: '2026-12-05T12:00:00Z',
        html_url: `${html}/pull/42`,
        head: { sha: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678' },
        base: { ref: 'main' },
        user: { login: 'dave-dev' },
        additions: 120,
        deletions: 80,
        changed_files: 9,
      })
    if (repo === 'project-b' && rest.startsWith('/pulls/42/reviews')) return reply(200, [{ state: 'APPROVED', user: { login: 'erin-dev' } }])
    return reply(404, { message: 'Not Found' })
  })
  return new Promise((resolve) => server.listen(GITHUB_PORT, '127.0.0.1', () => resolve(server)))
}

// ─── API client ─────────────────────────────────────────────────────────────
const tokens = {}
async function call(who, method, url, body, expected) {
  const res = await fetch(`${API}${url}`, {
    method,
    headers: { ...(tokens[who] ? { authorization: `Bearer ${tokens[who]}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json().catch(() => null)
  if (expected !== undefined && res.status !== expected) throw new Error(`${method} ${url} → ${res.status} (expected ${expected}): ${JSON.stringify(json)}`)
  return { status: res.status, body: json }
}
async function signIn(who) {
  const wallet = w[who]
  const walletAddress = wallet.address.toLowerCase()
  const nonce = (await call(who, 'POST', '/auth/nonce', { walletAddress }, 200)).body
  tokens[who] = (await call(who, 'POST', '/auth/verify', { walletAddress, nonce: nonce.nonce, signature: await wallet.signMessage(nonce.message) }, 200)).body.accessToken
}
async function until(what, fn, ms = 60_000) {
  const deadline = Date.now() + ms
  for (;;) {
    const v = await fn()
    if (v) return v
    if (Date.now() > deadline) throw new Error(`Timed out waiting for ${what}`)
    await new Promise((r) => setTimeout(r, 500))
  }
}
const commitment = async (id) => (await call('alice', 'GET', `/commitments/${id}`, undefined, 200)).body
function webhook(event, body, { delivery, projectId, signature } = {}) {
  const raw = JSON.stringify(body)
  const secret = createHmac('sha256', WEBHOOK_MASTER).update(`nexora-github-webhook:${projectId}`).digest('hex')
  const sig = signature === undefined ? `sha256=${createHmac('sha256', secret).update(raw).digest('hex')}` : signature
  return fetch(`${API}/webhooks/github`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-github-event': event, 'x-github-delivery': delivery, ...(sig ? { 'x-hub-signature-256': sig } : {}) },
    body: raw,
  }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => null) }))
}
const assert = (cond, message) => {
  if (!cond) throw new Error(message)
}
const results = []
async function step(name, fn) {
  const started = Date.now()
  try {
    await fn()
    results.push({ name, ok: true })
    log(`✔ ${name} (${((Date.now() - started) / 1000).toFixed(1)}s)`)
  } catch (error) {
    results.push({ name, ok: false })
    log(`✘ ${name}\n  ${error?.message ?? error}`)
    throw error
  }
}

// ─── Run ────────────────────────────────────────────────────────────────────
let miner
let github
let createdDb = false
const ids = {}
const txs = {}
try {
  log('Building the web client and starting a Hardhat node…')
  execFileSync(process.execPath, [path.join(ROOT, 'frontend', 'scripts', 'build.mjs')], { stdio: 'ignore' })
  start('hardhat', 'npx', ['hardhat', 'node', '--port', String(CHAIN_PORT)], { cwd: path.join(ROOT, 'blockchain') })
  await waitFor(chainUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' }, 'Hardhat node')
  const d = await deploy()
  const escrowAddress = await d.escrow.getAddress()
  const registryAddress = await d.registry.getAddress()
  // Hardhat mines only on transactions; keep blocks coming so CHAIN_FINALITY=2 is reached.
  miner = setInterval(() => void provider.send('evm_mine', []).catch(() => {}), 700)
  github = await startGithub()

  const client = new pg.Client({ connectionString: SERVER_URL })
  await client.connect()
  await client.query(`CREATE DATABASE "${DB_NAME}"`)
  await client.end()
  createdDb = true
  execFileSync(WINDOWS ? 'npx prisma migrate deploy' : 'npx', WINDOWS ? [] : ['prisma', 'migrate', 'deploy'], { cwd: path.join(ROOT, 'backend'), env: { ...process.env, DATABASE_URL }, stdio: 'ignore', shell: WINDOWS })

  log('Starting the API (listener, oracle, relayer) and the web client…')
  start('backend', process.execPath, ['dist/main.js'], {
    cwd: path.join(ROOT, 'backend'),
    env: {
      ...process.env,
      NODE_ENV: 'development',
      PORT: String(API_PORT),
      API_PREFIX: 'api',
      DATABASE_URL,
      CORS_ORIGINS: APP,
      STATIC_DIR: path.join(ROOT, 'frontend', 'dist'),
      JWT_SECRET: hexlify(randomBytes(32)),
      AUTH_RATE_LIMIT_PER_MINUTE: '500',
      ADMIN_WALLET_ADDRESSES: '',
      GITHUB_API_URL: `http://127.0.0.1:${GITHUB_PORT}`,
      GITHUB_TOKEN: '',
      GITHUB_WEBHOOK_SECRET: WEBHOOK_MASTER,
      BLOCKCHAIN_ENABLED: 'true',
      CHAIN_ID: '31337',
      CHAIN_RPC_URL: chainUrl,
      CHAIN_PUBLIC_RPC_URL: chainUrl,
      CHAIN_EXPLORER_URL: '',
      COMMITMENT_REGISTRY_ADDRESS: registryAddress.toLowerCase(),
      ESCROW_MANAGER_ADDRESS: escrowAddress.toLowerCase(),
      TEST_TOKEN_ADDRESS: (await d.token.getAddress()).toLowerCase(),
      CHAIN_START_BLOCK: String(d.startBlock),
      CHAIN_FINALITY: '2',
      CHAIN_POLL_INTERVAL_MS: '1000',
      // Local Hardhat development keys only.
      ORACLE_PRIVATE_KEY: oracle.privateKey,
      RELAYER_PRIVATE_KEY: relayerKey.privateKey,
      FAUCET_PRIVATE_KEY: admin.privateKey,
      FAUCET_AMOUNT: '2000',
    },
  })
  await waitFor(`${API}/health`, undefined, 'API')
  for (const who of Object.keys(w)) await signIn(who)
  const token = (await d.token.getAddress()).toLowerCase()

  await step('1. Ecosystem: Library A, Project B (^1.4.0), Project C (on B), Project D (^2.0.0); each proves repository control', async () => {
    const project = async (who, repo, extra = {}) =>
      (await call(who, 'POST', '/projects', { repositoryUrl: `https://github.com/${OWNER}/${repo}`, ...extra }, 201)).body
    const a = await project('alice', 'library-a', { name: 'Library A', ecosystem: 'NPM', packageName: '@ps-demo/library-a', payoutAddress: w.alice.address })
    assert(a.repositoryStatus === 'FOUND' && a.githubRepoId === String(REPO_A_ID), `Library A repository check: ${a.repositoryStatus}`)
    ids.a = a.id
    ids.b = (await project('bob', 'project-b', { name: 'Project B', payoutAddress: w.dave.address })).id
    ids.c = (await project('carol', 'project-c', { name: 'Project C', payoutAddress: w.carol.address })).id
    ids.d = (await project('mallory', 'project-d', { name: 'Project D', payoutAddress: w.mallory.address })).id
    await call('alice', 'POST', `/projects/${ids.a}/maintainers`, { walletAddress: w.erin.address }, 201)
    await call('bob', 'POST', `/projects/${ids.b}/maintainers`, { walletAddress: w.dave.address }, 201)
    for (const [who, up, down, versionRange] of [
      ['bob', ids.a, ids.b, '^1.4.0'],
      ['carol', ids.b, ids.c, '^1.0.0'],
      ['mallory', ids.a, ids.d, '^2.0.0'],
    ])
      await call(who, 'POST', '/dependencies', { upstreamProjectId: up, downstreamProjectId: down, versionRange }, 201)
    // Each repository proves its maintainers control it: a ping signed with that project's webhook secret.
    for (const [repo, repoId, id] of [['library-a', REPO_A_ID, ids.a], ['project-b', 7002, ids.b], ['project-c', 7003, ids.c], ['project-d', 7004, ids.d]]) {
      const ping = await webhook('ping', { zen: 'Design for failure.', repository: { id: repoId, full_name: `${OWNER}/${repo}` } }, { delivery: `scenario-ping-${repo}`, projectId: id })
      assert(ping.status === 202, `${repo} ping → ${ping.status}`)
      const p = (await call('alice', 'GET', `/projects/${id}`, undefined, 200)).body
      assert(p.ownershipStatus === 'VERIFIED', `${repo} control: ${p.ownershipStatus}`)
    }
  })

  const registerOnChain = async (who, id, query = '') => {
    const reg = (await call(who, 'GET', `/chain/commitments/${id}/registration${query}`, undefined, 200)).body
    assert(reg.blockers.length === 0, `registration blockers: ${reg.blockers.join('; ')}`)
    await send(d.registry, w[who], 'registerWithMilestones', { ...reg.params, settlementWindow: 0, requiredApprovals: 0 }, reg.milestones.map((m) => ({ amount: m.amount, settlementWindow: m.settlementWindow, requiredApprovals: m.requiredApprovals })), reg.parentMilestone)
    const linked = await until(`${id} linked on-chain`, async () => ((await commitment(id)).onchainId ? await commitment(id) : null))
    return linked.onchainId
  }

  await step('2. B: WHEN breaking change IF severity ≥ HIGH THEN 1000 tUSD in two milestones; registered and escrow funded on-chain', async () => {
    ids.cb = (
      await call('bob', 'POST', '/commitments', {
        title: 'Migrate Project B to Library A 2.0',
        sponsorProjectId: ids.b,
        upstreamProjectId: ids.a,
        downstreamProjectId: ids.b,
        trigger: { eventType: 'BREAKING_CHANGE' },
        conditions: { minSeverity: 'HIGH', requiredApprovals: 1, deadlineDays: 30 },
        action: { amount: '1000', tokenSymbol: 'tUSD', tokenAddress: token },
        milestones: [
          { title: 'Port to the 2.0 client API', amount: '600', deadlineDays: 30, requiredApprovals: 1 },
          { title: 'Remove the 1.x compatibility shims', amount: '400', deadlineDays: 30, requiredApprovals: 1 },
        ],
      }, 201)
    ).body.id
    const onchainId = await registerOnChain('bob', ids.cb)
    await send(d.registry, w.bob, 'activate', onchainId)
    await send(d.token, admin, 'mint', w.bob.address, 1000n * 10n ** 6n)
    await send(d.token, w.bob, 'approve', escrowAddress, 1000n * 10n ** 6n)
    txs.depositB = (await send(d.escrow, w.bob, 'deposit', onchainId, 1000n * 10n ** 6n)).hash
    await until('B funded', async () => {
      const c = await commitment(ids.cb)
      return c.status === 'ACTIVE' && c.fundingStatus === 'FUNDED'
    })
  })

  await step('3. C: WHEN Project B completes its migration THEN 300 tUSD; on-chain child of B’s milestone 1, funded', async () => {
    ids.cc = (
      await call('carol', 'POST', '/commitments', {
        title: 'Migrate Project C once Project B ships Library A 2.0',
        sponsorProjectId: ids.c,
        upstreamProjectId: ids.b,
        downstreamProjectId: ids.c,
        trigger: { eventType: 'MIGRATION_COMPLETED' },
        conditions: { requiredApprovals: 1, deadlineDays: 14 },
        action: { amount: '300', tokenSymbol: 'tUSD', tokenAddress: token },
      }, 201)
    ).body.id
    await call('carol', 'POST', `/commitments/${ids.cc}/activate`, undefined, 200)
    const onchainId = await registerOnChain('carol', ids.cc, `?parentCommitmentId=${ids.cb}&parentMilestone=1`)
    await send(d.registry, w.carol, 'activate', onchainId)
    await send(d.token, admin, 'mint', w.carol.address, 300n * 10n ** 6n)
    await send(d.token, w.carol, 'approve', escrowAddress, 300n * 10n ** 6n)
    await send(d.escrow, w.carol, 'deposit', onchainId, 300n * 10n ** 6n)
    await until('C funded', async () => {
      const c = await commitment(ids.cc)
      return c.onchainStatus === 'ACTIVE' && c.fundingStatus === 'FUNDED'
    })
  })

  const release = {
    action: 'published',
    release: {
      id: 99001,
      tag_name: 'v2.0.0',
      name: 'Library A 2.0.0',
      body: 'Critical security release. BREAKING CHANGE: the legacy client API is removed.',
      html_url: `https://github.com/${OWNER}/library-a/releases/tag/v2.0.0`,
      draft: false,
      prerelease: false,
      published_at: '2026-12-05T09:00:00Z',
    },
    repository: { id: REPO_A_ID, full_name: `${OWNER}/library-a` },
  }

  await step('4. Library A v2.0.0 via the event adapter: unsigned refused, signed processed, duplicate ignored, B triggered on-chain', async () => {
    const unsigned = await webhook('release', release, { delivery: 'scenario-unsigned', projectId: ids.a, signature: null })
    assert(unsigned.status === 401, `unsigned delivery → ${unsigned.status}`)
    const processed = await webhook('release', release, { delivery: 'scenario-release', projectId: ids.a })
    assert(processed.status === 202 && processed.body.status === 'processed', `signed delivery → ${JSON.stringify(processed.body)}`)
    ids.event = processed.body.eventId
    const dup = await webhook('release', release, { delivery: 'scenario-release', projectId: ids.a })
    assert(dup.body.status === 'duplicate', `duplicate delivery → ${dup.body.status}`)
    const event = (await call('alice', 'GET', `/events/${ids.event}`, undefined, 200)).body
    assert(event.verificationStatus === 'VERIFIED' && event.severity === 'CRITICAL', `event ${event.verificationStatus} ${event.severity}`)
    assert((await commitment(ids.cc)).status === 'ACTIVE', 'C must not react to Library A directly')
    await until('B triggered on-chain by the oracle', async () => (await commitment(ids.cb)).onchainStatus === 'TRIGGERED')
  })

  await step('5. Contributor submits PR #42; self-approval and sponsor refused; Library A maintainer signs EIP-712', async () => {
    ids.pr = (await call('dave', 'POST', `/commitments/${ids.cb}/migrations`, { prUrl: `https://github.com/${OWNER}/project-b/pull/42`, milestoneIndex: 0 }, 201)).body.id
    await call('dave', 'POST', `/migrations/${ids.pr}/approvals`, { decision: 'APPROVE' }, 403)
    await call('bob', 'POST', `/migrations/${ids.pr}/approvals`, { decision: 'APPROVE' }, 403)
    const typed = (await call('erin', 'GET', `/chain/migrations/${ids.pr}/release-approval`, undefined, 200)).body.typedData
    const releaseSignature = await w.erin.signTypedData(typed.domain, typed.types, typed.message)
    await call('erin', 'POST', `/migrations/${ids.pr}/approvals`, { decision: 'APPROVE', releaseSignature }, 201)
  })

  await step('6. Milestone 1 released on-chain to the contributor; C reacts through triggerByParent', async () => {
    const before = await d.token.getFunction('balanceOf')(w.dave.address)
    const paid = await until('release confirmed', async () => {
      const list = (await call('alice', 'GET', `/executions?commitmentId=${ids.cb}`, undefined, 200)).body.items
      return list.find((x) => x.status === 'CONFIRMED')
    }, 90_000)
    txs.release = paid.txHash
    const after = await d.token.getFunction('balanceOf')(w.dave.address)
    assert(after - before === 600n * 10n ** 6n, `contributor received ${after - before}`)
    await until('C triggered on-chain', async () => {
      const c = await commitment(ids.cc)
      return c.status === 'TRIGGERED' && c.onchainStatus === 'TRIGGERED'
    }, 90_000)
    const funding = (await call('bob', 'GET', `/commitments/${ids.cb}/funding`, undefined, 200)).body.balances
    assert(funding.deposited === '1000' && funding.released === '600' && funding.held === '400' && funding.invariantHolds, `B balances ${JSON.stringify(funding)}`)
  })

  await step('7. Journey A → B → C matches the chain: deposit, release and triggerByParent read back as successful', async () => {
    const journey = (await call('alice', 'GET', `/commitments/${ids.cc}/journey`, undefined, 200)).body
    const nodeB = journey.root.commitments[0]
    const exec = nodeB.executions.find((x) => x.status === 'CONFIRMED')
    assert(exec?.txHash === txs.release, 'journey release hash differs from the confirmed execution')
    const childNode = exec.reactions[0].commitments[0]
    assert(childNode.id === ids.cc, 'the reaction did not lead to C’s commitment')
    const childTriggers = childNode.transactions.filter((t) => t.kind === 'TRIGGER_BY_PARENT' && t.status === 'CONFIRMED')
    assert(childTriggers.length === 1, `expected exactly one confirmed triggerByParent, saw ${childTriggers.length}`)
    txs.childTrigger = childTriggers[0].txHash
    for (const [name, hash, to] of [
      ['deposit', txs.depositB, escrowAddress],
      ['release', txs.release, escrowAddress],
      ['triggerByParent', txs.childTrigger, registryAddress],
    ]) {
      const receipt = await provider.getTransactionReceipt(hash)
      assert(receipt?.status === 1 && receipt.to.toLowerCase() === to.toLowerCase(), `${name} ${hash} is not a successful transaction to ${to}`)
    }
  })

  log('\nEvidence (local Hardhat chain 31337):')
  log(`  B deposit         ${txs.depositB}`)
  log(`  B release (M1)    ${txs.release}`)
  log(`  C triggerByParent ${txs.childTrigger}`)

  if (process.env.KEEP_RUNNING === '1') {
    log(`\nThe recorded run stays up:`)
    log(`  Guided demo   ${APP}/#demo?c=${ids.cc}`)
    log(`  Journey of C  ${APP}/#journey-${ids.cc}`)
    log(`Sign in with "New test wallet" (any wallet can read). Ctrl+C stops everything and drops the scratch database.`)
    await new Promise((resolve) => process.once('SIGINT', resolve))
  }
} catch (error) {
  if (!results.some((r) => !r.ok)) log(`✘ setup failed: ${error?.message ?? error}`)
  for (const c of children) if (c.name === 'backend') log(c.output().slice(-3000))
  process.exitCode = 1
} finally {
  clearInterval(miner)
  github?.close()
  for (const c of children) stop(c)
  await new Promise((r) => setTimeout(r, 1000))
  if (createdDb) {
    const client = new pg.Client({ connectionString: SERVER_URL })
    await client.connect()
    await client.query(`DROP DATABASE IF EXISTS "${DB_NAME}" WITH (FORCE)`)
    await client.end()
  }
  const passed = results.filter((r) => r.ok).length
  log(`\n${passed}/${results.length} steps passed`)
}
