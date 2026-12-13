# Roadmap y Tareas Pendientes — KOPAR

---

## 1. Backlog Prioritario (Próximos Sprints)

1. **Sincronización en Tiempo Real / Backend (P2):**
   - **(Implementado en código — Pendiente activación en Supabase)** Esquema SQL/RLS + RPCs atómicos (`supabase/schema.sql`), mappers testeados (`supabaseMappers.ts`), servicio `koparApi.ts`, formularios `AuthScreen.tsx` conectados y hooks en modo híbrido (`useAuth`, `useHousehold`, `useExpenses`).
   - *Siguiente paso operativo:* Ejecutar `supabase/schema.sql` en el SQL Editor del proyecto `sbwebjpjfmgfredmaigb`, configurar `.env.local` y realizar prueba E2E real.
2. **Exportación de Reportes Financieros:**
   - Generación de resumen mensual en PDF / CSV desde la pestaña de Presupuesto o Hogar.
3. **Notificaciones Push y Recordatorios de Cobro:**
   - Alertas interactivas cuando se registra un nuevo gasto o cuando un miembro salda una deuda.
4. **Categorías Personalizadas:**
   - Permitir a los administradores agregar subcategorías adicionales o renombrar las existentes.

---

## 2. Mejoras de Calidad de Código y Arquitectura
- **[x]** Modularizar `App.tsx` (extraer gestores de estado a custom hooks `useHousehold`, `useExpenses`, `useAuth` y sanitizadores puros `storageSanitizers.ts` con tests).
- **[x]** Añadir tests unitarios para motores de Fase 1 (`categoryMatcher.ts`, `duplicateDetector.ts`, `budgetInsights.ts`).
- **[x]** Añadir tests unitarios para utilidades Core (`debtSimplifier.ts`).
- **[x]** Implementar el parser de recibos con Regex (`receiptParser.ts`) estipulado en la Fase 2 del plan Zero-AI.
