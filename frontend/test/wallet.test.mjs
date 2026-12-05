// Unit tests for frontend/wallet.js (node:test, no dependencies).
// These use a fake EIP-1193 provider: they test NEXORA's handling of wallet
// responses, not MetaMask itself, and send no real transactions.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../wallet.js', import.meta.url), 'utf8');
const sandbox = { setTimeout, clearTimeout };
vm.runInNewContext(source, sandbox);
const W = sandbox.NexoraWallet;

const A = '0x1111111111111111111111111111111111111111';
const B = '0x2222222222222222222222222222222222222222';
const HASH = '0x' + 'ab'.repeat(32);
const CFG = {
  chainId: 80002,
  chainName: 'Polygon Amoy',
  nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
  publicRpcUrl: 'https://rpc-amoy.polygon.technology',
  explorerUrl: 'https://amoy.polygonscan.com/',
};

/** In-memory EIP-1193 provider: scripted answers per method, real events. */
function fakeProvider({ accounts = [A], chainId = 80002, known = [80002, 31337], answers = {} } = {}) {
  const listeners = new Map();
  const calls = [];
  const p = {
    isMetaMask: true,
    chainId,
    accounts,
    calls,
    async request({ method, params }) {
      calls.push(method);
      if (answers[method]) return answers[method](params, p);
      switch (method) {
        case 'eth_requestAccounts':
        case 'eth_accounts':
          return p.accounts;
        case 'eth_chainId':
          return '0x' + p.chainId.toString(16);
        case 'wallet_switchEthereumChain': {
          const id = parseInt(params[0].chainId, 16);
          if (!known.includes(id)) throw Object.assign(new Error('Unrecognized chain'), { code: 4902 });
          p.chainId = id;
          return null;
        }
        case 'wallet_addEthereumChain':
          known.push(parseInt(params[0].chainId, 16));
          p.chainId = parseInt(params[0].chainId, 16);
          return null;
        default:
          throw new Error('unexpected ' + method);
      }
    },
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(fn);
    },
    removeListener(event, fn) {
      listeners.get(event)?.delete(fn);
    },
    emit(event, arg) {
      for (const fn of listeners.get(event) ?? []) fn(arg);
    },
    count: (event) => listeners.get(event)?.size ?? 0,
  };
  return p;
}

const rejected = () => Object.assign(new Error('User rejected the request.'), { code: 4001 });

test('MetaMask unavailable: no provider, connect and network calls fail clearly', async () => {
  assert.equal(W.getProvider({}), null);
  await assert.rejects(W.connect(null), (e) => e.kind === 'unavailable' && /Install MetaMask/.test(e.message));
  await assert.rejects(W.ensureChain(null, CFG), (e) => e.kind === 'unavailable');
});

test('prefers MetaMask when several wallets inject providers', () => {
  const other = { isMetaMask: false }, mm = { isMetaMask: true };
  assert.equal(W.getProvider({ ethereum: { providers: [other, mm] } }), mm);
  const single = fakeProvider();
  assert.equal(W.getProvider({ ethereum: single }), single);
});

test('waits for a late-injected wallet (ethereum#initialized), or gives up after the timeout', async () => {
  const win = new EventTarget();
  const got = new Promise((resolve) => W.onProviderReady(win, resolve, 1000));
  win.ethereum = fakeProvider();
  win.dispatchEvent(new Event('ethereum#initialized'));
  assert.equal(await got, win.ethereum);
  const none = await new Promise((resolve) => W.onProviderReady(new EventTarget(), resolve, 10));
  assert.equal(none, null);
});

test('connection success returns the first account; a silent check never prompts', async () => {
  const p = fakeProvider();
  assert.equal(await W.connect(p), A);
  assert.deepEqual(p.calls, ['eth_requestAccounts']);
  assert.equal(await W.connect(p, { prompt: false }), A);
  assert.equal(p.calls.at(-1), 'eth_accounts');
});

test('connection rejection, locked wallet and a pending request are reported as such', async () => {
  const p = fakeProvider({ answers: { eth_requestAccounts: () => Promise.reject(rejected()) } });
  await assert.rejects(W.connect(p), (e) => e.kind === 'rejected' && /Nothing was sent/.test(e.message));
  const locked = fakeProvider({ accounts: [] });
  await assert.rejects(W.connect(locked), (e) => e.kind === 'locked');
  assert.equal(await W.connect(locked, { prompt: false }), null);
  const busy = fakeProvider({ answers: { eth_requestAccounts: () => Promise.reject({ code: -32002 }) } });
  await assert.rejects(W.connect(busy), (e) => e.kind === 'pending');
  const bad = fakeProvider({ accounts: ['not-an-address'] });
  await assert.rejects(W.connect(bad), (e) => e.kind === 'provider');
});

test('right network: no switch requested', async () => {
  const p = fakeProvider({ chainId: 80002 });
  assert.equal(await W.ensureChain(p, CFG), 80002);
  assert.ok(!p.calls.includes('wallet_switchEthereumChain'));
});

test('wrong network: switches to the configured chain', async () => {
  const p = fakeProvider({ chainId: 1 });
  assert.equal(await W.ensureChain(p, CFG), 80002);
  assert.ok(p.calls.includes('wallet_switchEthereumChain'));
});

test('unknown network: asks the wallet to add it from the public config, then verifies', async () => {
  const p = fakeProvider({ chainId: 1, known: [1] });
  let added;
  const orig = p.request;
  p.request = (args) => {
    if (args.method === 'wallet_addEthereumChain') added = args.params[0];
    return orig(args);
  };
  assert.equal(await W.ensureChain(p, CFG), 80002);
  assert.equal(added.chainId, '0x13882');
  assert.deepEqual([...added.rpcUrls], [CFG.publicRpcUrl]);
  assert.deepEqual([...added.blockExplorerUrls], [CFG.explorerUrl]);
  // Without a public RPC URL there is nothing safe to add.
  const q = fakeProvider({ chainId: 1, known: [1] });
  await assert.rejects(W.ensureChain(q, { ...CFG, publicRpcUrl: null }), (e) => e.kind === 'wrong_network' && /manually/.test(e.message));
});

test('a rejected network switch blocks transactions with a clear error', async () => {
  const p = fakeProvider({ chainId: 1, answers: { wallet_switchEthereumChain: () => Promise.reject(rejected()) } });
  await assert.rejects(
    W.ensureChain(p, CFG),
    (e) => e.kind === 'wrong_network' && /declined the switch to Polygon Amoy/.test(e.message),
  );
  // A wallet that claims success but stays elsewhere is still refused.
  const liar = fakeProvider({ chainId: 1, answers: { wallet_switchEthereumChain: () => null } });
  await assert.rejects(W.ensureChain(liar, CFG), (e) => e.kind === 'wrong_network' && /chain 1/.test(e.message));
});

test('account switching, network switching and disconnect events reach the handlers; cleanup removes them', () => {
  const p = fakeProvider();
  const seen = [];
  const stop = W.watch(p, {
    onAccounts: (a) => seen.push(['accounts', a[0] ?? null]),
    onChain: (id) => seen.push(['chain', id]),
    onDisconnect: () => seen.push(['disconnect']),
  });
  p.emit('accountsChanged', [B]);
  p.emit('accountsChanged', []); // locked or disconnected from the site
  p.emit('chainChanged', '0x7a69');
  p.emit('disconnect', { code: 4900 });
  assert.deepEqual(seen, [['accounts', B], ['accounts', null], ['chain', 31337], ['disconnect']]);
  stop();
  assert.equal(p.count('accountsChanged') + p.count('chainChanged') + p.count('disconnect'), 0);
  p.emit('accountsChanged', [A]);
  assert.equal(seen.length, 4);
});

test('wallet button states', () => {
  const base = { available: true, expectedChainId: 80002 };
  assert.equal(W.buttonState({ ...base, status: 'idle' }).label, 'Connect Wallet');
  assert.equal(W.buttonState({ ...base, status: 'connecting' }).label, 'Connecting…');
  assert.equal(W.buttonState({ ...base, status: 'failed' }).label, 'Connection Failed');
  const ok = { ...base, status: 'idle', sessionAddress: A, account: A, chainId: 80002 };
  assert.equal(W.buttonState(ok).label, 'Connected: 0x1111…1111');
  assert.equal(W.buttonState({ ...ok, chainId: 1 }).label, 'Wrong Network');
  assert.equal(W.buttonState({ ...ok, account: B }).label, 'Wrong Account');
  // Locked or disconnected MetaMask, once the wallet has answered; not while the page is still asking.
  assert.equal(W.buttonState({ ...ok, account: null, accountsKnown: true }).label, 'Wallet Locked');
  assert.equal(W.buttonState({ ...ok, account: null }).kind, 'connected');
  assert.equal(W.buttonState({ ...ok, account: null, accountsKnown: true, available: false }).kind, 'connected');
  // A local test wallet has no MetaMask state to compare.
  assert.equal(W.buttonState({ ...ok, account: B, chainId: 1, localWallet: true }).kind, 'connected');
});

test('error classification: rejection, gas, allowance, balance, revert', () => {
  const k = (e) => W.classifyError(e).kind;
  assert.equal(k({ code: 'ACTION_REJECTED' }), 'rejected');
  assert.equal(k({ info: { error: { code: 4001, message: 'User denied transaction signature.' } } }), 'rejected');
  assert.equal(k({ code: 'INSUFFICIENT_FUNDS' }), 'insufficient_funds');
  assert.equal(k(new Error('insufficient funds for gas * price + value')), 'insufficient_funds');
  assert.equal(k({ code: 'CALL_EXCEPTION', shortMessage: 'execution reverted: ERC20InsufficientAllowance(...)' }), 'allowance');
  assert.equal(k({ code: 'CALL_EXCEPTION', reason: 'ERC20InsufficientBalance' }), 'insufficient_balance');
  const revert = W.classifyError({ code: 'CALL_EXCEPTION', reason: 'NotOwner' });
  assert.equal(revert.kind, 'reverted');
  assert.match(revert.message, /NotOwner/);
  assert.equal(k({ code: 'NETWORK_ERROR' }), 'wrong_network');
  // Hardhat's wording, wrapped by ethers as UNKNOWN_ERROR (seen in the browser check).
  const hh = "Sender doesn't have enough funds to send tx. The max upfront cost is: 470445217345590 and the sender's balance is: 0.";
  assert.equal(k({ code: 'UNKNOWN_ERROR', shortMessage: 'could not coalesce error', error: { code: -32000, message: hh } }), 'insufficient_funds');
  // Unrecognised errors show the node's message, not ethers' wrapper, capped.
  const u = W.classifyError({ code: 'UNKNOWN_ERROR', shortMessage: 'could not coalesce error', error: { message: 'nonce too low' } });
  assert.deepEqual({ ...u }, { kind: 'unknown', message: 'nonce too low' });
  assert.ok(W.classifyError(new Error('x'.repeat(2000))).message.length <= 300);
});

test('explorer links only for an https explorer and well-formed values', () => {
  assert.equal(W.explorerTx(CFG, HASH), `https://amoy.polygonscan.com/tx/${HASH}`);
  assert.equal(W.explorerAddress(CFG, A), `https://amoy.polygonscan.com/address/${A}`);
  assert.equal(W.explorerTx({ explorerUrl: null }, HASH), null); // local chain
  assert.equal(W.explorerTx({ explorerUrl: 'javascript:alert(1)' }, HASH), null);
  assert.equal(W.explorerTx(CFG, '0xdead'), null);
});

test('contract addresses must be configured and non-zero', () => {
  assert.equal(W.requireAddress(A, 'EscrowManager'), A);
  for (const bad of [undefined, '', '0x123', '0x' + '0'.repeat(40)])
    assert.throws(() => W.requireAddress(bad, 'EscrowManager'), (e) => e.kind === 'invalid_config');
});

// ---- transaction lifecycle ------------------------------------------------

const receipt = (status, blockNumber = 7) => ({ status, blockNumber, confirmations: async () => 1 });
const tx = (r) => ({ hash: HASH, wait: async () => r });

test('deposit transaction: estimate → sign → pending → confirmed, success only after a status-1 receipt', async () => {
  const runner = W.createTxRunner();
  const states = [];
  const r = await runner.run('deposit:c1', {
    estimate: async () => 21000n,
    send: async () => tx(receipt(1)),
    onState: (s, info) => states.push([s, info?.hash ?? null]),
  });
  assert.equal(r.status, 1);
  assert.deepEqual(states.map((s) => s[0]), ['estimating', 'signing', 'pending', 'confirmed']);
  assert.equal(states[2][1], HASH);
  assert.equal(states[3][1], HASH);
});

test('a confirmed transaction reports at least one confirmation, even from a lagging provider', async () => {
  for (const reported of [async () => 0, async () => -1, undefined, 3]) {
    const states = [];
    await W.createTxRunner().run('approve:c1', {
      send: async () => tx({ status: 1, blockNumber: 9, confirmations: reported }),
      onState: (s, info) => states.push([s, info]),
    });
    const [, info] = states.find(([s]) => s === 'confirmed');
    assert.equal(info.blockNumber, 9);
    assert.equal(info.confirmations, reported === 3 ? 3 : 1);
  }
});

test('a failing gas estimate (e.g. missing allowance) stops before the wallet prompt', async () => {
  const runner = W.createTxRunner();
  let sent = false;
  await assert.rejects(
    runner.run('deposit:c1', {
      estimate: async () => {
        throw { code: 'CALL_EXCEPTION', shortMessage: 'execution reverted: ERC20InsufficientAllowance' };
      },
      send: async () => {
        sent = true;
      },
    }),
    (e) => e.kind === 'allowance',
  );
  assert.equal(sent, false);
});

test('transaction rejected in the wallet: failed state, nothing pending', async () => {
  const runner = W.createTxRunner();
  const states = [];
  await assert.rejects(
    runner.run('refund:c1', { send: () => Promise.reject({ code: 'ACTION_REJECTED' }), onState: (s) => states.push(s) }),
    (e) => e.kind === 'rejected',
  );
  assert.deepEqual(states, ['signing', 'failed']);
});

test('failed transaction: a status-0 receipt is never reported as success', async () => {
  const runner = W.createTxRunner();
  const states = [];
  await assert.rejects(
    runner.run('release:c1', { send: async () => tx(receipt(0)), onState: (s) => states.push(s) }),
    (e) => e.kind === 'reverted',
  );
  assert.ok(!states.includes('confirmed'));
  // ethers v6 throws CALL_EXCEPTION from wait() for a reverted receipt.
  await assert.rejects(
    runner.run('release:c1', {
      send: async () => ({ hash: HASH, wait: () => Promise.reject({ code: 'CALL_EXCEPTION', reason: 'BadSignature' }) }),
    }),
    (e) => e.kind === 'reverted' && /BadSignature/.test(e.message),
  );
  // No hash, or no receipt: not a success either.
  await assert.rejects(runner.run('x', { send: async () => ({ wait: async () => receipt(1) }) }), (e) => e.kind === 'provider');
  await assert.rejects(runner.run('x', { send: async () => tx(null) }), (e) => e.kind === 'provider');
});

test('duplicate submission is refused while the first is in flight, allowed after', async () => {
  const runner = W.createTxRunner();
  let finish;
  const first = runner.run('deposit:c1', {
    send: async () => ({ hash: HASH, wait: () => new Promise((resolve) => (finish = () => resolve(receipt(1)))) }),
  });
  await new Promise((r) => setImmediate(r));
  assert.equal(runner.busy('deposit:c1'), true);
  await assert.rejects(runner.run('deposit:c1', { send: async () => tx(receipt(1)) }), (e) => e.kind === 'duplicate');
  // Other transactions are not blocked.
  await runner.run('approve:c1', { send: async () => tx(receipt(1)) });
  finish();
  await first;
  assert.equal(runner.busy('deposit:c1'), false);
  await runner.run('deposit:c1', { send: async () => tx(receipt(1)) });
});

// ---- EIP-712 release approvals ---------------------------------------------

const TD = {
  domain: { name: 'NEXORA Escrow', version: '1', chainId: 80002, verifyingContract: A },
  types: { ReleaseApproval: [{ name: 'commitmentId', type: 'uint256' }] },
  primaryType: 'ReleaseApproval',
  message: { commitmentId: '7' },
};

test('typed data payload: EIP712Domain lists exactly the domain fields, in the standard order', () => {
  const p = JSON.parse(W.typedDataPayload(TD));
  assert.deepEqual(p.types.EIP712Domain, [
    { name: 'name', type: 'string' },
    { name: 'version', type: 'string' },
    { name: 'chainId', type: 'uint256' },
    { name: 'verifyingContract', type: 'address' },
  ]);
  assert.deepEqual(p.types.ReleaseApproval, TD.types.ReleaseApproval);
  assert.equal(p.primaryType, 'ReleaseApproval');
  assert.deepEqual(p.message, TD.message);
  const noVersion = JSON.parse(W.typedDataPayload({ ...TD, domain: { name: 'X', chainId: 1 } }));
  assert.deepEqual(noVersion.types.EIP712Domain.map((f) => f.name), ['name', 'chainId']);
  assert.throws(() => W.typedDataPayload({ domain: {}, types: {} }), (e) => e.kind === 'invalid_config');
});

test('signTypedData: asks the wallet with eth_signTypedData_v4 for the given account', async () => {
  const p = fakeProvider({ answers: { eth_signTypedData_v4: (params) => (params[0] === A && JSON.parse(params[1]).primaryType === 'ReleaseApproval' ? '0x' + '11'.repeat(65) : null) } });
  assert.equal(await W.signTypedData(p, A, TD), '0x' + '11'.repeat(65));
});

test('signTypedData: a rejection in the wallet is reported as such', async () => {
  const p = fakeProvider({ answers: { eth_signTypedData_v4: () => { throw { code: 4001, message: 'User denied message signature.' }; } } });
  await assert.rejects(W.signTypedData(p, A, TD), (e) => e.kind === 'rejected');
  await assert.rejects(W.signTypedData(null, A, TD), (e) => e.kind === 'unavailable');
});
