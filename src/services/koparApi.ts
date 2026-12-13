import { supabase } from '../lib/supabase';
import { Category, Expense, Household, Member, SplitType } from '../types';
import {
  DbCategoryRow,
  DbExpenseRow,
  DbHouseholdRow,
  DbMemberRow,
  mapExpenseToInsertRow,
  mapRowToCategory,
  mapRowToExpense,
  mapRowToHousehold,
  mapRowToMember,
  mapSplitsToInsertRows,
} from './supabaseMappers';

export interface HouseholdBundle {
  household: Household;
  members: Member[];
  currentMember: Member;
  categories: Category[];
  expenses: Expense[];
}

export async function fetchHouseholdBundle(userId: string): Promise<HouseholdBundle | null> {
  const { data: memberRow, error: memberErr } = await supabase
    .from('members')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (memberErr) throw memberErr;
  if (!memberRow || !memberRow.household_id) return null;

  const householdId = memberRow.household_id as string;

  const [hhRes, membersRes, catsRes, expRes] = await Promise.all([
    supabase.from('households').select('*').eq('id', householdId).single(),
    supabase.from('members').select('*').eq('household_id', householdId).order('created_at', { ascending: true }),
    supabase.from('categories').select('*').eq('household_id', householdId),
    supabase
      .from('expenses')
      .select('*, expense_splits(*)')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false }),
  ]);

  if (hhRes.error) throw hhRes.error;
  if (membersRes.error) throw membersRes.error;
  if (catsRes.error) throw catsRes.error;
  if (expRes.error) throw expRes.error;

  const members = ((membersRes.data || []) as DbMemberRow[]).map(mapRowToMember);
  const currentMember =
    members.find((m) => m.id === userId) || mapRowToMember(memberRow as DbMemberRow);
  const household = mapRowToHousehold(hhRes.data as DbHouseholdRow, members);
  const categories = ((catsRes.data || []) as DbCategoryRow[]).map(mapRowToCategory);
  const expenses = ((expRes.data || []) as DbExpenseRow[]).map(mapRowToExpense);

  return { household, members, currentMember, categories, expenses };
}

export async function createHouseholdWithAdmin(params: {
  householdName: string;
  code: string;
  currency: string;
  defaultSplitRule: SplitType;
  coverImage?: string;
  memberName: string;
  memberEmail: string;
  memberAvatar: string;
  categories: Category[];
}): Promise<string> {
  const { data, error } = await supabase.rpc('create_household_with_admin', {
    p_household_name: params.householdName,
    p_code: params.code,
    p_currency: params.currency,
    p_default_split_rule: params.defaultSplitRule,
    p_cover_image: params.coverImage ?? null,
    p_member_name: params.memberName,
    p_member_email: params.memberEmail,
    p_member_avatar: params.memberAvatar,
    p_categories: params.categories,
  });

  if (error) throw error;
  return data as string;
}

export async function joinHouseholdByCode(params: {
  code: string;
  memberName: string;
  memberEmail: string;
  memberAvatar: string;
}): Promise<string> {
  const { data, error } = await supabase.rpc('join_household_by_code', {
    p_code: params.code,
    p_member_name: params.memberName,
    p_member_email: params.memberEmail,
    p_member_avatar: params.memberAvatar,
  });

  if (error) throw error;
  return data as string;
}

export async function updateHouseholdFields(
  householdId: string,
  fields: Partial<{
    name: string;
    currency: string;
    default_split_rule: SplitType;
    cover_image: string;
  }>
): Promise<void> {
  const { error } = await supabase.from('households').update(fields).eq('id', householdId);
  if (error) throw error;
}

export async function transferAdminRemote(newAdminMemberId: string): Promise<void> {
  const { error } = await supabase.rpc('transfer_household_admin', {
    p_new_admin_id: newAdminMemberId,
  });
  if (error) throw error;
}

export async function deleteMemberRemote(memberId: string): Promise<void> {
  const { error } = await supabase.from('members').delete().eq('id', memberId);
  if (error) throw error;
}

export async function updateCategoryBudgetRemote(
  categoryId: string,
  budgetLimit: number
): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .update({ budget_limit: budgetLimit })
    .eq('id', categoryId);
  if (error) throw error;
}

export async function createExpenseRemote(
  householdId: string,
  expense: Omit<Expense, 'id' | 'createdAt'>
): Promise<Expense> {
  const { data: inserted, error: expErr } = await supabase
    .from('expenses')
    .insert(mapExpenseToInsertRow(householdId, expense))
    .select('*')
    .single();

  if (expErr) throw expErr;

  if (expense.splits.length > 0) {
    const { error: splitsErr } = await supabase
      .from('expense_splits')
      .insert(mapSplitsToInsertRows(inserted.id, expense.splits));
    if (splitsErr) throw splitsErr;
  }

  return mapRowToExpense({
    ...(inserted as DbExpenseRow),
    expense_splits: mapSplitsToInsertRows(inserted.id, expense.splits),
  });
}

export async function updateExpenseRemote(
  householdId: string,
  expenseId: string,
  updatedData: Omit<Expense, 'id' | 'createdAt'>
): Promise<void> {
  const { error: expErr } = await supabase
    .from('expenses')
    .update(mapExpenseToInsertRow(householdId, updatedData))
    .eq('id', expenseId);
  if (expErr) throw expErr;

  const { error: delErr } = await supabase
    .from('expense_splits')
    .delete()
    .eq('expense_id', expenseId);
  if (delErr) throw delErr;

  if (updatedData.splits.length > 0) {
    const { error: insErr } = await supabase
      .from('expense_splits')
      .insert(mapSplitsToInsertRows(expenseId, updatedData.splits));
    if (insErr) throw insErr;
  }
}

export async function deleteExpenseRemote(expenseId: string): Promise<void> {
  const { error } = await supabase.from('expenses').delete().eq('id', expenseId);
  if (error) throw error;
}

export async function settlePendingExpensesRemote(householdId: string): Promise<void> {
  const { error } = await supabase
    .from('expenses')
    .update({ status: 'PAGADO' })
    .eq('household_id', householdId)
    .neq('status', 'PAGADO');
  if (error) throw error;
}
