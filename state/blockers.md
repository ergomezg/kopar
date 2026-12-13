# Bloqueadores y Riesgos Activos — KOPAR

- **Última revisión:** 2026-12-13

---

## 1. Bloqueadores Técnicos Actuales

- *Sin bloqueadores críticos activos.*
  - **(Resuelto 2026-12-13):** Dependencias locales (`node_modules`), `@supabase/supabase-js` y tipos de Vite (`src/vite-env.d.ts`) instalados y verificados (`npm run lint`, `npm test` y `npm run build` en verde).

---

## 2. Riesgos y Puntos de Atención
- **(Mitigado 2026-12-13 — P1) Tamaño de `App.tsx`:** Reducido de 763 a 305 líneas tras extraer `useAuth`, `useHousehold`, `useExpenses` y `storageSanitizers.ts`; la UI quedó desacoplada y lista para conectar Supabase en P2.
- **Sincronización multi-pestaña:** Actualmente el estado vive en memoria React con hidratación inicial desde `localStorage`. Cambios en una pestaña no se reflejan automáticamente en otra sin refrescar.
- **(Resuelto 2026-12-13) Working tree con cambios previos sin commitear:** Cambios acumulados consolidados en commits atómicos sobre `main` y capturas QA PNG ignoradas en `.gitignore`.
- **Tamaño de bundle principal:** `vite build` advierte que el chunk JS principal supera 500 kB (569 kB sin comprimir / 158.6 kB gzip); considerar code-splitting en una fase posterior.
