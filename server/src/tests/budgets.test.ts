import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { TransactionType } from '@prisma/client';
import { app } from '../app';
import { prisma } from '../db';
import { computeMonthlySummary } from '../utils/summaryCalculation';

describe('F-13: Monthly Budgets & Over-Budget Warning (TDD)', () => {
  const userAEmail = 'budget_user_a@pocket48.local';
  const userBEmail = 'budget_user_b@pocket48.local';
  const adminEmail = 'budget_admin@pocket48.local';
  const password = 'BudgetPassword123!';

  const categoryNames = [
    'BudgetTestFood',
    'BudgetTestSalary',
    'BudgetTestInactive',
  ];

  let userAId = '';
  let userBId = '';
  let userACookie = '';
  let userBCookie = '';
  let adminCookie = '';

  let foodCategoryId = '';
  let salaryCategoryId = '';
  let inactiveCategoryId = '';

  async function cleanup() {
    await prisma.budget.deleteMany({
      where: {
        user: { email: { in: [userAEmail, userBEmail, adminEmail] } },
      },
    });
    await prisma.transaction.deleteMany({
      where: {
        user: { email: { in: [userAEmail, userBEmail, adminEmail] } },
      },
    });
    await prisma.category.deleteMany({
      where: { name: { in: categoryNames } },
    });
    await prisma.session.deleteMany({
      where: {
        user: { email: { in: [userAEmail, userBEmail, adminEmail] } },
      },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [userAEmail, userBEmail, adminEmail] } },
    });
  }

  beforeAll(async () => {
    await cleanup();
    const passwordHash = await bcrypt.hash(password, 10);

    const [userA, userB] = await Promise.all([
      prisma.user.create({
        data: {
          email: userAEmail,
          passwordHash,
          displayName: 'User A Budget Test',
          role: 'USER',
          isActive: true,
        },
      }),
      prisma.user.create({
        data: {
          email: userBEmail,
          passwordHash,
          displayName: 'User B Budget Test',
          role: 'USER',
          isActive: true,
        },
      }),
      prisma.user.create({
        data: {
          email: adminEmail,
          passwordHash,
          displayName: 'Admin Budget Test',
          role: 'ADMINISTRATOR',
          isActive: true,
        },
      }),
    ]);

    userAId = userA.id;
    userBId = userB.id;

    const [foodCat, salaryCat, inactiveCat] = await Promise.all([
      prisma.category.create({
        data: { name: 'BudgetTestFood', type: 'EXPENSE', isActive: true },
      }),
      prisma.category.create({
        data: { name: 'BudgetTestSalary', type: 'INCOME', isActive: true },
      }),
      prisma.category.create({
        data: { name: 'BudgetTestInactive', type: 'EXPENSE', isActive: false },
      }),
    ]);

    foodCategoryId = foodCat.id;
    salaryCategoryId = salaryCat.id;
    inactiveCategoryId = inactiveCat.id;

    const loginA = await request(app)
      .post('/api/auth/login')
      .send({ email: userAEmail, password });
    userACookie =
      (loginA.headers['set-cookie'] as string[])?.find((c) =>
        c.startsWith('pocket48_session=')
      ) || '';

    const loginB = await request(app)
      .post('/api/auth/login')
      .send({ email: userBEmail, password });
    userBCookie =
      (loginB.headers['set-cookie'] as string[])?.find((c) =>
        c.startsWith('pocket48_session=')
      ) || '';

    const loginAdmin = await request(app)
      .post('/api/auth/login')
      .send({ email: adminEmail, password });
    adminCookie =
      (loginAdmin.headers['set-cookie'] as string[])?.find((c) =>
        c.startsWith('pocket48_session=')
      ) || '';
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it('Unit (AC-13-02): computeMonthlySummary sets overBudget=true only when expense strictly exceeds budget', () => {
    const result = computeMonthlySummary(
      '2026-11',
      [
        {
          type: TransactionType.EXPENSE,
          amountSatang: 300000n,
          categoryId: 'cat-equal',
          category: { id: 'cat-equal', name: 'Equal' },
        },
        {
          type: TransactionType.EXPENSE,
          amountSatang: 300001n,
          categoryId: 'cat-over',
          category: { id: 'cat-over', name: 'Over' },
        },
      ],
      [
        { categoryId: 'cat-equal', amountSatang: 300000n },
        { categoryId: 'cat-over', amountSatang: 300000n },
      ]
    );

    const equalItem = result.expenseByCategory.find((c) => c.categoryId === 'cat-equal');
    const overItem = result.expenseByCategory.find((c) => c.categoryId === 'cat-over');

    expect(equalItem?.overBudget).toBe(false);
    expect(equalItem?.remainingSatang).toBe(0);
    expect(overItem?.overBudget).toBe(true);
    expect(overItem?.remainingSatang).toBe(-1);
  });

  it('TEST-55 (AC-13-01): creates and upserts a unique monthly budget for an active EXPENSE category', async () => {
    const createRes = await request(app)
      .put('/api/budgets')
      .set('Cookie', userACookie)
      .send({
        categoryId: foodCategoryId,
        month: '2026-11',
        amount: 3000,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.amountSatang).toBe(300000);
    expect(createRes.body.data.amount).toBe(3000);
    expect(createRes.body.data.categoryId).toBe(foodCategoryId);

    const updateRes = await request(app)
      .put('/api/budgets')
      .set('Cookie', userACookie)
      .send({
        categoryId: foodCategoryId,
        month: '2026-11',
        amount: 2500.5,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.id).toBe(createRes.body.data.id);
    expect(updateRes.body.data.amountSatang).toBe(250050);

    const listRes = await request(app)
      .get('/api/budgets?month=2026-11')
      .set('Cookie', userACookie);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.data[0].amountSatang).toBe(250050);
  });

  it('TEST-56 (AC-13-02): GET /api/summary computes overBudget=true when expense > budget and false when <=', async () => {
    await prisma.transaction.create({
      data: {
        userId: userAId,
        categoryId: foodCategoryId,
        type: 'EXPENSE',
        amountSatang: 250050n,
        transactionDate: '2026-11-10',
        note: 'Exact budget spend',
      },
    });

    const equalSummary = await request(app)
      .get('/api/summary?month=2026-11')
      .set('Cookie', userACookie);

    expect(equalSummary.status).toBe(200);
    expect(equalSummary.body.data.expenseByCategory[0].overBudget).toBe(false);
    expect(equalSummary.body.data.expenseByCategory[0].budgetSatang).toBe(250050);

    await prisma.transaction.create({
      data: {
        userId: userAId,
        categoryId: foodCategoryId,
        type: 'EXPENSE',
        amountSatang: 100n,
        transactionDate: '2026-11-11',
        note: 'Over by 1 THB',
      },
    });

    const overSummary = await request(app)
      .get('/api/summary?month=2026-11')
      .set('Cookie', userACookie);

    expect(overSummary.status).toBe(200);
    expect(overSummary.body.data.expenseByCategory[0].overBudget).toBe(true);
    expect(overSummary.body.data.expenseByCategory[0].remainingSatang).toBe(-100);
  });

  it('TEST-57 (AC-13-03, AC-13-04): rejects <=0, >2 decimals, INCOME categories, and inactive categories', async () => {
    const zeroRes = await request(app)
      .put('/api/budgets')
      .set('Cookie', userACookie)
      .send({ categoryId: foodCategoryId, month: '2026-11', amount: 0 });
    expect(zeroRes.status).toBe(400);

    const negativeRes = await request(app)
      .put('/api/budgets')
      .set('Cookie', userACookie)
      .send({ categoryId: foodCategoryId, month: '2026-11', amount: -10 });
    expect(negativeRes.status).toBe(400);

    const decimalRes = await request(app)
      .put('/api/budgets')
      .set('Cookie', userACookie)
      .send({ categoryId: foodCategoryId, month: '2026-11', amount: 100.123 });
    expect(decimalRes.status).toBe(400);

    const overflowRes = await request(app)
      .put('/api/budgets')
      .set('Cookie', userACookie)
      .send({ categoryId: foodCategoryId, month: '2026-11', amount: 10000000 });
    expect(overflowRes.status).toBe(400);

    const incomeRes = await request(app)
      .put('/api/budgets')
      .set('Cookie', userACookie)
      .send({ categoryId: salaryCategoryId, month: '2026-11', amount: 5000 });
    expect(incomeRes.status).toBe(400);

    const inactiveRes = await request(app)
      .put('/api/budgets')
      .set('Cookie', userACookie)
      .send({ categoryId: inactiveCategoryId, month: '2026-11', amount: 500 });
    expect(inactiveRes.status).toBe(400);
  });

  it('TEST-58 (AC-13-05): enforces strict user ownership isolation and role restrictions', async () => {
    const unauthRes = await request(app).get('/api/budgets?month=2026-11');
    expect(unauthRes.status).toBe(401);

    const adminRes = await request(app)
      .get('/api/budgets?month=2026-11')
      .set('Cookie', adminCookie);
    expect(adminRes.status).toBe(403);

    const userAList = await request(app)
      .get('/api/budgets?month=2026-11')
      .set('Cookie', userACookie);
    const budgetId = userAList.body.data[0].id as string;

    const userBList = await request(app)
      .get('/api/budgets?month=2026-11')
      .set('Cookie', userBCookie);
    expect(userBList.status).toBe(200);
    expect(userBList.body.data).toHaveLength(0);

    const userBDelete = await request(app)
      .delete(`/api/budgets/${budgetId}`)
      .set('Cookie', userBCookie);
    expect(userBDelete.status).toBe(404);

    // Confirm User B has no budgets created
    const userBCount = await prisma.budget.count({ where: { userId: userBId } });
    expect(userBCount).toBe(0);

    const userADelete = await request(app)
      .delete(`/api/budgets/${budgetId}`)
      .set('Cookie', userACookie);
    expect(userADelete.status).toBe(200);
    expect(userADelete.body.data.deleted).toBe(true);
  });
});
