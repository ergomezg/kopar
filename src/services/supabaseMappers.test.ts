import { describe, expect, it } from 'vitest';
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

describe('supabaseMappers', () => {
  it('maps member row to domain Member with fallback initials avatar and numeric income', () => {
    const row: DbMemberRow = {
      id: 'uuid-m1',
      household_id: 'uuid-h1',
      name: 'Natalia Gómez',
      email: 'natalia@kopar.app',
      avatar: null,
      role: 'admin',
      status: 'active',
      income: '4500000',
    };

    const member = mapRowToMember(row);
    expect(member.id).toBe('uuid-m1');
    expect(member.income).toBe(4500000);
    expect(member.avatar).toContain('data:image/svg+xml;utf8,');
    expect(member.avatar).toContain('>NG<');
  });

  it('maps household row to domain Household with ISO date slice and defaults', () => {
    const row: DbHouseholdRow = {
      id: 'uuid-h1',
      name: 'Casa KOPAR',
      code: 'KOPAR-4821',
      currency: null,
      default_split_rule: null,
      cover_image: 'https://example.com/cover.jpg',
      created_at: '2026-12-13T18:00:00Z',
    };

    const hh = mapRowToHousehold(row, []);
    expect(hh).toMatchObject({
      id: 'uuid-h1',
      name: 'Casa KOPAR',
      code: 'KOPAR-4821',
      currency: 'COP',
      defaultSplitRule: '50_50',
      createdDate: '2026-12-13',
      coverImage: 'https://example.com/cover.jpg',
    });
  });

  it('maps category row with numeric budget_limit and array subcategories', () => {
    const row: DbCategoryRow = {
      id: 'uuid-c1',
      household_id: 'uuid-h1',
      name: 'Gastos Fijos',
      definition: 'Vivienda y servicios',
      icon: 'Home',
      budget_limit: '1500000',
      color: '#0052ff',
      subcategories: ['Arriendo', 'Internet'],
    };

    const cat = mapRowToCategory(row);
    expect(cat.budgetLimit).toBe(1500000);
    expect(cat.subcategories).toEqual(['Arriendo', 'Internet']);
  });

  it('maps expense row + nested splits to domain Expense and back to insert payloads', () => {
    const row: DbExpenseRow = {
      id: 'uuid-e1',
      household_id: 'uuid-h1',
      title: 'Mercado semanal',
      amount: '240000',
      category_id: 'uuid-c1',
      subcategory: 'Supermercado',
      paid_by_id: 'uuid-m1',
      date: '2026-12-10',
      status: 'PENDIENTE',
      notes: 'Frutas y verduras',
      receipt_url: null,
      created_at: '2026-12-10T12:00:00Z',
      expense_splits: [
        { expense_id: 'uuid-e1', member_id: 'uuid-m1', amount: '120000', percentage: '50' },
        { expense_id: 'uuid-e1', member_id: 'uuid-m2', amount: '120000', percentage: '50' },
      ],
    };

    const exp = mapRowToExpense(row);
    expect(exp.amount).toBe(240000);
    expect(exp.paidById).toBe('uuid-m1');
    expect(exp.splits).toEqual([
      { memberId: 'uuid-m1', amount: 120000, percentage: 50 },
      { memberId: 'uuid-m2', amount: 120000, percentage: 50 },
    ]);

    const insertRow = mapExpenseToInsertRow('uuid-h1', exp);
    expect(insertRow).toMatchObject({
      household_id: 'uuid-h1',
      category_id: 'uuid-c1',
      paid_by_id: 'uuid-m1',
      amount: 240000,
    });

    const splitRows = mapSplitsToInsertRows('uuid-e1', exp.splits);
    expect(splitRows).toEqual([
      { expense_id: 'uuid-e1', member_id: 'uuid-m1', amount: 120000, percentage: 50 },
      { expense_id: 'uuid-e1', member_id: 'uuid-m2', amount: 120000, percentage: 50 },
    ]);
  });
});
