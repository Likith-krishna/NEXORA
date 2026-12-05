import type { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService, type AuditEntry, type Db } from './audit.service.js';

describe('AuditService', () => {
  it('records the entry through the transaction it is given, not the root client', async () => {
    const rootCreate = vi.fn();
    const prisma = {
      client: { auditLog: { create: rootCreate, findMany: vi.fn() } },
    } as unknown as PrismaService;
    const txCreate = vi.fn(async () => ({}));
    const tx = { auditLog: { create: txCreate } } as unknown as Db;
    const entry: AuditEntry = {
      actorId: 'u1',
      action: 'commitment.created',
      entityType: 'Commitment',
      entityId: 'c1',
      metadata: { amount: '4000' },
    };

    await new AuditService(prisma).record(tx, entry);

    expect(txCreate).toHaveBeenCalledWith({ data: entry });
    expect(rootCreate).not.toHaveBeenCalled();
  });

  it('propagates a failed write so the surrounding transaction rolls back', async () => {
    const tx = {
      auditLog: {
        create: vi.fn(async () => Promise.reject(new Error('db down'))),
      },
    } as unknown as Db;
    await expect(
      new AuditService({ client: {} } as unknown as PrismaService).record(tx, {
        actorId: null,
        action: 'x',
        entityType: 'Event',
        entityId: 'e1',
      }),
    ).rejects.toThrow('db down');
  });

  it('lists one entity history oldest first, with only public actor fields', async () => {
    const rows = [{ id: 'a1' }, { id: 'a2' }];
    const findMany = vi.fn(async () => rows);
    const prisma = {
      client: { auditLog: { findMany } },
    } as unknown as PrismaService;

    expect(await new AuditService(prisma).list('Project', 'p1')).toBe(rows);
    expect(findMany).toHaveBeenCalledWith({
      where: { entityType: 'Project', entityId: 'p1' },
      orderBy: { createdAt: 'asc' },
      include: {
        actor: { select: { id: true, walletAddress: true, displayName: true } },
      },
    });
  });
});
