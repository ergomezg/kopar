import { describe, expect, it } from 'vitest';
import { INITIAL_CATEGORIES } from '../data';
import { Expense, Household, Member } from '../types';
import {
  getInitialsAvatar,
  sanitizeCategories,
  sanitizeCurrentMember,
  sanitizeExpenses,
  sanitizeHousehold,
  sanitizeMembersList,
} from './storageSanitizers';

const baseMember = (overrides: Partial<Member>): Member => ({
  id: 'user_2',
  name: 'Natalia',
  email: 'natalia@kopar.app',
  avatar: 'avatar.png',
  role: 'member',
  status: 'active',
  ...overrides,
});

describe('storageSanitizers', () => {
  it('removes legacy Alex/user_1, normalizes names, and enforces exactly 1 admin', () => {
    const raw: Member[] = [
      baseMember({ id: 'user_1', name: 'Alex', role: 'admin' }),
      baseMember({ id: 'user_2', name: 'Natalia', role: 'admin' }),
      baseMember({ id: 'user_3', name: 'Mateo', role: 'admin' }),
    ];

    const result = sanitizeMembersList(raw);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ id: 'user_2', name: 'Natalia Gómez', role: 'admin' });
    expect(result[1]).toMatchObject({ id: 'user_3', name: 'Mateo Morales', role: 'member' });
  });

  it('promotes the first remaining member to admin if no admin exists', () => {
    const raw: Member[] = [
      baseMember({ id: 'user_2', name: 'Natalia', role: 'member' }),
      baseMember({ id: 'user_3', name: 'Mateo', role: 'member' }),
    ];

    const result = sanitizeMembersList(raw);
    expect(result[0].role).toBe('admin');
    expect(result[1].role).toBe('member');
  });

  it('sanitizes legacy household names and returns null when no valid members remain', () => {
    const legacyHousehold: Household = {
      id: 'hh_1',
      name: 'SplitHome',
      code: 'KOPAR-1234',
      currency: 'COP',
      defaultSplitRule: '50_50',
      createdDate: '2026-01-01',
      members: [baseMember({ id: 'user_2', name: 'Natalia', role: 'member' })],
    };

    const cleaned = sanitizeHousehold(legacyHousehold);
    expect(cleaned?.name).toBe('KOPAR');
    expect(cleaned?.members[0].role).toBe('admin');

    const emptyAfterFilter = sanitizeHousehold({
      ...legacyHousehold,
      members: [baseMember({ id: 'user_1', name: 'Alex', role: 'admin' })],
    });
    expect(emptyAfterFilter).toBeNull();
  });

  it('rejects legacy Alex as currentMember and normalizes valid members', () => {
    expect(sanitizeCurrentMember(baseMember({ id: 'user_1', name: 'Alex' }))).toBeNull();
    expect(sanitizeCurrentMember(baseMember({ id: 'user_3', name: 'Mateo' }))?.name).toBe('Mateo Morales');
  });

  it('merges valid saved category limits with INITIAL_CATEGORIES and rejects legacy taxonomy', () => {
    const legacy = [{ ...INITIAL_CATEGORIES[0], id: 'cat_1', subcategories: [] }];
    expect(sanitizeCategories(legacy, INITIAL_CATEGORIES)).toBeNull();

    const saved = INITIAL_CATEGORIES.map((c) =>
      c.id === 'cat_fijos' ? { ...c, budgetLimit: 999000 } : c
    );
    const merged = sanitizeCategories(saved, INITIAL_CATEGORIES);
    expect(merged?.find((c) => c.id === 'cat_fijos')?.budgetLimit).toBe(999000);
  });

  it('migrates legacy expense category IDs and user_1 references', () => {
    const legacyExpense: Expense = {
      id: 'exp_1',
      title: 'Internet',
      amount: 100000,
      categoryId: 'cat_2',
      paidById: 'user_1',
      date: '2026-08-01',
      status: 'PAGADO',
      splits: [{ memberId: 'user_1', amount: 100000, percentage: 100 }],
      createdAt: '2026-08-01T00:00:00Z',
    };

    const [migrated] = sanitizeExpenses([legacyExpense]);
    expect(migrated.categoryId).toBe('cat_fijos');
    expect(migrated.subcategory).toBe('Internet hogar');
    expect(migrated.paidById).toBe('user_2');
    expect(migrated.splits[0].memberId).toBe('user_2');
  });

  it('generates SVG data URI with uppercase initials', () => {
    const uri = getInitialsAvatar('Natalia Gómez');
    expect(uri.startsWith('data:image/svg+xml;utf8,')).toBe(true);
    expect(uri).toContain('>NG<');
  });
});
