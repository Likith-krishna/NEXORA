import { Prisma } from '../../generated/prisma/client.js';
import { withMilestoneAccounting } from './commitment-queries.service.js';

const d = (v: string) => new Prisma.Decimal(v);

describe('withMilestoneAccounting', () => {
  const milestones = [
    { index: 0, amount: d('600'), status: 'RELEASED', title: 'Part 1' },
    { index: 1, amount: d('400'), status: 'EXPIRED', title: 'Part 2' },
  ];

  it('sums only CONFIRMED records of each milestone, by type', () => {
    const result = withMilestoneAccounting(milestones, [
      {
        type: 'RELEASE',
        status: 'CONFIRMED',
        amount: d('600'),
        milestoneIndex: 0,
      },
      {
        type: 'REFUND',
        status: 'CONFIRMED',
        amount: d('150.5'),
        milestoneIndex: 1,
      },
      {
        type: 'REFUND',
        status: 'CONFIRMED',
        amount: d('49.5'),
        milestoneIndex: 1,
      },
      // Ignored: not confirmed, not attributed, or a deposit.
      {
        type: 'REFUND',
        status: 'PENDING_CONFIRMATION',
        amount: d('200'),
        milestoneIndex: 1,
      },
      {
        type: 'RELEASE',
        status: 'CONFIRMED',
        amount: d('999'),
        milestoneIndex: null,
      },
      {
        type: 'DEPOSIT',
        status: 'CONFIRMED',
        amount: d('1000'),
        milestoneIndex: 0,
      },
    ]);
    expect(result).toEqual([
      expect.objectContaining({
        index: 0,
        title: 'Part 1',
        releasedAmount: '600',
        refundedAmount: '0',
        remainingAmount: '0',
      }),
      expect.objectContaining({
        index: 1,
        releasedAmount: '0',
        refundedAmount: '200',
        remainingAmount: '200',
      }),
    ]);
  });

  it('leaves the whole allocation remaining when nothing settled', () => {
    expect(withMilestoneAccounting(milestones, [])[1]).toMatchObject({
      releasedAmount: '0',
      refundedAmount: '0',
      remainingAmount: '400',
    });
  });
});
