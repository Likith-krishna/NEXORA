import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../../common/auth/auth-user.js';
import type { Db } from '../../common/audit/audit.service.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { ProjectAccessService } from './project-access.service.js';

interface Fixture {
  projects?: Record<string, { status: string; githubFullName: string }>;
  roles?: Record<string, 'OWNER' | 'MAINTAINER'>; // key: `${projectId}:${userId}`
  members?: { projectId: string; userId: string }[];
}

/** An in-memory stand-in for the two Prisma delegates the service reads. */
function fakeDb({ projects = {}, roles = {}, members = [] }: Fixture) {
  return {
    project: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
        const p = projects[where.id];
        return p ? { id: where.id, ...p } : null;
      }),
    },
    maintainer: {
      findUnique: vi.fn(
        async ({
          where,
        }: {
          where: { projectId_userId: { projectId: string; userId: string } };
        }) => {
          const { projectId, userId } = where.projectId_userId;
          const role = roles[`${projectId}:${userId}`];
          return role ? { role } : null;
        },
      ),
      findMany: vi.fn(
        async ({ where }: { where: { projectId: { in: string[] } } }) =>
          members.filter((m) => where.projectId.in.includes(m.projectId)),
      ),
    },
  };
}

function service(fixture: Fixture) {
  const db = fakeDb(fixture);
  const prisma = { client: db } as unknown as PrismaService;
  return { svc: new ProjectAccessService(prisma), db };
}

const user = (id: string, role: 'USER' | 'ADMIN' = 'USER') =>
  ({ id, role }) as unknown as AuthUser;

const ACTIVE = { status: 'ACTIVE', githubFullName: 'acme/core' };
const ARCHIVED = { status: 'ARCHIVED', githubFullName: 'acme/old' };

describe('ProjectAccessService.getProject', () => {
  it('returns the project or throws 404', async () => {
    const { svc } = service({ projects: { p1: ACTIVE } });
    expect(await svc.getProject('p1')).toMatchObject({ id: 'p1' });
    await expect(svc.getProject('nope')).rejects.toThrow(NotFoundException);
    await expect(svc.getProject('nope')).rejects.toThrow(
      'Project nope not found',
    );
  });

  it('reads through a transaction client when one is given', async () => {
    const { svc, db: outer } = service({});
    const tx = fakeDb({ projects: { p1: ACTIVE } });
    expect(await svc.getProject('p1', tx as unknown as Db)).toMatchObject({
      id: 'p1',
    });
    expect(tx.project.findUnique).toHaveBeenCalledOnce();
    expect(outer.project.findUnique).not.toHaveBeenCalled();
  });
});

describe('ProjectAccessService roles', () => {
  it('reports the role and maintainership', async () => {
    const { svc } = service({
      roles: { 'p1:u1': 'OWNER', 'p1:u2': 'MAINTAINER' },
    });
    expect(await svc.getRole('p1', 'u1')).toBe('OWNER');
    expect(await svc.getRole('p1', 'u2')).toBe('MAINTAINER');
    expect(await svc.getRole('p1', 'u3')).toBeNull();
    expect(await svc.isMaintainer('p1', 'u2')).toBe(true);
    expect(await svc.isMaintainer('p1', 'u3')).toBe(false);
  });
});

describe('ProjectAccessService.assertCanManage', () => {
  const fixture: Fixture = {
    projects: { p1: ACTIVE, old: ARCHIVED },
    roles: { 'p1:owner': 'OWNER', 'p1:m': 'MAINTAINER', 'old:owner': 'OWNER' },
  };

  it('lets maintainers and owners manage an active project', async () => {
    const { svc } = service(fixture);
    expect(await svc.assertCanManage('p1', user('m'))).toMatchObject({
      id: 'p1',
    });
    expect(await svc.assertCanManage('p1', user('owner'))).toMatchObject({
      id: 'p1',
    });
  });

  it('refuses users who are not maintainers', async () => {
    const { svc } = service(fixture);
    await expect(svc.assertCanManage('p1', user('stranger'))).rejects.toThrow(
      new ForbiddenException('You are not a maintainer of acme/core'),
    );
  });

  it('with ownerOnly, refuses a plain maintainer but allows the owner', async () => {
    const { svc } = service(fixture);
    await expect(
      svc.assertCanManage('p1', user('m'), { ownerOnly: true }),
    ).rejects.toThrow('Only the owner of acme/core can do this');
    expect(
      await svc.assertCanManage('p1', user('owner'), { ownerOnly: true }),
    ).toMatchObject({ id: 'p1' });
  });

  it('lets admins through unless allowAdmin is false', async () => {
    const { svc } = service(fixture);
    expect(
      await svc.assertCanManage('p1', user('admin', 'ADMIN'), {
        ownerOnly: true,
      }),
    ).toMatchObject({ id: 'p1' });
    await expect(
      svc.assertCanManage('p1', user('admin', 'ADMIN'), { allowAdmin: false }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('refuses archived projects, even to owners and admins, unless requireActive is false', async () => {
    const { svc } = service(fixture);
    await expect(svc.assertCanManage('old', user('owner'))).rejects.toThrow(
      'Project acme/old is archived',
    );
    await expect(
      svc.assertCanManage('old', user('admin', 'ADMIN')),
    ).rejects.toThrow('is archived');
    expect(
      await svc.assertCanManage('old', user('owner'), { requireActive: false }),
    ).toMatchObject({ id: 'old' });
  });

  it('throws 404 for an unknown project before checking roles', async () => {
    const { svc, db } = service(fixture);
    await expect(svc.assertCanManage('ghost', user('owner'))).rejects.toThrow(
      NotFoundException,
    );
    expect(db.maintainer.findUnique).not.toHaveBeenCalled();
  });
});

describe('ProjectAccessService.maintainerUserIds', () => {
  it('returns distinct maintainers of the given projects', async () => {
    const { svc } = service({
      members: [
        { projectId: 'a', userId: 'u1' },
        { projectId: 'a', userId: 'u2' },
        { projectId: 'b', userId: 'u1' },
        { projectId: 'c', userId: 'u3' },
      ],
    });
    expect((await svc.maintainerUserIds(['a', 'b'])).sort()).toEqual([
      'u1',
      'u2',
    ]);
  });

  it('does not query for an empty list', async () => {
    const { svc, db } = service({});
    expect(await svc.maintainerUserIds([])).toEqual([]);
    expect(db.maintainer.findMany).not.toHaveBeenCalled();
  });
});
