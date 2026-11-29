import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../app';
import { prisma } from '../db';
import { formatTransactionsCsv } from '../utils/csvExport';

describe('F-14: CSV Export — Unit & API Integration (TDD)', () => {
  const user1Email = 'f14_user1@pocket48.local';
  const user2Email = 'f14_user2@pocket48.local';
  const adminEmail = 'f14_admin@pocket48.local';
  const password = 'CsvExportPass123!';

  let user1Cookie = '';
  let adminCookie = '';

  async function cleanup() {
    await prisma.transaction.deleteMany({
      where: { user: { email: { in: [user1Email, user2Email, adminEmail] } } },
    });
    await prisma.session.deleteMany({
      where: { user: { email: { in: [user1Email, user2Email, adminEmail] } } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [user1Email, user2Email, adminEmail] } },
    });
  }

  beforeAll(async () => {
    await cleanup();
    const passwordHash = await bcrypt.hash(password, 10);

    const u1 = await prisma.user.create({
      data: {
        email: user1Email,
        passwordHash,
        displayName: 'F14 User 1',
        role: 'USER',
        isActive: true,
      },
    });
    const u2 = await prisma.user.create({
      data: {
        email: user2Email,
        passwordHash,
        displayName: 'F14 User 2',
        role: 'USER',
        isActive: true,
      },
    });
    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        displayName: 'F14 Admin',
        role: 'ADMINISTRATOR',
        isActive: true,
      },
    });

    const food = await prisma.category.upsert({
      where: { name_type: { name: 'Food & Beverage', type: 'EXPENSE' } },
      update: { isActive: true },
      create: { name: 'Food & Beverage', type: 'EXPENSE', isActive: true },
    });
    const salary = await prisma.category.upsert({
      where: { name_type: { name: 'Salary', type: 'INCOME' } },
      update: { isActive: true },
      create: { name: 'Salary', type: 'INCOME', isActive: true },
    });

    await prisma.transaction.createMany({
      data: [
        {
          userId: u1.id,
          categoryId: salary.id,
          type: 'INCOME',
          amountSatang: BigInt(500000),
          transactionDate: '2026-11-15',
          note: 'Monthly salary',
        },
        {
          userId: u1.id,
          categoryId: food.id,
          type: 'EXPENSE',
          amountSatang: BigInt(12050),
          transactionDate: '2026-11-22',
          note: '=CMD() Lunch, "special"',
        },
        {
          userId: u2.id,
          categoryId: food.id,
          type: 'EXPENSE',
          amountSatang: BigInt(99900),
          transactionDate: '2026-11-20',
          note: 'User 2 secret dinner',
        },
      ],
    });

    const loginU1 = await request(app)
      .post('/api/auth/login')
      .send({ email: user1Email, password });
    user1Cookie =
      (loginU1.headers['set-cookie'] as string[]).find((c) =>
        c.startsWith('pocket48_session=')
      ) || '';

    const loginAdmin = await request(app)
      .post('/api/auth/login')
      .send({ email: adminEmail, password });
    adminCookie =
      (loginAdmin.headers['set-cookie'] as string[]).find((c) =>
        c.startsWith('pocket48_session=')
      ) || '';
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it('TEST-62 (AC-14-03): neutralizes CSV formula injection (=, +, -, @, leading tab/CR) and applies RFC-4180 escaping', () => {
    const csv = formatTransactionsCsv([
      {
        transactionDate: '2026-11-22',
        type: 'EXPENSE',
        categoryName: 'Food & Beverage',
        amountSatang: BigInt(30),
        note: '=CMD()',
      },
      {
        transactionDate: '2026-11-21',
        type: 'EXPENSE',
        categoryName: '+Cat',
        amountSatang: BigInt(12050),
        note: 'Lunch, "special"',
      },
      {
        transactionDate: '2026-11-20',
        type: 'EXPENSE',
        categoryName: 'Other',
        amountSatang: BigInt(100),
        note: '-2',
      },
      {
        transactionDate: '2026-11-19',
        type: 'INCOME',
        categoryName: 'Bonus',
        amountSatang: BigInt(500000),
        note: '@sum',
      },
    ]);

    const lines = csv.trim().split('\n');
    expect(lines[0]).toBe('date,type,category,amount_thb,note');
    expect(lines[1]).toBe("2026-11-22,EXPENSE,Food & Beverage,0.30,'=CMD()");
    expect(lines[2]).toBe('2026-11-21,EXPENSE,\'+Cat,120.50,"Lunch, ""special"""');
    expect(lines[3]).toBe("2026-11-20,EXPENSE,Other,1.00,'-2");
    expect(lines[4]).toBe("2026-11-19,INCOME,Bonus,5000.00,'@sum");
  });

  it('TEST-60 & TEST-61 & TEST-63 (AC-14-01, AC-14-02, AC-14-04): exports own CSV with headers, empty month header-only, 401 anonymous, 403 Admin', async () => {
    // Anonymous -> 401
    expect((await request(app).get('/api/transactions/export.csv')).status).toBe(401);

    // Admin -> 403 (BR-07)
    expect(
      (
        await request(app)
          .get('/api/transactions/export.csv')
          .set('Cookie', adminCookie)
      ).status
    ).toBe(403);

    // Invalid month -> 400
    expect(
      (
        await request(app)
          .get('/api/transactions/export.csv?month=2026-13')
          .set('Cookie', user1Cookie)
      ).status
    ).toBe(400);

    // User 1 export -> 200 OK with own rows only & neutralized formula note
    const res = await request(app)
      .get('/api/transactions/export.csv?month=2026-11')
      .set('Cookie', user1Cookie);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.headers['content-disposition']).toContain('attachment;');
    expect(res.headers['content-disposition']).toContain(
      'pocket48-transactions-2026-11.csv'
    );
    expect(res.text).toContain('date,type,category,amount_thb,note');
    expect(res.text).toContain('5000.00');
    expect(res.text).toContain('120.50');
    expect(res.text).toContain('"\'=CMD() Lunch, ""special"""');
    expect(res.text).not.toContain('User 2 secret dinner');

    // Empty month -> header row only
    const emptyRes = await request(app)
      .get('/api/transactions/export.csv?month=2020-01')
      .set('Cookie', user1Cookie);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.text.trim()).toBe('date,type,category,amount_thb,note');
  });
});
