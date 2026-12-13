import {
  Category,
  Expense,
  ExpenseSplit,
  Household,
  Member,
  MemberStatus,
  SplitType,
  TransactionStatus,
  UserRole,
} from '../types';
import { getInitialsAvatar } from '../utils/storageSanitizers';

export interface DbHouseholdRow {
  id: string;
  name: string;
  code: string;
  currency: string | null;
  default_split_rule: SplitType | null;
  cover_image: string | null;
  created_at: string;
}

export interface DbMemberRow {
  id: string;
  household_id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: UserRole;
  status: MemberStatus;
  income: number | string | null;
}

export interface DbCategoryRow {
  id: string;
  household_id: string;
  name: string;
  definition: string | null;
  icon: string;
  budget_limit: number | string | null;
  color: string;
  subcategories: string[] | null;
}

export interface DbExpenseSplitRow {
  id?: string;
  expense_id: string;
  member_id: string;
  amount: number | string;
  percentage: number | string;
}

export interface DbExpenseRow {
  id: string;
  household_id: string;
  title: string;
  amount: number | string;
  category_id: string | null;
  subcategory: string | null;
  paid_by_id: string;
  date: string;
  status: TransactionStatus;
  notes: string | null;
  receipt_url: string | null;
  created_at: string;
  expense_splits?: DbExpenseSplitRow[];
}

export function mapRowToMember(row: DbMemberRow): Member {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatar: row.avatar || getInitialsAvatar(row.name),
    role: row.role,
    status: row.status,
    income: row.income !== null && row.income !== undefined ? Number(row.income) : undefined,
  };
}

export function mapRowToHousehold(row: DbHouseholdRow, members: Member[]): Household {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    currency: row.currency || 'COP',
    defaultSplitRule: row.default_split_rule || '50_50',
    createdDate: row.created_at.split('T')[0],
    members,
    coverImage: row.cover_image || undefined,
  };
}

export function mapRowToCategory(row: DbCategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    definition: row.definition || undefined,
    icon: row.icon,
    budgetLimit: Number(row.budget_limit ?? 0),
    color: row.color,
    subcategories: Array.isArray(row.subcategories) ? row.subcategories : [],
  };
}

export function mapRowToExpense(row: DbExpenseRow): Expense {
  const splits: ExpenseSplit[] = (row.expense_splits || []).map((s) => ({
    memberId: s.member_id,
    amount: Number(s.amount),
    percentage: Number(s.percentage),
  }));

  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    categoryId: row.category_id || '',
    subcategory: row.subcategory || undefined,
    paidById: row.paid_by_id,
    date: row.date,
    status: row.status,
    notes: row.notes || undefined,
    receiptUrl: row.receipt_url || undefined,
    splits,
    createdAt: row.created_at,
  };
}

export function mapExpenseToInsertRow(
  householdId: string,
  expense: Omit<Expense, 'id' | 'createdAt'>
) {
  return {
    household_id: householdId,
    title: expense.title,
    amount: expense.amount,
    category_id: expense.categoryId || null,
    subcategory: expense.subcategory ?? null,
    paid_by_id: expense.paidById,
    date: expense.date,
    status: expense.status,
    notes: expense.notes ?? null,
    receipt_url: expense.receiptUrl ?? null,
  };
}

export function mapSplitsToInsertRows(expenseId: string, splits: ExpenseSplit[]) {
  return splits.map((s) => ({
    expense_id: expenseId,
    member_id: s.memberId,
    amount: s.amount,
    percentage: s.percentage,
  }));
}
