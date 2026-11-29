import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { requireRole } from '../middleware/auth';
import {
  computeMonthlySummary,
  satangToExactNumber,
  validateMonthParam,
} from '../utils/summaryCalculation';

export const summaryRouter = Router();

// Monthly summary requires authenticated USER (BR-07, AC-09-04)
summaryRouter.use(requireRole(['USER']));

// GET /api/summary?month=YYYY-MM — Monthly totals & expense breakdown (F-09a, FR-12, BR-08, NFR-07)
summaryRouter.get('/', async (req: Request, res: Response) => {
  const monthValidation = validateMonthParam(req.query.month);
  if (!monthValidation.valid || !monthValidation.value) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: monthValidation.error || 'Month must be in YYYY-MM format.',
      },
    });
  }

  const { month, startDate, endDate } = monthValidation.value;

  try {
    const [rows, budgets, expenseCategories] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          userId: req.user!.id,
          transactionDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        select: {
          type: true,
          amountSatang: true,
          categoryId: true,
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.budget.findMany({
        where: {
          userId: req.user!.id,
          month,
        },
        select: {
          id: true,
          categoryId: true,
          month: true,
          amountSatang: true,
          category: {
            select: {
              name: true,
            },
          },
        },
        orderBy: {
          category: {
            name: 'asc',
          },
        },
      }),
      prisma.category.findMany({
        where: {
          type: 'EXPENSE',
          isActive: true,
        },
        select: {
          id: true,
          name: true,
        },
        orderBy: {
          name: 'asc',
        },
      }),
    ]);

    const summary = computeMonthlySummary(month, rows, budgets);

    return res.status(200).json({
      data: {
        ...summary,
        budgets: budgets.map((b) => ({
          id: b.id,
          categoryId: b.categoryId,
          categoryName: b.category.name,
          month: b.month,
          amount: satangToExactNumber(b.amountSatang),
          amountSatang: Number(b.amountSatang),
        })),
        expenseCategories,
      },
    });
  } catch {
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to compute monthly summary',
      },
    });
  }
});
