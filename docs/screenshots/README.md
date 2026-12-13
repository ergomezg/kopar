# Galería de Capturas Automatizadas — KOPAR UI

Este directorio contiene las capturas en alta fidelidad y resolución Retina (`.png`) de todas las vistas, modales y bottom sheets de la aplicación **KOPAR**, generadas de forma 100% automatizada con **Playwright** y **Vite Preview**.

---

## 📐 Especificaciones de Renderizado

| Parámetro | Viewport Móvil (Mobile Base) | Viewport Escritorio (Desktop) |
|---|---|---|
| **Resolución Lógica** | `390px × 844px` (iPhone Estándar) | `1280px × 832px` |
| **Escala de Píxeles (DPR)** | `dpr: 3` (Ultra Retina) | `dpr: 2` (High-DPI Retina) |
| **Emulación Táctil** | Activa (`hasTouch: true`, `isMobile: true`) | Estándar de escritorio |
| **Directorio Destino** | `/docs/screenshots/mobile/` | `/docs/screenshots/desktop/` |

---

## 🚀 Comando de Re-exportación

Para volver a generar o actualizar todas las capturas tras introducir cambios en componentes UI:

```bash
npm run export:screens
```

*(El script compila automáticamente los activos mediante Vite, inicia un servidor headless temporal, recorre los flujos de interacción y guarda las 76 capturas en disco).*

---

## 🗂️ Estructura y Matriz de Archivos

```
/docs/screenshots/
├── README.md
├── mobile/
│   ├── 01-screens/          (17 vistas completas)
│   ├── 02-modals/           (12 diálogos y confirmaciones)
│   └── 03-bottom-sheets/    (9 formularios desplegables)
└── desktop/
    ├── 01-screens/          (17 vistas adaptadas a desktop)
    ├── 02-modals/           (12 diálogos centrados)
    └── 03-bottom-sheets/    (9 formularios interactivos)
```

### Inventario Detallado (38 Estados por Viewport = 76 Imágenes)

#### 01-screens/
1. `screen-welcome-default.png` — Pantalla de bienvenida / Splash con CTAs principales.
2. `screen-auth-login.png` — Formulario de inicio de sesión con credenciales y recordar sesión.
3. `screen-auth-signup-create.png` — Registro de cuenta con creación de hogar nuevo.
4. `screen-auth-signup-join.png` — Registro con código de invitación (`HOME-8921`).
5. `screen-onboarding-step1-household.png` — Asistente de configuración: Nombre de hogar y moneda.
6. `screen-onboarding-step2-members.png` — Asistente de configuración: Convivientes e invitación.
7. `screen-onboarding-step3-budget.png` — Asistente de configuración: Presupuesto y distribución 50/20/20/10.
8. `screen-onboarding-step4-expense.png` — Asistente de configuración: Primer gasto del hogar.
9. `screen-dashboard-default.png` — Inicio con BalanceCard, accesos rápidos y actividad reciente.
10. `screen-dashboard-settled.png` — Inicio con saldos en cero tras liquidar cuentas.
11. `screen-activity-default.png` — Historial completo cronológico de gastos compartidos.
12. `screen-activity-filtered-category.png` — Historial filtrado por chip de "Gastos Fijos".
13. `screen-activity-empty-search.png` — Historial en estado vacío por búsqueda sin coincidencias.
14. `screen-budget-default.png` — Pestaña de presupuesto con barras de ejecución y límites.
15. `screen-budget-insights.png` — Diagnóstico financiero e insights deterministas.
16. `screen-household-default.png` — Configuración del hogar, integrantes y regla 50/50.
17. `screen-household-currency-dropdown.png` — Selector desplegable de divisas internacionales.

#### 02-modals/
18. `modal-legal-terms.png` — Lector legal: Términos y condiciones del servicio.
19. `modal-legal-privacy.png` — Lector legal: Política de tratamiento de datos personales.
20. `modal-help-faq-default.png` — Centro de ayuda y preguntas frecuentes con buscador.
21. `modal-help-faq-article.png` — Artículo de ayuda desplegado con pasos y tip.
22. `modal-cover-presets.png` — Personalizar portada: Galería de imágenes predefinidas.
23. `modal-cover-custom-upload.png` — Personalizar portada: Pestaña para subir foto o URL.
24. `modal-edit-budget-percentages.png` — Ajuste interactivo de porcentajes de categorías.
25. `modal-expense-detail.png` — Ficha de detalle de gasto con desglose de participantes.
26. `modal-delete-expense-confirm.png` — Confirmación para eliminar gasto y recalcular saldos.
27. `modal-delete-member-confirm.png` — Confirmación para remover conviviente del hogar.
28. `modal-transfer-admin-confirm.png` — Confirmación de reasignación del rol de administrador único.
29. `modal-reset-data-confirm.png` — Confirmación destructiva para restablecer datos semilla.

#### 03-bottom-sheets/
30. `bottomsheet-add-expense-default.png` — Registro de gasto: Estado inicial con foco en monto.
31. `bottomsheet-add-expense-autocategory.png` — Registro de gasto: Autocategorización inteligente.
32. `bottomsheet-add-expense-split-custom.png` — Registro de gasto: Selector de reparto por porcentajes (%).
33. `bottomsheet-add-expense-duplicate-warning.png` — Registro de gasto: Alerta preventiva de posible duplicado.
34. `bottomsheet-edit-expense-default.png` — Formulario de edición de gasto existente precargado.
35. `bottomsheet-invite-link-share.png` — Invitar integrante: Código único, copiar enlace y WhatsApp.
36. `bottomsheet-invite-email-form.png` — Invitar integrante: Formulario de invitación directa por correo.
37. `bottomsheet-settle-balances.png` — Liquidación: Matriz de deudas simplificadas por algoritmo.
38. `bottomsheet-settle-success.png` — Confirmación visual de liquidación exitosa en paz y salvo.
