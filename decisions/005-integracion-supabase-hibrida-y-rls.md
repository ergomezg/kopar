# ADR 005: Integración Híbrida con Supabase, Políticas RLS Completas y Unión por Código de Hogar

- **Fecha:** 2026-12-13
- **Estado:** Aceptado
- **Proyecto Supabase:** `sbwebjpjfmgfredmaigb`

---

## Contexto y Problema
KOPAR operaba únicamente sobre `localStorage`, impidiendo la sincronización entre dispositivos y múltiples usuarios reales. Al auditar `supabase/schema.sql` antes de conectar la app se identificaron dos retos clave:
1. Faltaban políticas RLS para crear/editar hogares, eliminar miembros no-admin y editar/eliminar `expense_splits`.
2. La regla de **1 solo administrador por hogar** (`one_admin_per_household_idx`) y la creación del primer hogar + admin + categorías requieren operaciones atómicas que fallarían con `INSERT`/`UPDATE` sueltos desde el cliente.
3. Era necesario conservar el modo invitado/offline sin romper demos ni flujos sin `.env.local`.

## Decisión
1. **Modo Híbrido en los Custom Hooks (`useAuth`, `useHousehold`, `useExpenses`):**
   - Si existe configuración válida en `.env.local` (`isSupabaseConfigured`) y una sesión autenticada de Supabase (`isCloudSession`), los hooks hidratan desde `koparApi.ts` y persisten las mutaciones en Supabase.
   - En modo invitado o sin `.env.local`, el comportamiento sigue operando sobre `localStorage` sin degradación.
2. **Unión por Código de Hogar (`KOPAR-XXXX`):**
   - Los nuevos integrantes se unen a un hogar existente ingresando su código mediante el RPC `join_household_by_code`, evitando tablas intermedias de invitaciones por correo.
3. **3 RPCs Atómicos (`SECURITY DEFINER`):**
   - `create_household_with_admin` (crea hogar + admin + categorías iniciales).
   - `join_household_by_code` (une al usuario autenticado como `'member'` `'active'`).
   - `transfer_household_admin` (transfiere rol admin atómicamente respetando el índice único).
4. **Capa de Mapeo Pura (`src/services/supabaseMappers.ts`):**
   - Traduce `snake_case ↔ camelCase` y tipos numéricos de PostgreSQL con cobertura de pruebas unitarias (`vitest`).

## Consecuencias
- **Positivas:** Cero cambios en la UI/front durante P2; seguridad por hogar garantizada por RLS; transición progresiva de local a nube.
- **Pendiente operativo (usuario):** Ejecutar `supabase/schema.sql` en el SQL Editor del proyecto `sbwebjpjfmgfredmaigb` y configurar `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` en `.env.local`.
