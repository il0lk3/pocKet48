import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../app';
import { prisma } from '../db';
import {
  validateHighValueExpenseNote,
  validateDailyExpenseCap,
  HIGH_VALUE_EXPENSE_THRESHOLD_SATANG,
  DAILY_EXPENSE_CAP_SATANG,
} from '../utils/transactionValidation';

/**
 * Lab 7 (CR-L7-01 / Issue #112): Adaptive Maintenance of Sprint 1 F-02 / BR-01
 * - BR-01a: EXPENSE >= 10,000.00 THB (1,000,000 satang) requires trimmed note >= 5 chars (max 200)
 * - BR-01b: Per-user cumulative daily EXPENSE <= 50,000.00 THB (5,000,000 satang) per Asia/Bangkok date
 *           with F-07 edit self-exclusion and INCOME / cross-user / cross-day isolation
 */
describe('Lab 7 CR-L7-01 (#112): High-Value Expense Audit Note (BR-01a) & Daily Cap (BR-01b)', () => {
  const userAEmail = 'lab7_user_a@pocket48.local';
  const userBEmail = 'lab7_user_b@pocket48.local';
  const adminEmail = 'lab7_admin@pocket48.local';
  const password = 'Lab7TestPassword123!';

  const categoryNames = ['Lab7ExpenseCat', 'Lab7IncomeCat'];

  let userAId = '';
  let userBId = '';
  let userACookie = '';
  let userBCookie = '';
  let adminCookie = '';
  let expenseCatId = '';
  let incomeCatId = '';
  let userACapDayTxId = '';

  async function cleanup() {
    await prisma.transaction.deleteMany({
      where: { user: { email: { in: [userAEmail, userBEmail, adminEmail] } } },
    });
    await prisma.category.deleteMany({
      where: { name: { in: categoryNames } },
    });
    await prisma.session.deleteMany({
      where: { user: { email: { in: [userAEmail, userBEmail, adminEmail] } } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [userAEmail, userBEmail, adminEmail] } },
    });
  }

  beforeAll(async () => {
    await cleanup();
    const passwordHash = await bcrypt.hash(password, 10);

    const userA = await prisma.user.create({
      data: {
        email: userAEmail,
        passwordHash,
        displayName: 'Lab7 User A',
        role: 'USER',
        isActive: true,
      },
    });
    userAId = userA.id;

    const userB = await prisma.user.create({
      data: {
        email: userBEmail,
        passwordHash,
        displayName: 'Lab7 User B',
        role: 'USER',
        isActive: true,
      },
    });
    userBId = userB.id;

    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        displayName: 'Lab7 Admin',
        role: 'ADMINISTRATOR',
        isActive: true,
      },
    });

    const expCat = await prisma.category.create({
      data: { name: 'Lab7ExpenseCat', type: 'EXPENSE', isActive: true },
    });
    expenseCatId = expCat.id;

    const incCat = await prisma.category.create({
      data: { name: 'Lab7IncomeCat', type: 'INCOME', isActive: true },
    });
    incomeCatId = incCat.id;

    const loginA = await request(app).post('/api/auth/login').send({ email: userAEmail, password });
    userACookie = (loginA.headers['set-cookie'] as string[]).find((c) => c.startsWith('pocket48_session=')) || '';

    const loginB = await request(app).post('/api/auth/login').send({ email: userBEmail, password });
    userBCookie = (loginB.headers['set-cookie'] as string[]).find((c) => c.startsWith('pocket48_session=')) || '';

    const loginAdmin = await request(app).post('/api/auth/login').send({ email: adminEmail, password });
    adminCookie = (loginAdmin.headers['set-cookie'] as string[]).find((c) => c.startsWith('pocket48_session=')) || '';
  });

  afterAll(async () => {
    await cleanup();
  });

  it('TEST-67 (AC-02-05 / BR-01a): requires trimmed note >= 5 chars for EXPENSE >= 10,000.00 THB while keeping 9,999.99 and INCOME optional', async () => {
    const countBefore = await prisma.transaction.count({ where: { userId: userAId } });

    // Lower boundary: 9,999.99 THB EXPENSE without note -> ACCEPTED (201)
    const belowRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 9999.99,
        categoryId: expenseCatId,
        transactionDate: '2026-11-20',
      });
    expect(belowRes.status).toBe(201);
    expect(belowRes.body.data.amountSatang).toBe(999999);

    // Exact threshold 10,000.00 THB EXPENSE with missing / whitespace / 4-char note -> REJECTED (400)
    for (const invalidNote of [undefined, '', '     ', 'abcd', '  ab  ']) {
      const rejectRes = await request(app)
        .post('/api/transactions')
        .set('Cookie', [userACookie])
        .send({
          type: 'EXPENSE',
          amount: 10000.0,
          categoryId: expenseCatId,
          transactionDate: '2026-11-20',
          ...(invalidNote !== undefined ? { note: invalidNote } : {}),
        });
      expect(rejectRes.status).toBe(400);
      expect(rejectRes.body.error?.code).toBe('VALIDATION_ERROR');
      expect(rejectRes.body.error?.message).toMatch(/10,000\.00|note/i);
    }

    // Exact threshold 10,000.00 THB EXPENSE with 5 trimmed chars -> ACCEPTED (201)
    const validHighRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 10000.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-20',
        note: '  Rent!  ',
      });
    expect(validHighRes.status).toBe(201);
    expect(validHighRes.body.data.amountSatang).toBe(1000000);

    // INCOME >= 10,000.00 THB without note -> ACCEPTED (201)
    const incomeRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'INCOME',
        amount: 25000.0,
        categoryId: incomeCatId,
        transactionDate: '2026-11-20',
      });
    expect(incomeRes.status).toBe(201);

    const countAfter = await prisma.transaction.count({ where: { userId: userAId } });
    expect(countAfter).toBe(countBefore + 3);
  });

  it('TEST-68 (AC-02-06 / BR-01b): enforces exact 50,000.00 THB per-user daily cumulative EXPENSE cap without altering balance on rejection', async () => {
    // First 40,000.00 THB EXPENSE on 2026-11-28 -> ACCEPTED (201)
    const tx1 = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 40000.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-28',
        note: 'University tuition installment',
      });
    expect(tx1.status).toBe(201);
    userACapDayTxId = tx1.body.data.id;

    // Second 10,000.00 THB EXPENSE on 2026-11-28 (exact cap 50,000.00 THB = 5,000,000 satang) -> ACCEPTED (201)
    const tx2 = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 10000.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-28',
        note: 'Dormitory semester deposit',
      });
    expect(tx2.status).toBe(201);

    // Capture exact summary & row count before overflow attempt
    const summaryBefore = await request(app)
      .get('/api/summary?month=2026-11')
      .set('Cookie', [userACookie]);
    expect(summaryBefore.status).toBe(200);
    const countBefore = await prisma.transaction.count({
      where: { userId: userAId, transactionDate: '2026-11-28', type: 'EXPENSE' },
    });

    // Overflow by 1 satang (0.01 THB -> total 50,000.01 THB) -> REJECTED (400)
    const overRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 0.01,
        categoryId: expenseCatId,
        transactionDate: '2026-11-28',
        note: 'One satang over daily cap',
      });
    expect(overRes.status).toBe(400);
    expect(overRes.body.error?.code).toBe('VALIDATION_ERROR');
    expect(overRes.body.error?.message).toMatch(/50,000\.00/);
    expect(overRes.body.error?.message).toMatch(/0\.00/);

    // Verify zero DB writes and unchanged derived balance (BR-08)
    const countAfter = await prisma.transaction.count({
      where: { userId: userAId, transactionDate: '2026-11-28', type: 'EXPENSE' },
    });
    expect(countAfter).toBe(countBefore);

    const summaryAfter = await request(app)
      .get('/api/summary?month=2026-11')
      .set('Cookie', [userACookie]);
    expect(summaryAfter.body.data.totalExpenseSatang).toBe(summaryBefore.body.data.totalExpenseSatang);
    expect(summaryAfter.body.data.balanceSatang).toBe(summaryBefore.body.data.balanceSatang);
  });

  it('TEST-69 (AC-02-06 / BR-01b): preserves different-day allowance and INCOME exemption when daily EXPENSE cap is reached', async () => {
    // Different calendar date (2026-11-27) still allows EXPENSE
    const otherDayRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 10000.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-27',
        note: 'Monitor purchase on separate day',
      });
    expect(otherDayRes.status).toBe(201);

    // Same calendar date (2026-11-28) still allows large INCOME without note
    const bigIncomeRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'INCOME',
        amount: 100000.0,
        categoryId: incomeCatId,
        transactionDate: '2026-11-28',
      });
    expect(bigIncomeRes.status).toBe(201);
  });

  it('TEST-70 (AC-02-07 / F-07 Edit): enforces BR-01a and BR-01b on PUT /api/transactions/:id with self-exclusion', async () => {
    // Create 30,000.00 THB EXPENSE on 2026-11-26
    const createRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 30000.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-26',
        note: 'Laptop hardware purchase',
      });
    expect(createRes.status).toBe(201);
    const txId = createRes.body.data.id;

    // Self-excluded edit: 30,000 -> 45,000 (must NOT double-count 30k + 45k = 75k) -> 200 OK
    const validEdit = await request(app)
      .put(`/api/transactions/${txId}`)
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 45000.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-26',
        note: 'Laptop hardware + warranty upgrade',
      });
    expect(validEdit.status).toBe(200);
    expect(validEdit.body.data.amountSatang).toBe(4500000);

    // Edit exceeding daily cap (50,000.01) -> REJECTED (400)
    const capOverflowEdit = await request(app)
      .put(`/api/transactions/${txId}`)
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 50000.01,
        categoryId: expenseCatId,
        transactionDate: '2026-11-26',
        note: 'Over daily cap attempt',
      });
    expect(capOverflowEdit.status).toBe(400);
    expect(capOverflowEdit.body.error?.code).toBe('VALIDATION_ERROR');

    // Edit >= 10,000 with short note (< 5 chars) -> REJECTED (400)
    const shortNoteEdit = await request(app)
      .put(`/api/transactions/${txId}`)
      .set('Cookie', [userACookie])
      .send({
        type: 'EXPENSE',
        amount: 15000.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-26',
        note: 'abc',
      });
    expect(shortNoteEdit.status).toBe(400);
    expect(shortNoteEdit.body.error?.code).toBe('VALIDATION_ERROR');

    // Verify DB row remained untouched at 45,000.00 THB
    const persisted = await prisma.transaction.findUnique({ where: { id: txId } });
    expect(persisted?.amountSatang).toBe(4500000n);
  });

  it('TEST-71 (AC-02-07 / Security): isolates daily cap per user and preserves 401, 403 Admin, and 404 foreign-tx rules', async () => {
    // User A is at 50,000.00 on 2026-11-28, yet User B can still log 20,000.00 on 2026-11-28
    const userBRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', [userBCookie])
      .send({
        type: 'EXPENSE',
        amount: 20000.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-28',
        note: 'User B independent purchase',
      });
    expect(userBRes.status).toBe(201);
    expect(userBId).toBeTruthy();

    // User B cannot inspect or modify User A's transaction (404 Not Found per BR-04/D-04)
    const foreignGet = await request(app)
      .get(`/api/transactions/${userACapDayTxId}`)
      .set('Cookie', [userBCookie]);
    expect(foreignGet.status).toBe(404);

    // Administrator denied on POST /api/transactions (403 Forbidden per BR-07)
    const adminPost = await request(app)
      .post('/api/transactions')
      .set('Cookie', [adminCookie])
      .send({
        type: 'EXPENSE',
        amount: 100.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-28',
        note: 'Admin forbidden',
      });
    expect(adminPost.status).toBe(403);

    // Unauthenticated denied on POST /api/transactions (401 Unauthorized per NFR-01)
    const anonPost = await request(app)
      .post('/api/transactions')
      .send({
        type: 'EXPENSE',
        amount: 100.0,
        categoryId: expenseCatId,
        transactionDate: '2026-11-28',
      });
    expect(anonPost.status).toBe(401);
  });
});

describe('Lab 7 Domain Unit Tests: BR-01a & BR-01b Exact BigInt Satang Boundaries', () => {
  it('TEST-67 (Unit / BR-01a): validateHighValueExpenseNote checks exact 999,999n vs 1,000,000n satang boundaries', () => {
    expect(HIGH_VALUE_EXPENSE_THRESHOLD_SATANG).toBe(1_000_000n);
    expect(validateHighValueExpenseNote('EXPENSE', 999_999n, null).valid).toBe(true);
    expect(validateHighValueExpenseNote('EXPENSE', 1_000_000n, null).valid).toBe(false);
    expect(validateHighValueExpenseNote('EXPENSE', 1_000_000n, '   ').valid).toBe(false);
    expect(validateHighValueExpenseNote('EXPENSE', 1_000_000n, 'abcd').valid).toBe(false);
    expect(validateHighValueExpenseNote('EXPENSE', 1_000_000n, 'Rent!').valid).toBe(true);
    expect(validateHighValueExpenseNote('INCOME', 999_999_999n, null).valid).toBe(true);
  });

  it('TEST-68 (Unit / BR-01b): validateDailyExpenseCap checks exact 5,000,000n vs 5,000,001n satang boundaries', () => {
    expect(DAILY_EXPENSE_CAP_SATANG).toBe(5_000_000n);
    const exactOk = validateDailyExpenseCap(4_000_000n, 1_000_000n, '2026-11-28');
    expect(exactOk.valid).toBe(true);
    expect(exactOk.value?.remainingSatang).toBe(0n);

    const overOneSatang = validateDailyExpenseCap(4_000_000n, 1_000_001n, '2026-11-28');
    expect(overOneSatang.valid).toBe(false);
    expect(overOneSatang.error).toContain('฿50,000.00');
    expect(overOneSatang.error).toContain('฿10,000.00');
  });
});
