#!/usr/bin/env node
// Seeds a running NEXORA API with a small, realistic data set by calling the
// REST API exactly as the web client does (wallet sign-in, then ordinary
// requests). Nothing is written to the database directly, so every rule the
// API enforces applies. Run it against a local, empty development database:
//
//   node scripts/seed-demo.mjs                 # API at http://localhost:4000/api
//   NEXORA_API_URL=http://localhost:4000/api node scripts/seed-demo.mjs
//
// The wallets are throwaway keys generated per run and written to
// scripts/.seed-wallets.json (git-ignored) so you can sign in as them later.
// Deposits are recorded with placeholder transaction hashes: they stay
// PENDING_CONFIRMATION because no chain listener confirms them.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const require = createRequire(new URL('../backend/package.json', import.meta.url));
const { Wallet } = require('ethers');
const API = (process.env.NEXORA_API_URL || 'http://localhost:4000/api').replace(/\/+$/, '');
const ORIGIN = process.env.NEXORA_ORIGIN || 'http://localhost:5173';

async function call(token, method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { Accept: 'application/json', Origin: ORIGIN, ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join('; ') : data?.message;
    throw new Error(`${method} ${path} -> ${res.status} ${msg}`);
  }
  return data;
}

async function signIn(name) {
  const wallet = Wallet.createRandom();
  const n = await call(null, 'POST', '/auth/nonce', { walletAddress: wallet.address });
  const signature = await wallet.signMessage(n.message);
  const v = await call(null, 'POST', '/auth/verify', { walletAddress: wallet.address, nonce: n.nonce, signature });
  const as = (method, path, body) => call(v.accessToken, method, path, body);
  await as('PATCH', '/users/me', { displayName: name });
  console.log(`signed in ${name.padEnd(6)} ${wallet.address}`);
  return { name, wallet, user: v.user, as };
}

const tx = () => '0x' + randomBytes(32).toString('hex');
const step = (t) => console.log(`\n# ${t}`);

const health = await call(null, 'GET', '/health');
if (!health.database?.reachable) throw new Error('The API cannot reach its database: ' + JSON.stringify(health));
const existing = await (async () => {
  const probe = await signIn('Probe');
  return (await probe.as('GET', '/projects?take=1')).total;
})();
if (existing > 0 && !process.argv.includes('--force')) {
  console.log(`\nThe database already has ${existing} project(s). Re-run with --force to add another seed set.`);
  process.exit(0);
}

step('Maintainers sign in with their wallets');
const alice = await signIn('Alice'); // maintains the upstream libraries
const bob = await signIn('Bob'); // maintains express (downstream)
const carol = await signIn('Carol'); // maintains an app built on express

step('Register projects (each repository is looked up on GitHub)');
const reg = async (who, repo, ecosystem, extra = {}) => {
  const p = await who.as('POST', '/projects', { repositoryUrl: `https://github.com/${repo}`, ecosystem, payoutAddress: who.wallet.address, ...extra });
  console.log(`  ${repo.padEnd(28)} repository ${p.repositoryStatus}`);
  return p;
};
const mime = await reg(alice, 'jshttp/mime-types', 'NPM', { description: 'The ultimate JavaScript content-type utility.', packageName: 'mime-types' });
const ptr = await reg(alice, 'pillarjs/path-to-regexp', 'NPM', { description: 'Turn a path string such as /user/:name into a regular expression.', packageName: 'path-to-regexp' });
const send = await reg(alice, 'pillarjs/send', 'NPM', { description: 'Streaming static file server with Range and conditional-GET support.', packageName: 'send' });
const express = await reg(bob, 'expressjs/express', 'NPM', { description: 'Fast, unopinionated, minimalist web framework for Node.js.', packageName: 'express' });
const nest = await reg(carol, 'nestjs/nest', 'NPM', { description: 'A progressive Node.js framework for server-side applications.', packageName: '@nestjs/core' });
const fastapi = await reg(carol, 'fastapi/fastapi', 'PYPI', { description: 'FastAPI framework, high performance, easy to learn.', packageName: 'fastapi' });

step('Declare dependencies (the downstream maintainer declares each edge)');
const dep = async (who, up, down, versionRange, dependencyType = 'RUNTIME') => {
  const d = await who.as('POST', '/dependencies', { upstreamProjectId: up.id, downstreamProjectId: down.id, versionRange, dependencyType });
  console.log(`  ${up.name} -> ${down.name} ${versionRange}`);
  return d;
};
await dep(alice, mime, send, '^2.1.35');
const dPtrExpress = await dep(bob, ptr, express, '^0.1.12');
await dep(bob, send, express, '^0.19.0');
await dep(bob, mime, express, '~2.1.35', 'RUNTIME');
const dExpressNest = await dep(carol, express, nest, '^4.21.0');

step('Bob writes a commitment: WHEN path-to-regexp ships a breaking change, fund the express migration');
const terms = {
  title: 'Fund express migration to path-to-regexp 8',
  description: 'Router rewrite for the new path syntax, then a release.',
  sponsorProjectId: express.id,
  upstreamProjectId: ptr.id,
  downstreamProjectId: express.id,
  trigger: { eventType: 'BREAKING_CHANGE' },
  conditions: { minSeverity: 'MEDIUM', requireMajorVersionBump: true, requireFullFunding: false, requiredApprovals: 1, deadlineDays: 30 },
  action: { type: 'FUND_MIGRATION', amount: '3000', tokenSymbol: 'mUSDC' },
  milestones: [
    { title: 'Router rewrite merged', amount: '2000', deadlineDays: 30, requiredApprovals: 1 },
    { title: 'Release tagged', amount: '1000', deadlineDays: 30, requiredApprovals: 1 },
  ],
};
const check = await bob.as('POST', '/commitments/validate', terms);
console.log(`  validate: ${check.valid ? 'valid' : 'INVALID ' + check.errors.join('; ')}`);
const c1 = await bob.as('POST', '/commitments', terms);
await bob.as('POST', '/escrow/deposits', { commitmentId: c1.id, amount: '3000', txHash: tx(), fromAddress: bob.wallet.address });
await bob.as('POST', `/commitments/${c1.id}/activate`);
console.log(`  ${c1.title}: ACTIVE, deposit recorded (pending confirmation)`);

step('Carol writes a commitment on express, and leaves a second one as a draft');
const c2 = await carol.as('POST', '/commitments', {
  title: 'Security response budget for express',
  sponsorProjectId: nest.id, upstreamProjectId: express.id, downstreamProjectId: nest.id,
  trigger: { eventType: 'SECURITY_ADVISORY' },
  conditions: { minSeverity: 'HIGH', requireMajorVersionBump: false, requireFullFunding: false, requiredApprovals: 1, deadlineDays: 14 },
  action: { type: 'FUND_MIGRATION', amount: '1500', tokenSymbol: 'mUSDC' },
});
await carol.as('POST', `/commitments/${c2.id}/activate`);
await carol.as('POST', '/commitments', {
  title: 'Cover the express 6 upgrade',
  sponsorProjectId: nest.id, upstreamProjectId: express.id, downstreamProjectId: nest.id,
  trigger: { eventType: 'BREAKING_CHANGE' },
  conditions: { minSeverity: null, requireMajorVersionBump: true, requireFullFunding: true, requiredApprovals: 1, deadlineDays: 45 },
  action: { type: 'FUND_MIGRATION', amount: '2500', tokenSymbol: 'mUSDC' },
});
console.log('  one ACTIVE, one DRAFT');

step('Alice registers the upstream breaking change and processes it');
const ev = await alice.as('POST', '/events', {
  projectId: ptr.id, type: 'BREAKING_CHANGE', severity: 'HIGH', source: 'MANUAL',
  title: 'path-to-regexp 8.0.0 drops the legacy path syntax', version: '8.0.0', previousVersion: '0.1.12',
  sourceUrl: 'https://github.com/pillarjs/path-to-regexp/releases/tag/v8.0.0', process: true,
});
const evd = await alice.as('GET', `/events/${ev.id}`);
console.log(`  ${evd.status}; affected ${evd.impactSummary.affectedProjects.length}, triggered ${evd.impactSummary.triggeredCommitmentIds.length}`);

step('Other events: a simulated dry run and a received release');
await alice.as('POST', '/events', { projectId: mime.id, type: 'RELEASE', severity: 'LOW', source: 'MANUAL', title: 'mime-types 2.1.36 released', version: '2.1.36', previousVersion: '2.1.35' });
await alice.as('POST', '/events', { projectId: send.id, type: 'DEPRECATION', severity: 'MEDIUM', source: 'SIMULATED', title: 'send 0.x deprecated (demonstration)', version: '1.0.0', previousVersion: '0.19.0', process: true });

step('Bob submits the migration PR; Alice (upstream maintainer) approves it');
const pr = await bob.as('POST', `/commitments/${c1.id}/migrations`, { prUrl: 'https://github.com/expressjs/express/pull/5595', title: 'Upgrade to path-to-regexp 8', notes: 'Router and tests updated for the new syntax.', milestoneIndex: 0 });
console.log(`  PR #${pr.prNumber}: metadata ${pr.metadataStatus}`);
const elig = await alice.as('GET', `/migrations/${pr.id}/approvals/eligibility`);
console.log(`  Alice can review: ${elig.canReview}${elig.reason ? ' (' + elig.reason + ')' : ''}`);
await alice.as('POST', `/migrations/${pr.id}/approvals`, { decision: 'APPROVE', comment: 'Router changes look right; tests cover the new syntax.' });
const after = await bob.as('GET', `/commitments/${c1.id}`);
const ex = await bob.as('GET', `/executions?commitmentId=${c1.id}`);
console.log(`  commitment ${after.status}; executions ${ex.items.map((x) => x.status).join(', ') || 'none'}`);

step('Overview');
const ov = await bob.as('GET', '/overview');
console.log(`  projects ${ov.projects.active}, dependencies ${ov.dependencies.total}, commitments ${JSON.stringify(ov.commitments.byStatus)}`);

const keys = Object.fromEntries([alice, bob, carol].map((w) => [w.name, { address: w.wallet.address, privateKey: w.wallet.privateKey }]));
writeFileSync(new URL('./.seed-wallets.json', import.meta.url), JSON.stringify(keys, null, 2));
console.log('\nSeeded. Test wallet keys: scripts/.seed-wallets.json (local only, git-ignored).');
