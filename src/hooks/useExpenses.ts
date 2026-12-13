import { useCallback, useEffect, useState } from 'react';
import { INITIAL_CATEGORIES, INITIAL_EXPENSES } from '../data';
import { Category, Expense, Member } from '../types';
import { OnboardingData } from '../components/auth/OnboardingWizard';
import { sanitizeCategories, sanitizeExpenses } from '../utils/storageSanitizers';
import {
  createExpenseRemote,
  deleteExpenseRemote,
  settlePendingExpensesRemote,
  updateCategoryBudgetRemote,
  updateExpenseRemote,
} from '../services/koparApi';

interface UseExpensesOptions {
  isCloudSession?: boolean;
  householdId?: string;
}

export function useExpenses({ isCloudSession = false, householdId }: UseExpensesOptions = {}) {
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('splithome_categories');
    if (saved) {
      try {
        const sanitized = sanitizeCategories(JSON.parse(saved), INITIAL_CATEGORIES);
        if (sanitized) return sanitized;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_CATEGORIES;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('splithome_expenses');
    if (saved) {
      try {
        return sanitizeExpenses(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_EXPENSES;
  });

  useEffect(() => {
    localStorage.setItem('splithome_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('splithome_expenses', JSON.stringify(expenses));
  }, [expenses]);

  const hydrateExpensesFromCloud = useCallback(
    (cloudCategories: Category[], cloudExpenses: Expense[]) => {
      if (cloudCategories.length > 0) {
        setCategories(cloudCategories);
      }
      setExpenses(cloudExpenses);
    },
    []
  );

  const handleAddExpense = (newExpenseData: Omit<Expense, 'id' | 'createdAt'>) => {
    const tempId = `exp_${Date.now()}`;
    const newExpense: Expense = {
      ...newExpenseData,
      id: tempId,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExpense, ...prev]);

    if (isCloudSession && householdId) {
      createExpenseRemote(householdId, newExpenseData)
        .then((savedExpense) => {
          setExpenses((prev) => prev.map((e) => (e.id === tempId ? savedExpense : e)));
        })
        .catch((err) => console.error('Error guardando gasto en Supabase:', err));
    }
  };

  const handleUpdateExpense = (
    expenseId: string,
    updatedData: Omit<Expense, 'id' | 'createdAt'>
  ) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === expenseId
          ? {
              ...e,
              ...updatedData,
            }
          : e
      )
    );

    if (isCloudSession && householdId) {
      updateExpenseRemote(householdId, expenseId, updatedData).catch((err) =>
        console.error('Error actualizando gasto en Supabase:', err)
      );
    }
  };

  const handleDeleteExpense = (expenseId: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== expenseId));

    if (isCloudSession) {
      deleteExpenseRemote(expenseId).catch((err) =>
        console.error('Error eliminando gasto en Supabase:', err)
      );
    }
  };

  const handleUpdateCategoryBudget = (categoryId: string, newLimit: number) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, budgetLimit: newLimit } : c))
    );

    if (isCloudSession) {
      updateCategoryBudgetRemote(categoryId, newLimit).catch((err) =>
        console.error('Error actualizando presupuesto en Supabase:', err)
      );
    }
  };

  const handleUpdateAllCategoryBudgets = (updatedBudgets: Record<string, number>) => {
    setCategories((prev) =>
      prev.map((c) =>
        updatedBudgets[c.id] !== undefined
          ? { ...c, budgetLimit: updatedBudgets[c.id] }
          : c
      )
    );

    if (isCloudSession) {
      Promise.all(
        Object.entries(updatedBudgets).map(([catId, limit]) =>
          updateCategoryBudgetRemote(catId, limit)
        )
      ).catch((err) => console.error('Error actualizando presupuestos en Supabase:', err));
    }
  };

  const handleSettlePeriod = (_settlementNote: string) => {
    // Mark all pending expenses as PAGADO / Conciliados
    setExpenses((prev) => prev.map((e) => ({ ...e, status: 'PAGADO' as const })));

    if (isCloudSession && householdId) {
      settlePendingExpensesRemote(householdId).catch((err) =>
        console.error('Error liquidando período en Supabase:', err)
      );
    }
  };

  const applyOnboardingBudgetAndExpense = (
    data: OnboardingData,
    adminMember: Member,
    invitedMembersList: Member[],
    allHouseholdMembers: Member[]
  ) => {
    if (data.budget && data.budget.categories.length > 0) {
      setCategories((prevCategories) =>
        prevCategories.map((cat) => {
          const allocation = data.budget?.categories.find((c) => c.categoryId === cat.id);
          if (allocation && allocation.amount > 0) {
            return {
              ...cat,
              budgetLimit: allocation.amount,
            };
          }
          return cat;
        })
      );
    }

    let newExpenses: Expense[] = [];
    if (data.initialExpense && data.initialExpense.amount > 0) {
      const payer =
        data.initialExpense.paidBy === 'creator'
          ? adminMember
          : invitedMembersList[0] || adminMember;
      const splitAmount = Math.round(data.initialExpense.amount / allHouseholdMembers.length);
      const firstExpense: Expense = {
        id: `exp_${Date.now()}`,
        title: data.initialExpense.title,
        amount: data.initialExpense.amount,
        categoryId: data.initialExpense.categoryId || 'cat_fijos',
        subcategory: 'Gasto inicial',
        paidById: payer.id,
        date: new Date().toISOString().split('T')[0],
        status: 'PAGADO',
        splits: allHouseholdMembers.map((m) => ({
          memberId: m.id,
          amount: splitAmount,
          percentage: Math.round(100 / allHouseholdMembers.length),
        })),
        createdAt: new Date().toISOString(),
      };
      newExpenses = [firstExpense];
    }

    setExpenses(newExpenses);
    localStorage.setItem('splithome_expenses', JSON.stringify(newExpenses));
  };

  const resetExpenses = () => {
    setCategories(INITIAL_CATEGORIES);
    setExpenses(INITIAL_EXPENSES);
  };

  return {
    categories,
    expenses,
    hydrateExpensesFromCloud,
    handleAddExpense,
    handleUpdateExpense,
    handleDeleteExpense,
    handleUpdateCategoryBudget,
    handleUpdateAllCategoryBudgets,
    handleSettlePeriod,
    applyOnboardingBudgetAndExpense,
    resetExpenses,
  };
}
