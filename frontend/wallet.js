/*
 * NEXORA wallet helpers: EIP-1193 provider detection, connection, network
 * checks, wallet events, error classification and the transaction lifecycle.
 *
 * Plain script (no build step, CSP script-src 'self'): it defines
 * `NexoraWallet` on the global object. It holds no keys and never asks for a
 * seed phrase; signing always happens in the user's wallet. Tested with
 * node:test in test/wallet.test.mjs against a fake EIP-1193 provider.
 */
(function (root) {
  'use strict';

  const TX_HASH = /^0x[0-9a-fA-F]{64}$/;
  const ADDRESS = /^0x[0-9a-fA-F]{40}$/;
  const ZERO_ADDRESS = '0x' + '0'.repeat(40);

  /** A wallet problem with a stable kind the UI can react to. */
  class WalletError extends Error {
    constructor(kind, message, cause) {
      super(message);
      this.name = 'WalletError';
      this.kind = kind;
      if (cause !== undefined) this.cause = cause;
    }
  }

  const shortAddr = (a) =>
    typeof a === 'string' && a.length > 12 ? a.slice(0, 6) + '…' + a.slice(-4) : a || '';

  const sameAddress = (a, b) =>
    typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();

  /**
   * The injected provider, preferring MetaMask when several wallets inject
   * into `window.ethereum.providers`.
   */
  function getProvider(win) {
    const eth = win && win.ethereum;
    if (!eth) return null;
    if (Array.isArray(eth.providers) && eth.providers.length > 0)
      return eth.providers.find((p) => p && p.isMetaMask) || eth.providers[0];
    return eth;
  }

  /**
   * Calls back with the provider once it exists. Wallets may inject after the
   * page loads and then fire `ethereum#initialized`; after `timeoutMs` without
   * one, calls back with null (no wallet installed).
   */
  function onProviderReady(win, callback, timeoutMs = 3000) {
    const now = getProvider(win);
    if (now) {
      callback(now);
      return () => {};
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      win.removeEventListener('ethereum#initialized', finish);
      clearTimeout(timer);
      callback(getProvider(win));
    };
    win.addEventListener('ethereum#initialized', finish, { once: true });
    const timer = setTimeout(finish, timeoutMs);
    return () => {
      done = true;
      win.removeEventListener('ethereum#initialized', finish);
      clearTimeout(timer);
    };
  }

  const hexChainId = (id) => '0x' + Number(id).toString(16);

  async function readChainId(provider) {
    const hex = await provider.request({ method: 'eth_chainId' });
    const id = Number.parseInt(String(hex), 16);
    if (!Number.isSafeInteger(id)) throw new WalletError('provider', `The wallet reported an invalid chain id (${hex}).`);
    return id;
  }

  /** The innermost error code: MetaMask wraps some errors in `error` or `info.error`. */
  function codeOf(e) {
    if (!e || typeof e !== 'object') return undefined;
    return e.code ?? (e.error && e.error.code) ?? (e.info && e.info.error && e.info.error.code);
  }

  function textOf(e) {
    if (!e) return '';
    if (typeof e === 'string') return e;
    return [
      e.shortMessage,
      e.reason,
      e.info && e.info.error && e.info.error.message,
      e.error && e.error.message,
      e.message,
    ]
      .filter(Boolean)
      .join(' | ');
  }

  /**
   * Maps a wallet, RPC or ethers error to { kind, message }. Kinds:
   * rejected, pending, unavailable, locked, wrong_network, unknown_chain,
   * insufficient_funds, insufficient_balance, allowance, reverted, duplicate,
   * invalid_config, provider, unknown.
   */
  function classifyError(e) {
    if (e instanceof WalletError) return { kind: e.kind, message: e.message };
    const code = codeOf(e);
    const text = textOf(e);
    if (code === 4001 || code === 'ACTION_REJECTED' || /user (rejected|denied)/i.test(text))
      return { kind: 'rejected', message: 'You rejected the request in your wallet. Nothing was sent.' };
    if (code === -32002)
      return { kind: 'pending', message: 'Your wallet already has a request open. Open MetaMask to finish or cancel it.' };
    if (code === 4902) return { kind: 'unknown_chain', message: 'This network is not configured in your wallet.' };
    if (code === 4100)
      return { kind: 'locked', message: 'Your wallet has not authorised NEXORA for this account. Unlock MetaMask and connect again.' };
    if (code === 'INSUFFICIENT_FUNDS' || /insufficient funds|(doesn't|does not) have enough funds/i.test(text))
      return { kind: 'insufficient_funds', message: 'Not enough native token in your wallet to pay for gas.' };
    if (/ERC20InsufficientAllowance|insufficient allowance/i.test(text))
      return {
        kind: 'allowance',
        message: 'The escrow contract is not allowed to move that many tokens. Approve the amount first.',
      };
    if (/ERC20InsufficientBalance|transfer amount exceeds balance/i.test(text))
      return { kind: 'insufficient_balance', message: 'Your wallet does not hold enough of the token.' };
    if (code === 'NETWORK_ERROR' || /network changed/i.test(text))
      return { kind: 'wrong_network', message: 'Your wallet changed network during the request. Check the network and try again.' };
    if (code === 'CALL_EXCEPTION')
      return {
        kind: 'reverted',
        message: 'The contract refused the call' + (e.reason ? `: ${e.reason}` : e.shortMessage ? ` (${e.shortMessage})` : '.'),
      };
    // Otherwise the most specific message (the node's, not ethers' wrapper), kept short.
    const specific =
      (e && e.info && e.info.error && e.info.error.message) ||
      (e && e.error && e.error.message) ||
      (e && e.reason) ||
      (e && e.shortMessage) ||
      (e && e.message) ||
      (typeof e === 'string' ? e : '');
    const msg = String(specific || 'Wallet request failed.');
    return { kind: 'unknown', message: msg.length > 300 ? msg.slice(0, 297) + '…' : msg };
  }

  /** Rethrows any error as a WalletError with a classified kind and message. */
  function toWalletError(e) {
    if (e instanceof WalletError) return e;
    const c = classifyError(e);
    return new WalletError(c.kind, c.message, e);
  }

  /**
   * The wallet's current account. With `prompt`, asks the user to connect
   * (eth_requestAccounts); without, only reads already-authorised accounts
   * (eth_accounts), which is what a page refresh may do.
   */
  async function connect(provider, { prompt = true } = {}) {
    if (!provider) throw new WalletError('unavailable', 'No browser wallet found. Install MetaMask to continue.');
    let accounts;
    try {
      accounts = await provider.request({ method: prompt ? 'eth_requestAccounts' : 'eth_accounts' });
    } catch (e) {
      throw toWalletError(e);
    }
    const account = Array.isArray(accounts) ? accounts[0] : undefined;
    if (!account) {
      if (!prompt) return null;
      throw new WalletError('locked', 'Your wallet returned no account. Unlock MetaMask and try again.');
    }
    if (!ADDRESS.test(account)) throw new WalletError('provider', `The wallet returned an invalid address (${account}).`);
    return account;
  }

  /**
   * Makes sure the wallet is on `cfg.chainId`: asks it to switch, and when the
   * network is unknown to the wallet, asks it to add the network from the
   * server's public configuration. Throws `wrong_network` if the wallet ends
   * up anywhere else (so callers block transactions).
   */
  async function ensureChain(provider, cfg) {
    if (!provider) throw new WalletError('unavailable', 'No browser wallet found. Install MetaMask to continue.');
    const want = Number(cfg.chainId);
    const name = cfg.chainName || `chain ${want}`;
    if ((await readChainId(provider)) === want) return want;
    try {
      await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hexChainId(want) }] });
    } catch (e) {
      const c = classifyError(e);
      if (c.kind === 'unknown_chain') {
        if (!cfg.publicRpcUrl)
          throw new WalletError(
            'wrong_network',
            `${name} is not configured in your wallet and the server publishes no public RPC URL to add it. Add ${name} (chain id ${want}) in MetaMask manually.`,
          );
        try {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: hexChainId(want),
                chainName: name,
                nativeCurrency: cfg.nativeCurrency,
                rpcUrls: [cfg.publicRpcUrl],
                blockExplorerUrls: cfg.explorerUrl ? [cfg.explorerUrl] : undefined,
              },
            ],
          });
        } catch (addError) {
          const a = classifyError(addError);
          throw new WalletError(
            'wrong_network',
            a.kind === 'rejected'
              ? `You declined to add ${name}. Transactions stay blocked until your wallet is on ${name}.`
              : `Could not add ${name} to your wallet: ${a.message}`,
            addError,
          );
        }
      } else if (c.kind === 'rejected') {
        throw new WalletError(
          'wrong_network',
          `You declined the switch to ${name}. Transactions stay blocked until your wallet is on ${name}.`,
          e,
        );
      } else {
        throw new WalletError('wrong_network', `Could not switch your wallet to ${name}: ${c.message}`, e);
      }
    }
    const now = await readChainId(provider);
    if (now !== want)
      throw new WalletError('wrong_network', `Your wallet is on chain ${now}, not ${name} (${want}).`);
    return now;
  }

  /**
   * Subscribes to the EIP-1193 events NEXORA reacts to. Returns a function
   * that removes exactly these listeners.
   */
  function watch(provider, { onAccounts, onChain, onDisconnect } = {}) {
    if (!provider || typeof provider.on !== 'function') return () => {};
    const handlers = [];
    const add = (event, fn) => {
      if (!fn) return;
      provider.on(event, fn);
      handlers.push([event, fn]);
    };
    add('accountsChanged', onAccounts && ((accounts) => onAccounts(Array.isArray(accounts) ? accounts : [])));
    add('chainChanged', onChain && ((hex) => onChain(Number.parseInt(String(hex), 16))));
    add('disconnect', onDisconnect && ((error) => onDisconnect(error)));
    return () => {
      const off = (provider.removeListener || provider.off || (() => {})).bind(provider);
      for (const [event, fn] of handlers) off(event, fn);
      handlers.length = 0;
    };
  }

  /**
   * The top-bar wallet button. `state`: { available, status: 'idle' |
   * 'connecting' | 'failed', account (wallet), chainId (wallet),
   * expectedChainId, sessionAddress (signed-in wallet), localWallet }.
   */
  function buttonState(state) {
    const s = state || {};
    if (s.status === 'connecting') return { kind: 'connecting', label: 'Connecting…' };
    if (s.status === 'failed' && !s.sessionAddress) return { kind: 'failed', label: 'Connection Failed' };
    if (!s.sessionAddress) return { kind: 'disconnected', label: 'Connect Wallet' };
    // accountsKnown: the wallet has answered eth_accounts (or sent accountsChanged)
    // since the page loaded, so an empty list means locked, not "not asked yet".
    if (!s.localWallet && s.available && s.accountsKnown && !s.account)
      return { kind: 'locked', label: 'Wallet Locked', title: 'MetaMask is locked or not connected to NEXORA. Click to reconnect.' };
    if (!s.localWallet && s.account) {
      if (!sameAddress(s.account, s.sessionAddress))
        return { kind: 'mismatch', label: 'Wrong Account', title: `MetaMask is on ${shortAddr(s.account)}; you signed in as ${shortAddr(s.sessionAddress)}.` };
      if (s.expectedChainId && s.chainId && s.chainId !== s.expectedChainId)
        return { kind: 'wrong_network', label: 'Wrong Network', title: `Wallet on chain ${s.chainId}; NEXORA uses chain ${s.expectedChainId}.` };
    }
    return { kind: 'connected', label: 'Connected: ' + shortAddr(s.sessionAddress) };
  }

  function explorerBase(cfg) {
    const base = cfg && typeof cfg.explorerUrl === 'string' ? cfg.explorerUrl.trim().replace(/\/+$/, '') : '';
    return base.startsWith('https://') ? base : null;
  }

  /** Block-explorer link for a transaction hash, or null (no explorer or bad hash). */
  function explorerTx(cfg, hash) {
    const base = explorerBase(cfg);
    return base && TX_HASH.test(String(hash)) ? `${base}/tx/${hash}` : null;
  }

  function explorerAddress(cfg, address) {
    const base = explorerBase(cfg);
    return base && ADDRESS.test(String(address)) ? `${base}/address/${address}` : null;
  }

  /** Throws invalid_config unless `address` is a non-zero 20-byte hex address. */
  function requireAddress(address, label) {
    if (typeof address !== 'string' || !ADDRESS.test(address) || address.toLowerCase() === ZERO_ADDRESS)
      throw new WalletError('invalid_config', `${label} is not configured on this server (no valid contract address).`);
    return address;
  }

  /**
   * Runs wallet transactions one at a time per key, with this lifecycle:
   * estimate gas (surfaces reverts before the wallet prompt) → the wallet
   * signs and sends → pending → wait for the receipt → success only for a
   * receipt with status 1. `onState(state, info)` receives 'estimating',
   * 'signing', 'pending' ({ hash }), 'confirmed' ({ hash, blockNumber,
   * confirmations }) or 'failed' ({ hash?, kind, message }).
   */
  function createTxRunner() {
    const inFlight = new Set();
    async function run(key, { estimate, send, onState = () => {} }) {
      if (inFlight.has(key))
        throw new WalletError('duplicate', 'This transaction is already in progress. Wait for it to finish.');
      inFlight.add(key);
      let hash;
      try {
        if (estimate) {
          onState('estimating');
          await estimate();
        }
        onState('signing');
        const tx = await send();
        hash = tx && tx.hash;
        if (!TX_HASH.test(String(hash))) throw new WalletError('provider', 'The wallet returned no transaction hash.');
        onState('pending', { hash });
        const receipt = await tx.wait();
        if (!receipt) throw new WalletError('provider', `No receipt for ${hash}; check the explorer before retrying.`);
        if (receipt.status !== 1)
          throw new WalletError('reverted', `The transaction ${shortAddr(hash)} reverted on-chain.`);
        // A mined receipt has at least one confirmation; a provider whose
        // cached block number lags the receipt would otherwise report 0.
        const reported =
          typeof receipt.confirmations === 'function' ? await receipt.confirmations() : receipt.confirmations;
        const confirmations = Math.max(1, Number(reported) || 0);
        onState('confirmed', { hash, blockNumber: receipt.blockNumber, confirmations });
        return receipt;
      } catch (e) {
        const err = toWalletError(e);
        onState('failed', { hash, kind: err.kind, message: err.message });
        throw err;
      } finally {
        inFlight.delete(key);
      }
    }
    return { run, busy: (key) => inFlight.has(key) };
  }

  const EIP712_DOMAIN_FIELDS = { name: 'string', version: 'string', chainId: 'uint256', verifyingContract: 'address', salt: 'bytes32' };

  /**
   * The JSON payload for eth_signTypedData_v4 from the API's typed data
   * ({ domain, types, primaryType, message }; `types` without EIP712Domain).
   * EIP712Domain lists only the fields the domain actually has, in the
   * standard order, so the wallet hashes exactly what the contract does.
   */
  function typedDataPayload(td) {
    if (!td || !td.domain || !td.types || !td.primaryType || !td.message)
      throw new WalletError('invalid_config', 'The release approval data from the server is incomplete.');
    const EIP712Domain = Object.keys(EIP712_DOMAIN_FIELDS)
      .filter((k) => td.domain[k] !== undefined)
      .map((k) => ({ name: k, type: EIP712_DOMAIN_FIELDS[k] }));
    return JSON.stringify({ domain: td.domain, types: { EIP712Domain, ...td.types }, primaryType: td.primaryType, message: td.message });
  }

  /** EIP-712 signature by `account` through the browser wallet (eth_signTypedData_v4); errors are classified. */
  async function signTypedData(provider, account, td) {
    if (!provider) throw new WalletError('unavailable', 'No browser wallet found. Install MetaMask to continue.');
    const payload = typedDataPayload(td);
    try {
      return await provider.request({ method: 'eth_signTypedData_v4', params: [account, payload] });
    } catch (e) {
      throw toWalletError(e);
    }
  }

  const api = {
    WalletError,
    shortAddr,
    sameAddress,
    getProvider,
    onProviderReady,
    hexChainId,
    readChainId,
    classifyError,
    toWalletError,
    connect,
    ensureChain,
    watch,
    buttonState,
    explorerTx,
    explorerAddress,
    requireAddress,
    createTxRunner,
    typedDataPayload,
    signTypedData,
  };
  root.NexoraWallet = Object.freeze(api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
