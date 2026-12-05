import type { ConfigService } from '@nestjs/config';
import { keccak256 } from 'ethers';
import type { ChainSettings } from '../../config/env.validation.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import {
  ChainClientService,
  ChainUnavailableError,
} from './chain-client.service.js';

// Hardhat's public development keys (they hold only local test ETH).
const KEY0 =
  '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const ADDR0 = '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266';
const KEY1 =
  '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d';
const ADDR1 = '0x70997970c51812dc3a010c7d01b50e0d17dc79c8';

const REGISTRY = '0x' + '1'.repeat(40);
const ESCROW = '0x' + '2'.repeat(40);
const TOKEN = '0x' + '3'.repeat(40);
const RPC = 'https://rpc.example.test/v2/secret-key-123456';
const CODE = '0x6080604052';

function settings(over: Partial<ChainSettings> = {}): ChainSettings {
  return {
    enabled: true,
    chainId: 31337,
    rpcUrl: RPC,
    registryAddress: REGISTRY,
    escrowAddress: ESCROW,
    startBlock: 0,
    finality: 1,
    pollIntervalMs: 0,
    logBlockRange: 1000,
    faucetAmount: '1000',
    faucetCooldownSeconds: 60,
    ...over,
  };
}

/** A fake JSON-RPC provider and contract bindings; nothing touches a network. */
function chain({
  chainIdHex = '0x7a69',
  code = { [REGISTRY]: CODE, [ESCROW]: CODE, [TOKEN]: CODE } as Record<
    string,
    string
  >,
  boundEscrow = ESCROW,
  escrowRegistry = REGISTRY,
  roles = {} as Record<string, boolean>, // `${contract}:${role}:${account}`
  tokenOwner = ADDR0,
  deployments = [] as {
    id: string;
    name: string;
    address: string;
    codeHash: string;
  }[],
} = {}) {
  const provider = {
    send: vi.fn(async (method: string) => {
      if (method !== 'eth_chainId') throw new Error(`unexpected ${method}`);
      return chainIdHex;
    }),
    getCode: vi.fn(async (address: string) => code[address] ?? '0x'),
    getBlockNumber: vi.fn(async () => 100),
    getBlock: vi.fn(async () => ({ number: 90 })),
    destroy: vi.fn(),
  };
  const fn =
    (impl: (...args: unknown[]) => unknown) =>
    async (...args: unknown[]) =>
      impl(...args);
  const hasRole = (name: string) =>
    fn(
      (role, account) =>
        roles[`${name}:${String(role)}:${String(account)}`] ?? false,
    );
  const registry = {
    getFunction: (n: string) =>
      ({
        escrowManager: fn(() => boundEscrow),
        TRIGGER_ROLE: fn(() => 'TRIGGER'),
        hasRole: hasRole('registry'),
      })[n]!,
  };
  const escrow = {
    getFunction: (n: string) =>
      ({ registry: fn(() => escrowRegistry), hasRole: hasRole('escrow') })[n]!,
  };
  const token = {
    getFunction: (n: string) =>
      ({ owner: fn(() => tokenOwner), decimals: fn(() => 6n) })[n]!,
  };
  const db = {
    contractDeployment: {
      findUnique: vi.fn(
        async ({ where }: { where: { chainId_name: { name: string } } }) =>
          deployments.find((d) => d.name === where.chainId_name.name) ?? null,
      ),
      create: vi.fn(async () => ({})),
      update: vi.fn(async () => ({})),
    },
  };
  return { provider, registry, escrow, token, db };
}

function service(over: Partial<ChainSettings> = {}, fake = chain()) {
  const config = { get: () => settings(over) } as unknown as ConfigService<
    never,
    true
  >;
  const svc = new ChainClientService(config, {
    client: fake.db,
  } as unknown as PrismaService);
  Object.defineProperty(svc, 'provider', { get: () => fake.provider });
  svc.registry = (() => fake.registry) as never;
  svc.escrow = (() => fake.escrow) as never;
  svc.token = (() => fake.token) as never;
  return { svc, fake };
}

describe('ChainClientService when disabled', () => {
  it('reports why and refuses every chain operation', async () => {
    const config = {
      get: () => settings({ enabled: false }),
    } as unknown as ConfigService<never, true>;
    const svc = new ChainClientService(config, {} as PrismaService);
    expect(svc.getHealth()).toMatchObject({
      enabled: false,
      healthy: false,
      problems: [expect.stringContaining('BLOCKCHAIN_ENABLED is not true')],
    });
    expect(() => svc.provider).toThrow(ChainUnavailableError);
    await expect(svc.ensureHealthy()).rejects.toThrow('disabled');
    expect((await svc.verify()).healthy).toBe(false);
  });

  it('requires contract addresses', () => {
    const config = {
      get: () => settings({ registryAddress: undefined }),
    } as unknown as ConfigService<never, true>;
    const svc = new ChainClientService(config, {} as PrismaService);
    expect(() => svc.registryAddress).toThrow(
      'Contract address not configured',
    );
    expect(svc.escrowAddress).toBe(ESCROW);
  });
});

describe('ChainClientService signers', () => {
  it('exposes signer addresses, never keys, in health', () => {
    const { svc } = service({
      oraclePrivateKey: KEY0,
      relayerPrivateKey: KEY1,
    });
    const health = svc.getHealth();
    expect(health.signers).toEqual({
      oracle: ADDR0,
      relayer: ADDR1,
      faucet: null,
    });
    expect(JSON.stringify(health)).not.toContain(KEY0.slice(2));
    expect(svc.faucetSigner()).toBeNull();
    expect(svc.oracleSigner()?.address.toLowerCase()).toBe(ADDR0);
  });

  it('returns a copy of health that callers cannot mutate', () => {
    const { svc } = service();
    svc.getHealth().problems.push('tampered');
    expect(svc.getHealth().problems).toEqual(['Not verified yet']);
  });
});

describe('ChainClientService.verify', () => {
  it('is healthy when chain id, code and bindings match, and records the deployment', async () => {
    const { svc, fake } = service();
    const health = await svc.verify();
    expect(health).toMatchObject({
      healthy: true,
      rpcChainId: 31337,
      problems: [],
    });
    expect(fake.db.contractDeployment.create).toHaveBeenCalledTimes(2);
    expect(fake.db.contractDeployment.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        chainId: 31337,
        name: 'CommitmentRegistry',
        address: REGISTRY,
        codeHash: keccak256(CODE),
      }),
    });
  });

  it('refuses an RPC endpoint serving another chain, without reading contracts', async () => {
    const { svc, fake } = service({}, chain({ chainIdHex: '0x13882' }));
    const health = await svc.verify();
    expect(health.healthy).toBe(false);
    expect(health.rpcChainId).toBe(80002);
    expect(health.problems).toEqual([
      'RPC endpoint serves chain id 80002, expected CHAIN_ID 31337',
    ]);
    expect(fake.provider.getCode).not.toHaveBeenCalled();
  });

  it('reports an unreachable endpoint without leaking the RPC URL', async () => {
    const fake = chain();
    fake.provider.send.mockRejectedValue(new Error(`request to ${RPC} failed`));
    const { svc } = service({}, fake);
    const health = await svc.verify();
    expect(health.problems[0]).toMatch(
      /^RPC endpoint unreachable: request to \[CHAIN_RPC_URL\] failed$/,
    );
    expect(JSON.stringify(health)).not.toContain('secret-key');
  });

  it('reports missing contract code and mismatched bindings', async () => {
    const noCode = await service(
      {},
      chain({ code: { [REGISTRY]: CODE } }),
    ).svc.verify();
    expect(noCode.problems).toEqual([
      `No contract code for EscrowManager at ${ESCROW}`,
    ]);

    const unbound = await service(
      {},
      chain({ boundEscrow: TOKEN, escrowRegistry: TOKEN }),
    ).svc.verify();
    expect(unbound.problems).toEqual([
      `CommitmentRegistry is bound to escrow ${TOKEN}, not ESCROW_MANAGER_ADDRESS`,
      `EscrowManager points at registry ${TOKEN}, not COMMITMENT_REGISTRY_ADDRESS`,
    ]);
  });

  it('checks signer roles: oracle needs TRIGGER_ROLE only, relayer holds nothing', async () => {
    const ZERO = '0x' + '0'.repeat(64);
    const missingRole = await service({ oraclePrivateKey: KEY0 }).svc.verify();
    expect(missingRole.problems).toEqual([
      `Oracle ${ADDR0} does not hold TRIGGER_ROLE`,
    ]);

    const tooPowerful = await service(
      { oraclePrivateKey: KEY0, relayerPrivateKey: KEY1 },
      chain({
        roles: {
          [`registry:TRIGGER:${ADDR0}`]: true,
          [`registry:${ZERO}:${ADDR0}`]: true,
          [`escrow:${ZERO}:${ADDR1}`]: true,
        },
      }),
    ).svc.verify();
    expect(tooPowerful.problems).toEqual([
      `Oracle ${ADDR0} holds the registry admin role; use a key with TRIGGER_ROLE only`,
      `Relayer ${ADDR1} holds the escrow admin role; the relayer key must hold no roles`,
    ]);

    const ok = await service(
      { oraclePrivateKey: KEY0 },
      chain({ roles: { [`registry:TRIGGER:${ADDR0}`]: true } }),
    ).svc.verify();
    expect(ok.healthy).toBe(true);
  });

  it('requires the faucet key to own the test token', async () => {
    const health = await service(
      { testTokenAddress: TOKEN, faucetPrivateKey: KEY1 },
      chain({ tokenOwner: ADDR0 }),
    ).svc.verify();
    expect(health.problems).toEqual([
      `Faucet key ${ADDR1} is not the test token owner (${ADDR0})`,
    ]);
  });

  it('refuses a deployment that differs from the recorded one, but lets the test token move', async () => {
    const hash = keccak256(CODE);
    const moved = await service(
      {},
      chain({
        deployments: [
          {
            id: 'd1',
            name: 'CommitmentRegistry',
            address: TOKEN,
            codeHash: hash,
          },
        ],
      }),
    ).svc.verify();
    expect(moved.problems[0]).toContain(
      'differs from the deployment recorded for chain 31337',
    );

    const rebuilt = await service(
      {},
      chain({
        deployments: [
          {
            id: 'd1',
            name: 'EscrowManager',
            address: ESCROW,
            codeHash: '0xdead',
          },
        ],
      }),
    ).svc.verify();
    expect(rebuilt.problems).toEqual([
      `EscrowManager bytecode at ${ESCROW} changed since it was recorded`,
    ]);

    const fake = chain({
      deployments: [
        { id: 't1', name: 'MockERC20', address: REGISTRY, codeHash: hash },
      ],
    });
    const token = await service({ testTokenAddress: TOKEN }, fake).svc.verify();
    expect(token.healthy).toBe(true);
    expect(fake.db.contractDeployment.update).toHaveBeenCalledWith({
      where: { id: 't1' },
      data: expect.objectContaining({ address: TOKEN }),
    });
  });
});

describe('ChainClientService.ensureHealthy', () => {
  it('verifies once, then only re-checks the chain id, failing if it changes', async () => {
    const { svc, fake } = service();
    await svc.ensureHealthy();
    expect(fake.provider.getCode).toHaveBeenCalledTimes(2);
    await svc.ensureHealthy();
    expect(fake.provider.getCode).toHaveBeenCalledTimes(2); // cached

    fake.provider.send.mockResolvedValue('0x1');
    await expect(svc.ensureHealthy()).rejects.toThrow(
      'RPC endpoint now reports chain id 1, expected 31337',
    );
    expect(svc.getHealth()).toMatchObject({ healthy: false, rpcChainId: 1 });
  });

  it('throws every problem when verification fails', async () => {
    const { svc } = service({}, chain({ code: {} }));
    await expect(svc.ensureHealthy()).rejects.toThrow(
      `No contract code for CommitmentRegistry at ${REGISTRY}; No contract code for EscrowManager at ${ESCROW}`,
    );
  });
});

describe('ChainClientService reads', () => {
  it('applies the finality policy to the safe block', async () => {
    expect(await service({ finality: 12 }).svc.safeBlockNumber()).toBe(89);
    expect(await service({ finality: 1 }).svc.safeBlockNumber()).toBe(100);
    expect(await service({ finality: 'finalized' }).svc.safeBlockNumber()).toBe(
      90,
    );
    const fake = chain();
    fake.provider.getBlock.mockResolvedValue(null as never);
    await expect(
      service({ finality: 'finalized' }, fake).svc.safeBlockNumber(),
    ).rejects.toThrow('No finalized block reported');
  });

  it('caches token decimals per address, case-insensitively, and rejects nonsense', async () => {
    const fake = chain();
    const decimals = vi.fn(async () => 6n);
    fake.token.getFunction = () => decimals;
    const { svc } = service({}, fake);
    expect(
      await svc.tokenDecimals(TOKEN.toUpperCase().replace('0X', '0x')),
    ).toBe(6);
    expect(await svc.tokenDecimals(TOKEN)).toBe(6);
    expect(decimals).toHaveBeenCalledOnce();

    decimals.mockResolvedValue(99n);
    await expect(svc.tokenDecimals('0x' + '4'.repeat(40))).rejects.toThrow(
      'invalid decimals 99',
    );
  });

  it('times out slow RPC calls with a 503-class error', async () => {
    const { svc } = service();
    const never = new Promise<never>(() => undefined);
    await expect(svc.withTimeout(never, 5)).rejects.toThrow(
      new ChainUnavailableError('RPC call timed out after 5 ms'),
    );
    expect(await svc.withTimeout(Promise.resolve(7), 50)).toBe(7);
  });

  it('builds a block-tag override for historical reads', () => {
    expect(ChainClientService.at(42)).toEqual({ blockTag: 42 });
  });
});

describe('ChainClientService.describe', () => {
  it('prefers the short message, redacts the RPC URL and caps the length', () => {
    const { svc } = service();
    expect(
      svc.describe({ shortMessage: 'short', reason: 'r', message: 'm' }),
    ).toBe('short');
    expect(svc.describe({ reason: 'execution reverted' })).toBe(
      'execution reverted',
    );
    expect(svc.describe(new Error(`bad ${RPC}`))).toBe('bad [CHAIN_RPC_URL]');
    expect(svc.describe({ code: 1 })).toBe('{"code":1}');
    expect(svc.describe('plain')).toBe('plain');
    expect(svc.describe(new Error('x'.repeat(400)))).toHaveLength(300);
  });

  it('destroys the provider on shutdown only if one was created', () => {
    const config = { get: () => settings() } as unknown as ConfigService<
      never,
      true
    >;
    const svc = new ChainClientService(config, {} as PrismaService);
    expect(() => svc.onModuleDestroy()).not.toThrow();
  });
});
