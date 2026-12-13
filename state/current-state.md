# Estado Actual del Proyecto KOPAR

- **Última actualización:** 2026-12-13
- **Versión:** 0.2.0-beta (Zero-AI Architecture - Baseline Verificado)
- **Estado de verificación (P2 + Auth UI):** `npm run lint` (0 errores), `npm test` (9 suites / 46 tests OK), `npm run build` (OK).
- **Stack:** React 19, TypeScript ~5.8, Tailwind CSS v4 (`@tailwindcss/vite`), Vite 6, Motion (`motion/react`), Lucide React, Recharts, Vitest.

---

## 1. Vistas y Componentes Implementados (Estables)

| Componente / Pantalla | Ruta / Ubicación | Estado | Descripción |
|---|---|---|---|
| **Header** | `src/components/Header.tsx` | Estable | Sticky con logo KOPAR (móvil) / contexto de sección (desktop), perfil de usuario y notificaciones. |
| **Navigation Sidebar** | `src/components/NavigationSidebar.tsx` | Estable | Barra lateral fija en desktop (`md:flex`) con enlaces de navegación tipo píldora, logo y tarjeta de usuario. |
| **Bottom Navigation** | `src/components/BottomNavigation.tsx` | Estable | Barra de navegación inferior móvil (`md:hidden`) para las 4 pestañas. |
| **Balance Card** | `src/components/BalanceCard.tsx` | Estable | Portada fotográfica con cambio de cover, breakdown de "Debes", "Te deben" y balance neto. |
| **Quick Actions** | `src/components/QuickActions.tsx` | Estable | Acciones rápidas (Agregar Gasto, Liquidar Cuentas, Invitar) adaptables en grid. |
| **Recent Activity** | `src/components/RecentActivity.tsx` | Estable | Feed de últimos movimientos con badges de estado y formato relativo de fechas. |
| **Tab Actividad** | `src/components/tabs/ActividadTab.tsx` | Estable | Listado completo de transacciones con búsqueda, filtros por categoría y layout responsivo horizontal. |
| **Tab Presupuesto** | `src/components/tabs/PresupuestoTab.tsx` | Estable | Gráficos con Recharts, límites por categoría y layout de 2 columnas en desktop. |
| **Tab Hogar** | `src/components/tabs/HogarTab.tsx` | Estable | Miembros del hogar, roles (1 admin), moneda y split rules distribuidos en grid desktop. |
| **Onboarding Wizard** | `src/components/auth/OnboardingWizard.tsx` | Estable | Flujo de 4 pasos para configurar hogar, divisa, integrantes, presupuesto y primer gasto. |
| **Auth & Welcome** | `src/components/auth/` | Estable (Supabase + Fallback) | `AuthScreen.tsx` conectado a Supabase Auth (`signInWithPassword`, `signUp`, `resetPasswordForEmail`) y RPCs (`createHouseholdWithAdmin`, `joinHouseholdByCode`) con errores en español (`authErrorMapper.ts`); conserva modo demo/local. |
| **AddExpenseModal** | `src/components/modals/AddExpenseModal.tsx` | Estable | Autocategorización determinista (`categoryMatcher.ts`), detección de duplicados (`duplicateDetector.ts`) y parser de recibos (`receiptParser.ts`). |
| **SettleModal** | `src/components/modals/SettleModal.tsx` | Estable | Liquidación con algoritmo Min-Cash-Flow (`debtSimplifier.ts`) para minimizar transacciones. |
| **Design System Tokens** | `src/constants/theme.ts` & `design.md` | Estable | Tokens de colores, radios y fuentes centralizados. |
| **Motores Deterministas (Zero-AI)** | `src/utils/` | Estable (42/42 tests) | `categoryMatcher.ts`, `debtSimplifier.ts`, `receiptParser.ts`, `budgetInsights.ts`, `duplicateDetector.ts`, `budgetAllocation.ts`, `storageSanitizers.ts` y `authErrorMapper.ts` cuentan con pruebas unitarias (`vitest`). |
| **Custom Hooks de Estado (P1/P2)** | `src/hooks/` | Estable (Modo Híbrido) | `useAuth.ts`, `useHousehold.ts` y `useExpenses.ts` operan en Supabase cuando hay sesión activa y en `localStorage` en modo invitado. |
| **Capa API y Mappers Supabase (P2)** | `src/services/` | Estable (Testeado) | `koparApi.ts` y `supabaseMappers.ts` (4 tests) gestionan CRUD, hidratación y RPCs atómicos (`create_household_with_admin`, `join_household_by_code`, `transfer_household_admin`). |
| **Cliente de Supabase (Fase 1/P2)** | `src/lib/supabase.ts` | Estable (SDK + Guard) | Cliente oficial (`@supabase/supabase-js`) con bandera `isSupabaseConfigured` y tipos `src/vite-env.d.ts`. |
| **Servicio TRM (Fase 1)** | `src/services/trm.ts` | Estable | Fetch a SODA API (datos.gov.co) con caché local de 24 horas. |
| **LegalReaderModal** | `src/components/modals/LegalReaderModal.tsx` | Estable | Modal con lector de Términos y Condiciones y Política de Privacidad conforme a Ley 1581 de 2012. |
| **QA Screenshot Automation** | `scripts/export-screenshots.ts` | Estable | Exportación automatizada Playwright (76 capturas Retina para mobile y desktop en `/docs/screenshots/`). |
| **Esquema DB y RLS (P2)** | `supabase/schema.sql` | Estable (Listo para SQL Editor) | DDL idempotente con 6 tablas, políticas RLS completas y 3 RPCs atómicos para el proyecto `sbwebjpjfmgfredmaigb`. |

---

## 2. Modelos de Datos Activos (`src/types.ts`)
- `Member`: id, name, email, avatar, role (`admin` | `member`), status (`active` | `pending`), income.
- `Household`: id, name, code, currency, defaultSplitRule, createdDate, members, coverImage.
- `Category`: id, name, definition, icon, budgetLimit, color, subcategories.
- `Expense`: id, title, amount, categoryId, subcategory, paidById, date, status, notes, receiptUrl, splits, createdAt.
- `SettlementRecord`: id, date, period, totalAmount, paidBy, paidTo, note.
