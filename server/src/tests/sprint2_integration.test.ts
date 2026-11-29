import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../app';
import { prisma } from '../db';

describe('S2-INT: Sprint 2 Cross-Feature Integration Tests (TEST-52 to TEST-54)', () => {
  const adminEmail = 's2int_admin@pocket48.local';
  const user1Email = 's2int_user1@pocket48.local';
  const user2Email = 's2int_user2@pocket48.local';
  const password = 'Sprint2IntPass123!';

  let adminCookie = '';
  let user1Cookie = '';
  let user2Cookie = '';
  let user2Id = '';
  let salaryId = '';
  let tempCatId = '';

  async function cleanup() {
    await prisma.transaction.deleteMany({
      where: {
        user: { email: { in: [adminEmail, user1Email, user2Email] } },
      },
    });
    await prisma.session.deleteMany({
      where: {
        user: { email: { in: [adminEmail, user1Email, user2Email] } },
      },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [adminEmail, user1Email, user2Email] } },
    });
    await prisma.category.deleteMany({
      where: { name: 'S2Int Temp Expense' },
    });
  }

  beforeAll(async () => {
    await cleanup();
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        displayName: 'S2Int Admin',
        role: 'ADMINISTRATOR',
        isActive: true,
      },
    });

    await prisma.user.create({
      data: {
        email: user1Email,
        passwordHash,
        displayName: 'S2Int User 1',
        role: 'USER',
        isActive: true,
      },
    });

    const u2 = await prisma.user.create({
      data: {
        email: user2Email,
        passwordHash,
        displayName: 'S2Int User 2',
        role: 'USER',
        isActive: true,
      },
    });
    user2Id = u2.id;

    const salary = await prisma.category.upsert({
      where: { name_type: { name: 'Salary', type: 'INCOME' } },
      update: { isActive: true },
      create: { name: 'Salary', type: 'INCOME', isActive: true },
    });
    salaryId = salary.id;

    const tempCat = await prisma.category.create({
      data: { name: 'S2Int Temp Expense', type: 'EXPENSE', isActive: true },
    });
    tempCatId = tempCat.id;

    const loginAdmin = await request(app)
      .post('/api/auth/login')
      .send({ email: adminEmail, password });
    adminCookie =
      (loginAdmin.headers['set-cookie'] as string[]).find((c) =>
        c.startsWith('pocket48_session=')
      ) || '';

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
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it('TEST-52: Creating, editing, and deleting a transaction immediately updates GET /api/summary totals and category breakdown', async () => {
    const incRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', user1Cookie)
      .send({
        type: 'INCOME',
        amount: 5000,
        categoryId: salaryId,
        transactionDate: '2026-11-10',
        note: 'S2Int Salary',
      });
    expect(incRes.status).toBe(201);

    const expRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', user1Cookie)
      .send({
        type: 'EXPENSE',
        amount: 120.5,
        categoryId: tempCatId,
        transactionDate: '2026-11-12',
        note: 'S2Int Expense 1',
      });
    expect(expRes.status).toBe(201);
    const expId = expRes.body.data.id;

    // 1. Initial summary
    const sum1 = await request(app)
      .get('/api/summary?month=2026-11')
      .set('Cookie', user1Cookie);
    expect(sum1.status).toBe(200);
    expect(sum1.body.data.totalIncome).toBe(5000);
    expect(sum1.body.data.totalExpense).toBe(120.5);
    expect(sum1.body.data.balance).toBe(4879.5);
    expect(sum1.body.data.expenseByCategory[0].total).toBe(120.5);

    // 2. Edit expense 120.50 -> 200.00
    const editRes = await request(app)
      .put(`/api/transactions/${expId}`)
      .set('Cookie', user1Cookie)
      .send({
        type: 'EXPENSE',
        amount: 200,
        categoryId: tempCatId,
        transactionDate: '2026-11-12',
        note: 'S2Int Expense Updated',
      });
    expect(editRes.status).toBe(200);

    const sum2 = await request(app)
      .get('/api/summary?month=2026-11')
      .set('Cookie', user1Cookie);
    expect(sum2.status).toBe(200);
    expect(sum2.body.data.totalExpense).toBe(200);
    expect(sum2.body.data.balance).toBe(4800);
    expect(sum2.body.data.expenseByCategory[0].total).toBe(200);

    // 3. Delete expense
    const delRes = await request(app)
      .delete(`/api/transactions/${expId}`)
      .set('Cookie', user1Cookie);
    expect(delRes.status).toBe(200);

    const sum3 = await request(app)
      .get('/api/summary?month=2026-11')
      .set('Cookie', user1Cookie);
    expect(sum3.status).toBe(200);
    expect(sum3.body.data.totalExpense).toBe(0);
    expect(sum3.body.data.balance).toBe(5000);
    expect(sum3.body.data.expenseByCategory).toEqual([]);
  });

  it('TEST-53: Deactivating a category preserves historical list/summary & unchanged-category edit (D-07) while blocking new creation (BR-02)', async () => {
    const txRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', user1Cookie)
      .send({
        type: 'EXPENSE',
        amount: 75.25,
        categoryId: tempCatId,
        transactionDate: '2026-11-15',
        note: 'Before Deactivate',
      });
    expect(txRes.status).toBe(201);
    const txId = txRes.body.data.id;

    // Admin deactivates tempCatId
    const deactRes = await request(app)
      .patch(`/api/categories/${tempCatId}`)
      .set('Cookie', adminCookie)
      .send({ isActive: false });
    expect(deactRes.status).toBe(200);

    // Historical list and summary still display 'S2Int Temp Expense'
    const listRes = await request(app)
      .get('/api/transactions?month=2026-11&type=EXPENSE')
      .set('Cookie', user1Cookie);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.some((t: { category: { name: string } }) => t.category.name === 'S2Int Temp Expense')).toBe(true);

    const sumRes = await request(app)
      .get('/api/summary?month=2026-11')
      .set('Cookie', user1Cookie);
    expect(sumRes.status).toBe(200);
    expect(sumRes.body.data.expenseByCategory[0].categoryName).toBe('S2Int Temp Expense');

    // Editing keeping unchanged deactivated category succeeds (D-07)
    const editRes = await request(app)
      .put(`/api/transactions/${txId}`)
      .set('Cookie', user1Cookie)
      .send({
        type: 'EXPENSE',
        amount: 80,
        categoryId: tempCatId,
        transactionDate: '2026-11-15',
        note: 'Edited with inactive category',
      });
    expect(editRes.status).toBe(200);

    // Creating a NEW transaction with deactivated category fails (BR-02)
    const newTxRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', user1Cookie)
      .send({
        type: 'EXPENSE',
        amount: 10,
        categoryId: tempCatId,
        transactionDate: '2026-11-16',
      });
    expect(newTxRes.status).toBe(400);
  });

  it('TEST-54: Deactivating a signed-in user revokes access across /me, /transactions, /summary, /export.csv, and /login (BR-06)', async () => {
    const deactRes = await request(app)
      .patch(`/api/admin/users/${user2Id}`)
      .set('Cookie', adminCookie)
      .send({ isActive: false });
    expect(deactRes.status).toBe(200);

    expect((await request(app).get('/api/auth/me').set('Cookie', user2Cookie)).status).toBe(401);
    expect((await request(app).get('/api/transactions').set('Cookie', user2Cookie)).status).toBe(401);
    expect((await request(app).get('/api/summary?month=2026-11').set('Cookie', user2Cookie)).status).toBe(401);
    expect((await request(app).get('/api/transactions/export.csv').set('Cookie', user2Cookie)).status).toBe(401);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: user2Email, password });
    expect(loginRes.status).toBe(401);
    expect(loginRes.body.error.message).toBe('Invalid email or password');
  });
});
