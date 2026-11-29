import { Router, Request, Response } from 'express';
import { TransactionType } from '@prisma/client';
import { prisma } from '../db';
import { requireRole } from '../middleware/auth';
import { validateAmount } from '../utils/transactionValidation';
import { satangToExactNumber, validateMonthParam } from '../utils/summaryCalculation';

export const budgetsRouter = Router();

// All budget endpoints require authenticated USER (BR-07, AC-13-05)
budgetsRouter.use(requireRole(['USER']));

function formatBudgetResponse(budget: {
  id: string;
  categoryId: string;
  month: string;
  amountSatang: bigint;
  createdAt: Date;
  updatedAt: Date;
  category: {
    id: string;
    name: string;
    type: TransactionType;
    isActive: boolean;
  };
}) {
  return {
    id: budget.id,
    categoryId: budget.categoryId,
    categoryName: budget.category.name,
    month: budget.month,
    amount: satangToExactNumber(budget.amountSatang),
    amountSatang: Number(budget.amountSatang),
    createdAt: budget.createdAt,
    updatedAt: budget.updatedAt,
  };
}

// GET /api/budgets?month=YYYY-MM — List signed-in user's monthly budgets (F-13, AC-13-05)
budgetsRouter.get('/', async (req: Request, res: Response) => {
  const monthValidation = validateMonthParam(req.query.month);
  if (!monthValidation.valid || !monthValidation.value) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: monthValidation.error || 'Month must be in YYYY-MM format.',
      },
    });
  }

  try {
    const budgets = await prisma.budget.findMany({
      where: {
        userId: req.user!.id,
        month: monthValidation.value.month,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            type: true,
            isActive: true,
          },
        },
      },
      orderBy: {
        category: {
          name: 'asc',
        },
      },
    });

    return res.status(200).json({
      data: budgets.map(formatBudgetResponse),
    });
  } catch {
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to load monthly budgets',
      },
    });
  }
});

// PUT /api/budgets — Create or update a monthly budget for an active EXPENSE category (F-13, BR-09)
budgetsRouter.put('/', async (req: Request, res: Response) => {
  const { categoryId, month, amount } = req.body ?? {};

  if (typeof categoryId !== 'string' || categoryId.trim().length === 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Category ID is required.',
      },
    });
  }

  const monthValidation = validateMonthParam(month);
  if (!monthValidation.valid || !monthValidation.value) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: monthValidation.error || 'Month must be in YYYY-MM format.',
      },
    });
  }

  const amountValidation = validateAmount(amount);
  if (!amountValidation.valid || !amountValidation.value) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: amountValidation.error || 'Budget amount must be a valid positive number.',
      },
    });
  }

  const normalizedCategoryId = categoryId.trim();
  const normalizedMonth = monthValidation.value.month;
  const amountSatang = amountValidation.value.amountSatang;

  try {
    const category = await prisma.category.findUnique({
      where: { id: normalizedCategoryId },
      select: {
        id: true,
        name: true,
        type: true,
        isActive: true,
      },
    });

    if (!category || !category.isActive) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Selected category must exist and be active.',
        },
      });
    }

    if (category.type !== TransactionType.EXPENSE) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Monthly budgets can only be set for EXPENSE categories.',
        },
      });
    }

    const existing = await prisma.budget.findUnique({
      where: {
        userId_categoryId_month: {
          userId: req.user!.id,
          categoryId: normalizedCategoryId,
          month: normalizedMonth,
        },
      },
      select: { id: true },
    });

    const saved = await prisma.budget.upsert({
      where: {
        userId_categoryId_month: {
          userId: req.user!.id,
          categoryId: normalizedCategoryId,
          month: normalizedMonth,
        },
      },
      create: {
        userId: req.user!.id,
        categoryId: normalizedCategoryId,
        month: normalizedMonth,
        amountSatang,
      },
      update: {
        amountSatang,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            type: true,
            isActive: true,
          },
        },
      },
    });

    return res.status(existing ? 200 : 201).json({
      data: formatBudgetResponse(saved),
    });
  } catch {
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to save monthly budget',
      },
    });
  }
});

// DELETE /api/budgets/:id — Delete a monthly budget owned by the signed-in user (AC-13-05)
budgetsRouter.delete('/:id', async (req: Request, res: Response) => {
  const budgetId = req.params.id;
  if (!budgetId || typeof budgetId !== 'string') {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Budget ID is required.',
      },
    });
  }

  try {
    const existing = await prisma.budget.findUnique({
      where: { id: budgetId },
      select: { id: true, userId: true },
    });

    if (!existing || existing.userId !== req.user!.id) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Budget not found',
        },
      });
    }

    await prisma.budget.delete({
      where: { id: budgetId },
    });

    return res.status(200).json({
      data: {
        id: budgetId,
        deleted: true,
      },
    });
  } catch {
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to delete monthly budget',
      },
    });
  }
});
