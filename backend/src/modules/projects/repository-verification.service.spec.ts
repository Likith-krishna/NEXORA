import type { ConfigService } from '@nestjs/config';
import type {
  FetchResult,
  GithubService,
  RepositoryMetadata,
} from '../github-integration/github.service.js';
import { RepositoryVerificationService } from './repository-verification.service.js';

function service(
  result: FetchResult<RepositoryMetadata>,
  { required = false, authenticated = false } = {},
) {
  const github = {
    fetchRepository: vi.fn(async () => result),
    authenticated,
  } as unknown as GithubService;
  const config = { get: () => required } as unknown as ConfigService<
    never,
    true
  >;
  return new RepositoryVerificationService(
    null as never,
    github,
    null as never,
    null as never,
    config,
  );
}

const found = (
  over: Partial<RepositoryMetadata> = {},
): FetchResult<RepositoryMetadata> => ({
  ok: true,
  data: {
    id: 1,
    fullName: 'acme/core',
    archived: false,
    htmlUrl: 'h',
    private: false,
    defaultBranch: 'main',
    ...over,
  },
});

describe('RepositoryVerificationService.check', () => {
  it('distinguishes found, not found and unavailable', async () => {
    expect(await service(found()).check('acme', 'core')).toMatchObject({
      status: 'FOUND',
      githubRepoId: 1n,
      defaultBranch: 'main',
    });
    expect(
      await service({ ok: false, error: '404', status: 404 }).check(
        'acme',
        'core',
      ),
    ).toMatchObject({
      status: 'NOT_FOUND',
      detail: expect.stringContaining('without a server token'),
    });
    expect(
      await service(
        { ok: false, error: '404', status: 404 },
        { authenticated: true },
      ).check('acme', 'core'),
    ).toMatchObject({
      status: 'NOT_FOUND',
      detail: expect.stringContaining('server token cannot read it'),
    });
    expect(
      await service({
        ok: false,
        error: 'rate limit',
        status: 403,
        rateLimited: true,
      }).check('acme', 'core'),
    ).toMatchObject({
      status: 'UNAVAILABLE',
    });
    expect(
      await service({ ok: false, error: 'fetch failed' }).check('acme', 'core'),
    ).toMatchObject({ status: 'UNAVAILABLE' });
    // Without an id GitHub's answer is not usable as identity.
    expect(
      await service(found({ id: undefined })).check('acme', 'core'),
    ).toMatchObject({ status: 'UNAVAILABLE' });
  });
});

describe('RepositoryVerificationService.checkForRegistration', () => {
  it('rejects a renamed repository', async () => {
    await expect(
      service(found({ fullName: 'acme/new' })).checkForRegistration(
        'acme',
        'core',
      ),
    ).rejects.toThrow('acme/core is now acme/new');
  });
  it('allows a missing repository by default, refuses it with GITHUB_REQUIRE_REPOSITORY', async () => {
    const missing = { ok: false as const, error: '404', status: 404 };
    expect(
      await service(missing).checkForRegistration('acme', 'core'),
    ).toMatchObject({ status: 'NOT_FOUND' });
    await expect(
      service(missing, { required: true }).checkForRegistration('acme', 'core'),
    ).rejects.toThrow('was not found on GitHub');
    await expect(
      service(
        { ok: false, error: 'fetch failed' },
        { required: true },
      ).checkForRegistration('acme', 'core'),
    ).rejects.toThrow('Could not check the repository');
    expect(
      await service(found(), { required: true }).checkForRegistration(
        'acme',
        'core',
      ),
    ).toMatchObject({ status: 'FOUND' });
  });
});

// ---- recheck / verifyByFile / status: the database-writing paths ----------

const PROJECT = {
  id: 'p1',
  githubOwner: 'acme',
  githubRepo: 'core',
  githubFullName: 'acme/core',
  githubRepoId: 1n as bigint | null,
  repositoryStatus: 'UNCHECKED',
  repositoryPrivate: false,
  repositoryArchived: false,
  defaultBranch: 'main',
  repositoryCheckedAt: null,
  repositoryDetail: null,
  ownershipStatus: 'UNVERIFIED',
  ownershipMethod: null,
  ownershipVerifiedAt: null,
  ownershipDetail: null,
};

function wired(
  repo: FetchResult<RepositoryMetadata>,
  {
    file = { ok: true, data: 'nexora-project=p1\n' } as FetchResult<string>,
    project = PROJECT as typeof PROJECT,
  } = {},
) {
  const update = vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
    ...project,
    ...data,
  }));
  const tx = { project: { update } };
  const prisma = {
    client: {
      $transaction: vi.fn(async (fn: (t: typeof tx) => unknown) => fn(tx)),
    },
  };
  const github = {
    fetchRepository: vi.fn(async () => repo),
    fetchFile: vi.fn(async () => file),
    authenticated: false,
  };
  const access = { assertCanManage: vi.fn(async () => project) };
  const audit = { record: vi.fn(async () => undefined) };
  const svc = new RepositoryVerificationService(
    prisma as never,
    github as unknown as GithubService,
    access as never,
    audit as never,
    { get: () => false } as unknown as ConfigService<never, true>,
  );
  return { svc, update, github, access, audit, tx };
}

const USER = { id: 'u1', walletAddress: '0xabc', role: 'USER' } as never;

describe('RepositoryVerificationService.fields', () => {
  it('stores identity only for FOUND and caps the detail length', () => {
    const { svc } = wired(found());
    const notFound = svc.fields({
      status: 'NOT_FOUND',
      detail: 'x'.repeat(900),
    });
    expect(notFound).toEqual({
      repositoryStatus: 'NOT_FOUND',
      repositoryCheckedAt: expect.any(Date),
      repositoryDetail: 'x'.repeat(500),
    });
    expect(
      svc.fields({
        status: 'FOUND',
        githubRepoId: 9n,
        fullName: 'acme/core',
        private: true,
        archived: false,
        defaultBranch: 'trunk',
        detail: 'ok',
      }),
    ).toMatchObject({
      repositoryStatus: 'FOUND',
      githubRepoId: 9n,
      repositoryPrivate: true,
      defaultBranch: 'trunk',
    });
  });
});

describe('RepositoryVerificationService.recheck', () => {
  it('updates the project and writes an audit entry in one transaction', async () => {
    const { svc, update, audit, access, tx } = wired(found({ archived: true }));
    const result = await svc.recheck('p1', USER);
    expect(access.assertCanManage).toHaveBeenCalledWith('p1', USER, {
      requireActive: false,
    });
    expect(update).toHaveBeenCalledWith({
      where: { id: 'p1' },
      data: expect.objectContaining({
        repositoryStatus: 'FOUND',
        repositoryArchived: true,
      }),
    });
    expect(audit.record).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({
        action: 'project.repository_checked',
        entityId: 'p1',
        metadata: expect.objectContaining({ status: 'FOUND' }),
      }),
    );
    expect(result.repository).toMatchObject({
      status: 'FOUND',
      githubRepoId: '1',
      archived: true,
    });
  });

  it('records NOT_FOUND without touching the stored identity', async () => {
    const { svc, update } = wired({ ok: false, error: '404', status: 404 });
    await svc.recheck('p1', USER);
    const data = update.mock.calls[0][0].data;
    expect(data.repositoryStatus).toBe('NOT_FOUND');
    expect(data).not.toHaveProperty('githubRepoId');
  });

  it('refuses a renamed or recreated repository without writing', async () => {
    const renamed = wired(found({ fullName: 'acme/other' }));
    await expect(renamed.svc.recheck('p1', USER)).rejects.toThrow(
      'acme/core is now acme/other',
    );
    expect(renamed.update).not.toHaveBeenCalled();
    const recreated = wired(found({ id: 2 }));
    await expect(recreated.svc.recheck('p1', USER)).rejects.toThrow(
      'deleted and recreated',
    );
    expect(recreated.update).not.toHaveBeenCalled();
  });
});

describe('RepositoryVerificationService.verifyByFile', () => {
  it('marks ownership VERIFIED when the file names the project', async () => {
    const { svc, update, github, audit } = wired(
      found({ defaultBranch: 'trunk' }),
      {
        file: { ok: true, data: '# proof\r\n  nexora-project=p1  \r\n' },
      },
    );
    const result = await svc.verifyByFile('p1', USER);
    expect(github.fetchFile).toHaveBeenCalledWith(
      'acme',
      'core',
      '.nexora-verify',
      'trunk',
    );
    expect(update.mock.calls[0][0].data).toMatchObject({
      ownershipStatus: 'VERIFIED',
      ownershipMethod: 'REPOSITORY_FILE',
      ownershipVerifiedAt: expect.any(Date),
    });
    expect(audit.record).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        action: 'project.ownership_verified',
        metadata: {
          method: 'REPOSITORY_FILE',
          branch: 'trunk',
          githubRepoId: '1',
        },
      }),
    );
    expect(result.ownership.status).toBe('VERIFIED');
  });

  it('rejects a file naming another project, a missing file, and an unreadable file', async () => {
    const other = wired(found(), {
      file: { ok: true, data: 'nexora-project=p2' },
    });
    await expect(other.svc.verifyByFile('p1', USER)).rejects.toThrow(
      'does not contain the line "nexora-project=p1"',
    );
    const missing = wired(found(), {
      file: { ok: false, error: '404', status: 404 },
    });
    await expect(missing.svc.verifyByFile('p1', USER)).rejects.toThrow(
      '.nexora-verify was not found on main',
    );
    const down = wired(found(), { file: { ok: false, error: 'timeout' } });
    await expect(down.svc.verifyByFile('p1', USER)).rejects.toThrow(
      'Could not read .nexora-verify: timeout',
    );
    for (const w of [other, missing, down])
      expect(w.update).not.toHaveBeenCalled();
  });

  it('needs the repository to exist and still match the registered one', async () => {
    await expect(
      wired({ ok: false, error: '404', status: 404 }).svc.verifyByFile(
        'p1',
        USER,
      ),
    ).rejects.toThrow('Cannot verify control');
    await expect(
      wired({
        ok: false,
        error: 'rate limit',
        status: 403,
        rateLimited: true,
      }).svc.verifyByFile('p1', USER),
    ).rejects.toThrow('Could not check the repository');
    const moved = wired(found({ id: 5 }));
    await expect(moved.svc.verifyByFile('p1', USER)).rejects.toThrow(
      'no longer matches the registered one',
    );
    expect(moved.github.fetchFile).not.toHaveBeenCalled();
  });
});

describe('RepositoryVerificationService.status', () => {
  it('returns the summary plus the exact proof line to commit', async () => {
    const { svc } = wired(found(), {
      project: { ...PROJECT, githubRepoId: null },
    });
    expect(await svc.status('p1', USER)).toMatchObject({
      projectId: 'p1',
      repository: { githubRepoId: null, defaultBranch: 'main' },
      instructions: {
        file: '.nexora-verify',
        line: 'nexora-project=p1',
        branch: 'main',
      },
    });
  });
});
