import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../app';
import { prisma } from '../db';

describe('F-08: Filter Transactions by Month, Type, and Category (TDD)', () => {
  const user1Email = 'f08_user1@pocket48.local';
  const user2Email = 'f08_user2@pocket48.local';
  const adminEmail = 'f08_admin@pocket48.local';
  const password = 'FilterTestPass123!';

  let user1Cookie = '';
  let user2Cookie = '';
  let adminCookie = '';
  let user1Id = '';
  let user2Id = '';
  let foodId = '';
  let transportId = '';
  let salaryId = '';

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
        displayName: 'F08 User 1',
        role: 'USER',
        isActive: true,
      },
    });
    user1Id = u1.id;

    const u2 = await prisma.user.create({
      data: {
        email: user2Email,
        passwordHash,
        displayName: 'F08 User 2',
        role: 'USER',
        isActive: true,
      },
    });
    user2Id = u2.id;

    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        displayName: 'F08 Admin',
        role: 'ADMINISTRATOR',
        isActive: true,
      },
    });

    const food = await prisma.category.upsert({
      where: { name_type: { name: 'Food & Beverage', type: 'EXPENSE' } },
      update: { isActive: true },
      create: { name: 'Food & Beverage', type: 'EXPENSE', isActive: true },
    });
    foodId = food.id;

    const transport = await prisma.category.upsert({
      where: { name_type: { name: 'Transportation', type: 'EXPENSE' } },
      update: { isActive: true },
      create: { name: 'Transportation', type: 'EXPENSE', isActive: true },
    });
    transportId = transport.id;

    const salary = await prisma.category.upsert({
      where: { name_type: { name: 'Salary', type: 'INCOME' } },
      update: { isActive: true },
      create: { name: 'Salary', type: 'INCOME', isActive: true },
    });
    salaryId = salary.id;

    await prisma.transaction.createMany({
      data: [
        {
          userId: user1Id,
          categoryId: foodId,
          type: 'EXPENSE',
          amountSatang: BigInt(10000),
          transactionDate: '2026-10-31',
          note: 'U1 Oct 31 Food',
        },
        {
          userId: user1Id,
          categoryId: foodId,
          type: 'EXPENSE',
          amountSatang: BigInt(12050),
          transactionDate: '2026-11-01',
          note: 'U1 Nov 01 Food',
        },
        {
          userId: user1Id,
          categoryId: transportId,
          type: 'EXPENSE',
          amountSatang: BigInt(4500),
          transactionDate: '2026-11-30',
          note: 'U1 Nov 30 Transport',
        },
        {
          userId: user1Id,
          categoryId: salaryId,
          type: 'INCOME',
          amountSatang: BigInt(500000),
          transactionDate: '2026-11-15',
          note: 'U1 Nov 15 Salary',
        },
        {
          userId: user1Id,
          categoryId: foodId,
          type: 'EXPENSE',
          amountSatang: BigInt(8000),
          transactionDate: '2026-12-01',
          note: 'U1 Dec 01 Food',
        },
        {
          userId: user2Id,
          categoryId: foodId,
          type: 'EXPENSE',
          amountSatang: BigInt(99900),
          transactionDate: '2026-11-10',
          note: 'U2 Nov 10 Food',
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

    const loginU2 = await request(app)
      .post('/api/auth/login')
      .send({ email: user2Email, password });
    user2Cookie =
      (loginU2.headers['set-cookie'] as string[]).find((c) =>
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

  it('TEST-29 (AC-08-01): ?month=2026-11 includes Nov 1 and Nov 30, excludes Oct 31 and Dec 1, and rejects invalid month with 400', async () => {
    const res = await request(app)
      .get('/api/transactions?month=2026-11')
      .set('Cookie', user1Cookie);

    expect(res.status).toBe(200);
    const notes = res.body.data.map((t: { note: string }) => t.note);
    expect(notes).toEqual([
      'U1 Nov 30 Transport',
      'U1 Nov 15 Salary',
      'U1 Nov 01 Food',
    ]);

    const badMonth = await request(app)
      .get('/api/transactions?month=2026-13')
      .set('Cookie', user1Cookie);
    expect(badMonth.status).toBe(400);
    expect(badMonth.body.error.code).toBe('VALIDATION_ERROR');

    const malformed = await request(app)
      .get('/api/transactions?month=invalid')
      .set('Cookie', user1Cookie);
    expect(malformed.status).toBe(400);
  });

  it('TEST-30 (AC-08-02): ?type=EXPENSE / INCOME filters by type and invalid type returns 400', async () => {
    const expRes = await request(app)
      .get('/api/transactions?type=EXPENSE')
      .set('Cookie', user1Cookie);
    expect(expRes.status).toBe(200);
    expect(expRes.body.data).toHaveLength(4);
    expect(
      expRes.body.data.every((t: { type: string }) => t.type === 'EXPENSE')
    ).toBe(true);

    const incRes = await request(app)
      .get('/api/transactions?type=INCOME')
      .set('Cookie', user1Cookie);
    expect(incRes.status).toBe(200);
    expect(incRes.body.data).toHaveLength(1);
    expect(incRes.body.data[0].note).toBe('U1 Nov 15 Salary');

    const badType = await request(app)
      .get('/api/transactions?type=TRANSFER')
      .set('Cookie', user1Cookie);
    expect(badType.status).toBe(400);
    expect(badType.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('TEST-31 (AC-08-03): ?categoryId=<foodId> returns only rows in that category', async () => {
    const res = await request(app)
      .get(`/api/transactions?categoryId=${foodId}`)
      .set('Cookie', user1Cookie);

    expect(res.status).toBe(200);
    const notes = res.body.data.map((t: { note: string }) => t.note);
    expect(notes).toEqual(['U1 Dec 01 Food', 'U1 Nov 01 Food', 'U1 Oct 31 Food']);
  });

  it('TEST-32 (AC-08-04): combined month, type, and categoryId filters apply AND logic', async () => {
    const res = await request(app)
      .get(`/api/transactions?month=2026-11&type=EXPENSE&categoryId=${foodId}`)
      .set('Cookie', user1Cookie);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].note).toBe('U1 Nov 01 Food');
  });

  it('TEST-33 (AC-08-05): Ownership isolation holds under combined filters (no User 2 rows, 401 anonymous, 403 Admin)', async () => {
    const u1Res = await request(app)
      .get(`/api/transactions?month=2026-11&type=EXPENSE&categoryId=${foodId}`)
      .set('Cookie', user1Cookie);
    expect(u1Res.status).toBe(200);
    const u1Notes = u1Res.body.data.map((t: { note: string }) => t.note);
    expect(u1Notes).not.toContain('U2 Nov 10 Food');

    const u2Res = await request(app)
      .get(`/api/transactions?month=2026-11&type=EXPENSE&categoryId=${foodId}`)
      .set('Cookie', user2Cookie);
    expect(u2Res.status).toBe(200);
    expect(u2Res.body.data).toHaveLength(1);
    expect(u2Res.body.data[0].note).toBe('U2 Nov 10 Food');

    expect((await request(app).get('/api/transactions?month=2026-11')).status).toBe(
      401
    );
    expect(
      (
        await request(app)
          .get('/api/transactions?month=2026-11')
          .set('Cookie', adminCookie)
      ).status
    ).toBe(403);
  });

  it('TEST-34 (AC-08-06 API): returns 200 with empty array when no transactions match active filters', async () => {
    const res = await request(app)
      .get('/api/transactions?month=2020-01')
      .set('Cookie', user1Cookie);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });
});
