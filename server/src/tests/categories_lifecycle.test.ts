import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../app';
import { prisma } from '../db';

describe('F-10: Category Lifecycle — Rename & Deactivate (TDD)', () => {
  const adminEmail = 'f10_admin@pocket48.local';
  const userEmail = 'f10_user@pocket48.local';
  const password = 'CatLifecyclePass123!';
  const catCoffeeName = 'F10 Coffee';
  const catTeaName = 'F10 Tea';

  let adminCookie = '';
  let userCookie = '';
  let coffeeId = '';
  let teaId = '';
  let historicalTxId = '';

  async function cleanup() {
    await prisma.transaction.deleteMany({
      where: { user: { email: { in: [adminEmail, userEmail] } } },
    });
    await prisma.session.deleteMany({
      where: { user: { email: { in: [adminEmail, userEmail] } } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [adminEmail, userEmail] } },
    });
    await prisma.category.deleteMany({
      where: {
        name: {
          in: [
            catCoffeeName,
            'F10 Espresso',
            'F10 ESPRESSO',
            catTeaName,
          ],
        },
      },
    });
  }

  beforeAll(async () => {
    await cleanup();
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        displayName: 'F10 Admin',
        role: 'ADMINISTRATOR',
        isActive: true,
      },
    });

    const user = await prisma.user.create({
      data: {
        email: userEmail,
        passwordHash,
        displayName: 'F10 User',
        role: 'USER',
        isActive: true,
      },
    });

    const coffee = await prisma.category.create({
      data: { name: catCoffeeName, type: 'EXPENSE', isActive: true },
    });
    coffeeId = coffee.id;

    const tea = await prisma.category.create({
      data: { name: catTeaName, type: 'EXPENSE', isActive: true },
    });
    teaId = tea.id;

    const tx = await prisma.transaction.create({
      data: {
        userId: user.id,
        categoryId: coffeeId,
        type: 'EXPENSE',
        amountSatang: BigInt(8500),
        transactionDate: '2026-11-20',
        note: 'F10 Historical Coffee',
      },
    });
    historicalTxId = tx.id;

    const loginAdmin = await request(app)
      .post('/api/auth/login')
      .send({ email: adminEmail, password });
    adminCookie =
      (loginAdmin.headers['set-cookie'] as string[]).find((c) =>
        c.startsWith('pocket48_session=')
      ) || '';

    const loginUser = await request(app)
      .post('/api/auth/login')
      .send({ email: userEmail, password });
    userCookie =
      (loginUser.headers['set-cookie'] as string[]).find((c) =>
        c.startsWith('pocket48_session=')
      ) || '';
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it('TEST-41 (AC-10-01 / BR-05): Admin renames category, existing transactions show new name, case-insensitive duplicates rejected, self-recasing allowed', async () => {
    // 1. Valid rename
    const renameRes = await request(app)
      .patch(`/api/categories/${coffeeId}`)
      .set('Cookie', adminCookie)
      .send({ name: 'F10 Espresso' });
    expect(renameRes.status).toBe(200);
    expect(renameRes.body.data.name).toBe('F10 Espresso');

    // Existing transaction reflects new category name
    const txRes = await request(app)
      .get(`/api/transactions/${historicalTxId}`)
      .set('Cookie', userCookie);
    expect(txRes.status).toBe(200);
    expect(txRes.body.data.category.name).toBe('F10 Espresso');

    // 2. Self-recasing allowed
    const recaseRes = await request(app)
      .patch(`/api/categories/${coffeeId}`)
      .set('Cookie', adminCookie)
      .send({ name: 'F10 ESPRESSO' });
    expect(recaseRes.status).toBe(200);
    expect(recaseRes.body.data.name).toBe('F10 ESPRESSO');

    // 3. Duplicate name (case-insensitive) of another category in same type -> 400
    const dupRes = await request(app)
      .patch(`/api/categories/${coffeeId}`)
      .set('Cookie', adminCookie)
      .send({ name: 'f10 tea' });
    expect(dupRes.status).toBe(400);
    expect(dupRes.body.error.code).toBe('VALIDATION_ERROR');

    // 4. Empty or >40 char name -> 400; unknown id -> 404
    const emptyRes = await request(app)
      .patch(`/api/categories/${coffeeId}`)
      .set('Cookie', adminCookie)
      .send({ name: '   ' });
    expect(emptyRes.status).toBe(400);

    const notFoundRes = await request(app)
      .patch('/api/categories/00000000-0000-0000-0000-000000000000')
      .set('Cookie', adminCookie)
      .send({ name: 'Valid Name' });
    expect(notFoundRes.status).toBe(404);
  });

  it('TEST-42 (AC-10-02, AC-10-03 / BR-02, Q-02): Deactivating hides from GET /api/categories and blocks new transactions while preserving historical display', async () => {
    const deactRes = await request(app)
      .patch(`/api/categories/${coffeeId}`)
      .set('Cookie', adminCookie)
      .send({ isActive: false });
    expect(deactRes.status).toBe(200);
    expect(deactRes.body.data.isActive).toBe(false);

    // Active-only GET /api/categories excludes deactivated category
    const activeList = await request(app)
      .get('/api/categories')
      .set('Cookie', userCookie);
    expect(activeList.status).toBe(200);
    expect(activeList.body.data.some((c: { id: string }) => c.id === coffeeId)).toBe(false);
    expect(activeList.body.data.some((c: { id: string }) => c.id === teaId)).toBe(true);

    // Admin ?includeInactive=true includes both
    const allList = await request(app)
      .get('/api/categories?includeInactive=true')
      .set('Cookie', adminCookie);
    expect(allList.status).toBe(200);
    const deactivatedItem = allList.body.data.find((c: { id: string }) => c.id === coffeeId);
    expect(deactivatedItem?.isActive).toBe(false);

    // Historical transaction still displays deactivated category name (Q-02)
    const txRes = await request(app)
      .get(`/api/transactions/${historicalTxId}`)
      .set('Cookie', userCookie);
    expect(txRes.status).toBe(200);
    expect(txRes.body.data.category.name).toBe('F10 ESPRESSO');

    // New transaction using deactivated category -> 400 (BR-02)
    const newTxRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', userCookie)
      .send({
        type: 'EXPENSE',
        amount: 50,
        categoryId: coffeeId,
        transactionDate: '2026-11-20',
      });
    expect(newTxRes.status).toBe(400);
  });

  it('TEST-43 (AC-10-04 / BR-10): Enforces 401 anonymous and 403 USER on PATCH /api/categories/:id and ?includeInactive=true', async () => {
    expect((await request(app).patch(`/api/categories/${coffeeId}`).send({ name: 'Hack' })).status).toBe(401);
    expect((await request(app).get('/api/categories?includeInactive=true')).status).toBe(401);

    expect(
      (
        await request(app)
          .patch(`/api/categories/${coffeeId}`)
          .set('Cookie', userCookie)
          .send({ name: 'Hack' })
      ).status
    ).toBe(403);

    expect(
      (
        await request(app)
          .get('/api/categories?includeInactive=true')
          .set('Cookie', userCookie)
      ).status
    ).toBe(403);
  });
});
