import { Category, Expense, Household, Member } from '../types';

function normalizeMemberName(name: string): string {
  if (name === 'Natalia') return 'Natalia Gómez';
  if (name === 'Mateo') return 'Mateo Morales';
  return name;
}

function isLegacyRemovedMember(member: Pick<Member, 'id' | 'name'>): boolean {
  return member.name.toLowerCase().includes('alex') || member.id === 'user_1';
}

/**
 * Sanitizes a list of household members:
 * - Removes legacy placeholder user ("Alex" / "user_1")
 * - Normalizes legacy short names
 * - Enforces the strict 1-admin-per-household rule
 */
export function sanitizeMembersList(rawMembers: Member[]): Member[] {
  let foundAdmin = false;
  const filtered = rawMembers
    .filter((m) => !isLegacyRemovedMember(m))
    .map((m) => {
      let role = m.role;
      if (role === 'admin') {
        if (!foundAdmin) {
          foundAdmin = true;
        } else {
          role = 'member';
        }
      }
      return {
        ...m,
        role,
        name: normalizeMemberName(m.name),
      };
    });

  if (filtered.length > 0 && !foundAdmin) {
    filtered[0] = { ...filtered[0], role: 'admin' };
  }

  return filtered;
}

export function sanitizeHousehold(parsed: Household): Household | null {
  const filteredMembers = sanitizeMembersList(parsed.members || []);
  if (filteredMembers.length === 0) {
    return null;
  }

  const sanitizedName =
    parsed.name === 'SplitHome' || parsed.name === 'DUOPAY+'
      ? 'KOPAR'
      : parsed.name || 'KOPAR';

  return {
    ...parsed,
    name: sanitizedName,
    members: filteredMembers,
  };
}

export function sanitizeCurrentMember(parsed: Member): Member | null {
  if (isLegacyRemovedMember(parsed)) {
    return null;
  }

  return {
    ...parsed,
    name: normalizeMemberName(parsed.name),
  };
}

export function sanitizeCategories(
  parsed: Category[],
  initialCategories: Category[]
): Category[] | null {
  const hasTaxonomy = parsed.some(
    (c) => c.id === 'cat_fijos' || (c.subcategories && c.subcategories.length > 0)
  );
  if (!hasTaxonomy) {
    return null;
  }

  return initialCategories.map((initCat) => {
    const existing = parsed.find((p) => p.id === initCat.id);
    return existing ? { ...initCat, budgetLimit: existing.budgetLimit } : initCat;
  });
}

export function sanitizeExpenses(parsed: Expense[]): Expense[] {
  return parsed.map((exp) => {
    let catId = exp.categoryId;
    let subcat = exp.subcategory;

    if (catId === 'cat_1') {
      catId = 'cat_ocasionales';
      subcat = subcat || 'Cena restaurante';
    } else if (catId === 'cat_2') {
      catId = 'cat_fijos';
      subcat = subcat || 'Internet hogar';
    } else if (catId === 'cat_3') {
      catId = 'cat_fijos';
      subcat = subcat || 'Arriendo / Hipoteca';
    } else if (catId === 'cat_4') {
      catId = 'cat_recurrentes';
      subcat = subcat || 'Paseador mascotas';
    } else if (catId === 'cat_5') {
      catId = 'cat_recurrentes';
      subcat = subcat || 'Streaming video';
    }

    return {
      ...exp,
      categoryId: catId,
      subcategory: subcat,
      paidById: exp.paidById === 'user_1' ? 'user_2' : exp.paidById,
      splits: exp.splits.map((s) => ({
        ...s,
        memberId: s.memberId === 'user_1' ? 'user_2' : s.memberId,
      })),
    };
  });
}

export function getInitialsAvatar(name: string): string {
  const cleanName = name.trim() || 'Usuario';
  const initials = cleanName
    .split(/\s+/)
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><rect width="100%" height="100%" fill="%23eef0f3"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif" font-size="52" font-weight="700" fill="%230052ff">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${svg}`;
}
