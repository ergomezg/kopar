# KOPAR — Wireframes de Baja Fidelidad (ASCII) & Arquitectura UI

> **Documento de Especificación Arquitectónica y Sistema de Diseño**  
> **Rol:** Principal Frontend Architect & Lead Design System Engineer  
> **Versión de la Aplicación:** v0.2.0-beta (Zero-AI Architecture)  
> **Fecha de Emisión:** Octubre 2026  
> **Stack:** React 19, TypeScript ~5.8, Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`), Lucide React.

---

## 1. Fundamentos del Sistema de Diseño e Invariantes UI

Antes de revisar los wireframes estructurales, se declaran los invariantes y tokens visuales que rigen cada vista de la interfaz:

1. **Aesthetic Light Mode sin Sombras Difusas:** Cero `box-shadow` o `shadow-*`. Toda la jerarquía y elevación se construye a través de bordes nítidos de 1px (`#dedfe2` / Pewter) y alternancia de superficies (`#ffffff` / Pure White frente a `#f7f8f9` / Frost).
2. **Acento Único — Coinbase Blue (`#0052ff`):** Reservado estrictamente para llamadas a la acción primarias (CTAs), indicador de pestaña activa y el isotipo de la marca.
3. **Píldoras Interactivas (`rounded-full` / 9999px):** Todos los botones primarios, secundarios, chips de filtro y badges son píldoras perfectamente redondeadas.
4. **Radios Geométricos Anidados:**
   - Tarjetas y Contenedores Maestros: `rounded-[24px]` (24px)
   - Contenedores Internos y Filas de Lista: `rounded-[16px]` (16px)
   - Inputs y Controles de Formulario: `rounded-[12px]` (12px)
   - Modales y Hojas Flotantes: `rounded-[28px]` (28px)
5. **Formato Monetario Estricto:** Locale colombiano (`es-CO`) con prefijo visual separado mediante espaciado de entrada `pl-11`.
6. **Estrategia Adaptativa:**
   - **Móvil (< 768px):** Header superior fijo + Viewport vertical en tarjeta + FAB flotante de Ayuda + Barra de navegación inferior fija de 4 pestañas.
   - **Escritorio (≥ 768px / ≥ 1024px):** Barra lateral izquierda fija (Sidebar) + Header contextual de sección + Canvas de 2 columnas + FAB de Ayuda.

---

## 2. Leyenda y Notación de Wireframes ASCII

```text
┌────────────────────────┐  Contenedor Principal / Tarjeta Maestra (24px)
│                        │
├────────────────────────┤  Separador de Sección / Borde 1px (#dedfe2)
│ ┌────────────────────┐ │
│ │                    │ │  Subcontenedor Interno / Fila de Lista (16px)
│ └────────────────────┘ │
│                        │
│ [ (CTA Primario) ]     │  Botón Píldora Primario (Coinbase Blue #0052ff)
│ [ Botón Secundario ]   │  Botón Píldora Secundario (Borde 1px #dedfe2)
│ (•) Radio Activo       │  Selector de Opción Activa
│ ( ) Radio Inactivo     │  Selector de Opción Inactiva
│ [✓] Checkbox Marcado   │  Casilla de Verificación Seleccionada
│ [ ] Checkbox Vacío     │  Casilla de Verificación Desmarcada
│ [__ Input Texto _____] │  Campo de Formulario (12px)
│ [$  0.000.000 _______] │  Input Monetario con Prefijo Fijo (pl-11)
│ < Icono >              │  Iconografía Oficial (lucide-react)
│ [ BADGE ]              │  Etiqueta de Estado / Micro Tag
│ ====[======]========== │  Barra de Progreso / Track Segmentado
└────────────────────────┘
```

---

## 3. Shell Global de Navegación

### 3.1. Shell Móvil (`< 768px`)
*Componentes:* `Header.tsx`, Viewport de Pestaña Activa, FAB de Ayuda, `BottomNavigation.tsx`.

```text
┌────────────────────────────────────────────────────────┐
│ [Logo] KOPAR                     <UserPlus>  <Bell [3]>│ ← Header Sticky (h-14)
├────────────────────────────────────────────────────────┤
│                                                        │
│                                                        │
│              ÁREA DE CONTENIDO PRINCIPAL               │
│               (Viewport según pestaña)                 │
│                                                        │
│                                                        │
│                                                        │
│                                                        │
│                                                ( ? )   │ ← FAB Ayuda Flotante
├────────────────────────────────────────────────────────┤
│    (•)            ( )            ( )            ( )    │
│  [Inicio]     [Historial]   [Presupuesto]    [Ajustes] │ ← Bottom Navigation
└────────────────────────────────────────────────────────┘
```

### 3.2. Shell Escritorio (`≥ 768px / ≥ 1024px`)
*Componentes:* `NavigationSidebar.tsx`, `Header.tsx`, Canvas Responsivo.

```text
┌──────────────────────┬────────────────────────────────────────────────────────┐
│ [Logo] KOPAR         │  Inicio  /  Apartamento 402       [Perfil]   [Salir]   │ ← Header
│ Apartamento 402      ├────────────────────────────────────────────────────────┤
├──────────────────────┤                                                        │
│                      │                                                        │
│ MENÚ PRINCIPAL       │                                                        │
│                      │                                                        │
│ [•] Inicio           │                                                        │
│ [ ] Historial        │              CANVAS PRINCIPAL RESPONSIVO               │
│ [ ] Presupuesto      │            (Grid adaptable a 12 columnas)              │
│ [ ] Ajustes          │                                                        │
│                      │                                                        │
│ ──────────────────── │                                                        │
│                      │                                                        │
│ [ + Invitar Miembro] │                                                        │
│                      │                                                        │
│                      │                                                        │
│                      │                                                        │
│                      │                                                ( ? )   │ ← FAB Ayuda
├──────────────────────┤                                                        │
│ (Avatar) Natalia G.  │                                                        │
│ Admin del Hogar      │                                                        │
└──────────────────────┴────────────────────────────────────────────────────────┘
```

---

## 4. Flujo de Acceso, Autenticación y Onboarding

### 4.1. Pantalla de Bienvenida (`WelcomeScreen.tsx`)
Punto de entrada minimalista centrado en la propuesta de valor sin ruido visual.

```text
┌────────────────────────────────────────────────────────┐
│                                                        │
│                                                        │
│                        [ Logo ]                        │
│                                                        │
│                         KOPAR                          │
│        Divide gastos, mantén la armonía en casa.       │
│                                                        │
│       ┌────────────────────────────────────────┐       │
│       │                                        │       │
│       │  [ (Comenzar ->)                     ] │ ← CTA Primario (#0052ff)
│       │                                        │       │
│       │  [ Iniciar sesión                    ] │ ← CTA Secundario
│       │                                        │       │
│       │  ───────────────────────────────────── │       │
│       │                                        │       │
│       │  Continuar como invitado               │ ← Enlace Terciario
│       │                                        │       │
│       └────────────────────────────────────────┘       │
│                                                        │
│           Términos de Servicio • Privacidad            │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

### 4.2. Pantalla de Autenticación (`AuthScreen.tsx`)
Modal o pantalla dedicada con alternancia entre Iniciar Sesión y Crear Cuenta.

```text
┌────────────────────────────────────────────────────────┐
│ (<- Volver)                                            │
│                                                        │
│                        [ Logo ]                        │
│               Bienvenido de vuelta a KOPAR             │
│                                                        │
│          ┌──────────────────┬──────────────────┐       │
│          │  Iniciar sesión  │   Crear cuenta   │       │ ← Tabs Píldora
│          └──────────────────┴──────────────────┘       │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Correo electrónico                                 │ │
│ │ [<Mail>  usuario@ejemplo.com                      ]│ │
│ │                                                    │ │
│ │ Contraseña                                         │ │
│ │ [<Lock>  ••••••••••••••••             <Eye/EyeOff>]│ │
│ │                                                    │ │
│ │ [✓] Recordar mi sesión        ¿Olvidaste tu clave? │ │
│ │                                                    │ │
│ │ [ (Iniciar Sesión)                               ] │ ← Primary Blue
│ │                                                    │ │
│ │ ─────────────────── o continúa con ──────────────── │ │
│ │                                                    │ │
│ │ [ Continuar con Google                           ] │ │
│ │ [ Continuar con Magic Link                       ] │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

### 4.3. Wizard de Onboarding — 4 Pasos (`OnboardingWizard.tsx`)

#### Paso 1 de 4: Identidad del Hogar y Divisa
Configuración del nombre del espacio y selección de moneda base del hogar.

```text
┌────────────────────────────────────────────────────────┐
│ (<- Volver)                     Paso 1 de 4: Tu Hogar  │
│ [====]──────────────────────────────────────────────── │ ← Barra de progreso
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ ¿Cómo se llama tu hogar o apartamento?             │ │
│ │ [Casa Campestre El Retiro                        ] │ │
│ │                                                    │ │
│ │ Divisa principal de los gastos                     │ │
│ │ ┌────────────────────────────────────────────────┐ │ │
│ │ │ 🇨🇴 COP $ — Peso Colombiano              <Down> │ │ │ ← Selector Modal
│ │ └────────────────────────────────────────────────┘ │ │
│ │                                                    │ │
│ │ Foto de portada del hogar (Opcional)               │ │
│ │ ┌────────────────────────────────────────────────┐ │ │
│ │ │ [ Foto predeterminada de arquitectura interior ] │ │
│ │ │                      [ <Camera> Cambiar foto ] │ │ │
│ │ └────────────────────────────────────────────────┘ │ │
│ │                                                    │ │
│ │ [ (Continuar al Paso 2 ->)                       ] │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

#### Paso 2 de 4: Creador (Admin) e Invitación de Convivientes
Asignación estricta de 1 Administrador y carga de correos de integrantes.

```text
┌────────────────────────────────────────────────────────┐
│ (<- Atrás)                   Paso 2 de 4: Convivientes │
│ [========]──────────────────────────────────────────── │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Tu perfil (Administrador del hogar)                │ │
│ │ [Nombre completo: Natalia Gómez                  ] │ │
│ │ [Tu correo: natalia@kopar.app                    ] │ │
│ │                                                    │ │
│ │ Invita a tus compañeros de piso / pareja           │ │
│ │                                                    │ │
│ │ ┌────────────────────────────────────────────────┐ │ │
│ │ │ (Avatar) Mateo Morales                         │ │ │
│ │ │ mateo@ejemplo.com                [Rol: MIEMBRO]│ │ │
│ │ └────────────────────────────────────────────────┘ │ │
│ │                                                    │ │
│ │ + Agregar otro conviviente                         │ │
│ │ [Nombre conviviente      ] [Email                ] │ │
│ │ [ + Añadir a la lista ]                            │ │
│ │                                                    │ │
│ │ [ (Continuar al Paso 3 ->)                       ] │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

#### Paso 3 de 4: Presupuesto Mensual y Categorías Base
Definición del límite de gasto y su reparto determinista porcentual (100%).

```text
┌────────────────────────────────────────────────────────┐
│ (<- Atrás)                   Paso 3 de 4: Presupuesto  │
│ [============]──────────────────────────────────────── │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Presupuesto mensual total estimado                 │ │
│ │ [$  4.500.000                                    ] │ │
│ │                                                    │ │
│ │ Distribución recomendada (Suma actual: 100%)       │ │
│ │                                                    │ │
│ │ • Gastos Fijos (Arriendo, Servicios)               │ │
│ │   [=== 50% ====================]   $ 2.250.000     │ │
│ │                                                    │ │
│ │ • Mercado & Alimentación Recurrente                │ │
│ │   [=== 20% ========]               $   900.000     │ │
│ │                                                    │ │
│ │ • Salidas, Ocio y Ocasionales                      │ │
│ │   [=== 20% ========]               $   900.000     │ │
│ │                                                    │ │
│ │ • Fondo de Imprevistos & Hogar                     │ │
│ │   [=== 10% ===]                    $   450.000     │ │
│ │                                                    │ │
│ │ [ Omitir por ahora ]        [ (Continuar al Paso 4) ]│
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

#### Paso 4 de 4: Primer Gasto o Inicio Limpio ($0)
Facilidad para registrar la primera cuenta compartida o arrancar de inmediato.

```text
┌────────────────────────────────────────────────────────┐
│ (<- Atrás)                   Paso 4 de 4: Primer Gasto │
│ [================]──────────────────────────────────── │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ ¿Tienen un gasto pendiente por registrar?          │ │
│ │                                                    │ │
│ │ Concepto del gasto                                 │ │
│ │ [Mercado de bienvenida D1                        ] │ │
│ │                                                    │ │
│ │ Monto pagado                                       │ │
│ │ [$  185.000                                      ] │ │
│ │                                                    │ │
│ │ ¿Quién lo pagó?                                    │ │
│ │ (•) Natalia Gómez (Tú)      ( ) Mateo Morales      │ │
│ │                                                    │ │
│ │ [ (Guardar y Entrar a KOPAR)                     ] │ │
│ │                                                    │ │
│ │ [ Entrar con balance en $0 (Sin gastos aún)      ] │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 5. Pestañas Principales de la Aplicación

### 5.1. Pestaña 1: Inicio / Dashboard (`activeTab = 'inicio'`)
La pantalla nuclear del sistema. Contiene el **BalanceCard**, **QuickActions** y el feed de **RecentActivity**.

#### 5.1.1. Vista Móvil (Single Column Feed)
```text
┌────────────────────────────────────────────────────────┐
│ [Logo] KOPAR                     <UserPlus>  <Bell [3]>│
├────────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────────────────────┐ │
│ │ [ FOTO DE PORTADA DEL HOGAR (Aspect 21:11)       ] │ │
│ │                              [ <Camera> Cambiar ]  │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ Balance general                                    │ │
│ │ Deudas, cobros y saldo neto del hogar.             │ │
│ │                                                    │ │
│ │ ┌────────────────────────────────────────────────┐ │ │
│ │ │            Balance neto  ( i )                 │ │ │
│ │ │               +$140.000                        │ │ │ ← Verde (#27ad75)
│ │ ├───────────────────────┬────────────────────────┤ │ │
│ │ │ <Down> Debes          │ <Up> Te deben          │ │ │
│ │ │ $45.000               │ $185.000               │ │ │
│ │ └───────────────────────┴────────────────────────┘ │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ [ (+ Añadir gasto) ]         [ (<Scale> Saldar) ]      │ ← QuickActions
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Última actividad                       Ver todo -> │ │
│ │                                                    │ │
│ │ ┌────────────────────────────────────────────────┐ │ │
│ │ │ <Cart>  Supermercado Éxito          $ 185.000  │ │ │
│ │ │         Mercado • Pagó Mateo        [ TE DEBEN ] │ │
│ │ │         Ayer, 6:45 PM                          │ │ │
│ │ ├────────────────────────────────────────────────┤ │ │
│ │ │ <Wifi>  Internet Fibra Óptica       $  90.000  │ │ │
│ │ │         Servicios • Pagaste tú      [ PAGADO ]  │ │ │
│ │ │         Hace 3 días                            │ │ │
│ │ ├────────────────────────────────────────────────┤ │ │
│ │ │ <Home>  Reparación de cerradura     $  60.000  │ │ │
│ │ │         Mantenimiento • Mateo       [ DEBES ]   │ │ │
│ │ │         Hace 5 días                            │ │ │
│ │ └────────────────────────────────────────────────┘ │ │
│ └────────────────────────────────────────────────────┘ │
│                                                ( ? )   │
├────────────────────────────────────────────────────────┤
│    (•)            ( )            ( )            ( )    │
│  [Inicio]     [Historial]   [Presupuesto]    [Ajustes] │
└────────────────────────────────────────────────────────┘
```

#### 5.1.2. Vista Escritorio (12-Column Grid Layout)
Columna izquierda (7 cols) para el balance y acciones; columna derecha (5 cols) para el feed en tiempo real.

```text
┌──────────────────────┬────────────────────────────────────────────────────────┐
│ [Logo] KOPAR         │  Inicio  /  Apartamento 402       [Perfil]   [Salir]   │
├──────────────────────┼────────────────────────────────────────────────────────┤
│ MENÚ PRINCIPAL       │                                                        │
│                      │ ┌───────────────────────┐  ┌─────────────────────────┐ │
│ [•] Inicio           │ │ [FOTO PORTADA]        │  │ Última actividad   [Ver]│ │
│ [ ] Historial        │ │   [<Camera> Cambiar]  │  │                         │ │
│ [ ] Presupuesto      │ ├───────────────────────┤  │ ┌─────────────────────┐ │ │
│ [ ] Ajustes          │ │ Balance general       │  │ │ <Cart> Supermercado │ │ │
│                      │ │                       │  │ │ $185.000 [TE DEBEN] │ │ │
│ ──────────────────── │ │ ┌───────────────────┐ │  │ ├─────────────────────┤ │ │
│                      │ │ │ Balance neto (i)  │ │  │ │ <Wifi> Internet     │ │ │
│ [ + Invitar Miembro] │ │ │ +$140.000         │ │  │ │ $90.000  [PAGADO]   │ │ │
│                      │ │ ├─────────┬─────────┤ │  │ ├─────────────────────┤ │ │
│                      │ │ │ Debes   │Te deben │ │  │ │ <Home> Reparación   │ │ │
│                      │ │ │ $45.000 │$185.000 │ │  │ │ $60.000  [DEBES]    │ │ │
│                      │ │ └─────────┴─────────┘ │  │ └─────────────────────┘ │ │
│                      │ └───────────────────────┘  │                         │ │
│                      │                            │ [ + Registrar Gasto ]   │ │
│                      │ [ (+ Añadir) ] [ (Saldar)] │                         │ │
│                      │                            └─────────────────────────┘ │
├──────────────────────┤                                                ( ? )   │
│ (Avatar) Natalia G.  │                                                        │
└──────────────────────┴────────────────────────────────────────────────────────┘
```

---

### 5.2. Pestaña 2: Historial de Actividad (`activeTab = 'actividad'`)
*Componente:* `ActividadTab.tsx`. Registro exhaustivo con filtros dinámicos, buscador y ordenación.

```text
┌────────────────────────────────────────────────────────┐
│ [Logo] KOPAR                     <UserPlus>  <Bell [3]>│
├────────────────────────────────────────────────────────┤
│ Movimientos del hogar                                  │
│ Consulta y filtra los gastos compartidos.              │
│                                                        │
│ [ <Search> Buscar por concepto, nota o comercio...   ] │
│                                                        │
│ (• Todas)  ( Fijos )  ( Recurrentes )  ( Ocio )  [ > ] │ ← Filter Chips Scroll
│                                                        │
│ Integrante: [ Todos los miembros <Down> ]  <Download>  │
│                                                        │
│ SEPTIEMBRE 2026                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ <Cart>  Supermercado Carulla             $ 185.000 │ │
│ │         Mercado • Pagó Mateo          [ TE DEBEN ] │ │
│ │         Ayer, 06:30 PM                             │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ <Wifi>  Internet ETB Fibra               $  90.000 │ │
│ │         Servicios • Pagaste tú          [ PAGADO ] │ │
│ │         28 Sep, 10:15 AM                           │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ <Utens> Cena Restaurante Wok             $ 140.000 │ │
│ │         Salidas • Pagó Mateo              [ DEBES ]│ │
│ │         25 Sep, 09:20 PM                           │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ <Alert> Fontanería Baño Principal        $  75.000 │ │
│ │         Imprevistos • Pagaste tú        [ PAGADO ] │ │
│ │         20 Sep, 04:00 PM                           │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ [ ( + Registrar Nuevo Gasto )                        ] │
│                                                ( ? )   │
├────────────────────────────────────────────────────────┤
│    ( )            (•)            ( )            ( )    │
│  [Inicio]     [Historial]   [Presupuesto]    [Ajustes] │
└────────────────────────────────────────────────────────┘
```

#### Estado Vacío del Historial (Empty State)
```text
┌────────────────────────────────────────────────────────┐
│ ┌────────────────────────────────────────────────────┐ │
│ │                                                    │ │
│ │                     <Receipt>                      │ │
│ │              No se encontraron gastos              │ │
│ │   No hay movimientos con los filtros seleccionados │ │
│ │   o aún no han registrado transacciones en casa.   │ │
│ │                                                    │ │
│ │   [ (+ Registrar el Primer Gasto) ]                │ │
│ │                                                    │ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

### 5.3. Pestaña 3: Presupuesto del Hogar (`activeTab = 'presupuesto'`)
*Componentes:* `PresupuestoTab.tsx`, `CategoryBudgetCard.tsx`, `budgetInsights.ts`. Diagnóstico financiero determinista y límites.

```text
┌────────────────────────────────────────────────────────┐
│ [Logo] KOPAR                     <UserPlus>  <Bell [3]>│
├────────────────────────────────────────────────────────┤
│ Presupuesto del hogar                                  │
│ Límites, consumo y diagnóstico financiero              │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ PRESUPUESTO TOTAL DEL MES                          │ │
│ │ $ 3.120.000 de $ 4.500.000                         │ │
│ │ [ 69.3% EJECUTADO ]            Disponible: $1.38M  │ │
│ │                                                    │ │
│ │ [========================]───────────              │ │ ← Barra Azul/Roja
│ │                                                    │ │
│ │ [ <Sliders> Ajustar límites de categorías        ] │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ <Info> Diagnóstico Financiero                      │ │
│ │ Ritmo de gasto óptimo. Quedan 8 días de mes y      │ │
│ │ tienes el 30.7% del presupuesto disponible.        │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ CONSUMO POR CATEGORÍAS                                 │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ <Home> Gastos Fijos (Arriendo/Servicios)           │ │
│ │        $ 2.100.000 / $ 2.250.000       [ 93.3% ]   │ │
│ │        [============================]─  (Alerta)   │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ <Cart> Recurrentes (Mercado / Despensa)            │ │
│ │        $   620.000 / $   900.000       [ 68.8% ]   │ │
│ │        [====================]─────────             │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ <Compass> Ocasionales (Ocio / Salidas)             │ │
│ │        $   320.000 / $   900.000       [ 35.5% ]   │ │
│ │        [==========]───────────────────             │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ <Alert> Imprevistos & Emergencias                  │ │
│ │        $    80.000 / $   450.000       [ 17.7% ]   │ │
│ │        [=====]────────────────────────             │ │
│ └────────────────────────────────────────────────────┘ │
│                                                ( ? )   │
├────────────────────────────────────────────────────────┤
│    ( )            ( )            (•)            ( )    │
│  [Inicio]     [Historial]   [Presupuesto]    [Ajustes] │
└────────────────────────────────────────────────────────┘
```

#### Modal de Ajuste de Límites (`EditBudgetModal.tsx`)
```text
┌────────────────────────────────────────────────────────┐
│ Ajustar límites mensuales                        < X > │
├────────────────────────────────────────────────────────┤
│ Define el tope máximo de gasto para cada categoría:    │
│                                                        │
│ Gastos Fijos                                           │
│ [$  2.250.000                                        ] │
│                                                        │
│ Recurrentes y Despensa                                 │
│ [$    900.000                                        ] │
│                                                        │
│ Ocasionales y Ocio                                     │
│ [$    900.000                                        ] │
│                                                        │
│ Imprevistos del Hogar                                  │
│ [$    450.000                                        ] │
│                                                        │
│ Total presupuestado: $ 4.500.000                       │
│                                                        │
│ [ Cancelar ]               [ (Guardar Nuevos Límites) ]│
└────────────────────────────────────────────────────────┘
```

---

### 5.4. Pestaña 4: Hogar & Ajustes (`activeTab = 'hogar'`)
*Componente:* `HogarTab.tsx`. Ajustes globales, miembros, divisa y reglas de reparto.

```text
┌────────────────────────────────────────────────────────┐
│ [Logo] KOPAR                     <UserPlus>  <Bell [3]>│
├────────────────────────────────────────────────────────┤
│ Configuración del hogar                                │
│ Administra los integrantes, moneda y reparto.          │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ DATOS DEL HOGAR                                    │ │
│ │ Nombre: Apartamento 402                   [Editar] │ │
│ │ Código de invitación: #KPR-8492           [Copiar] │ │
│ │                                                    │ │
│ │ Moneda base                                        │ │
│ │ ┌────────────────────────────────────────────────┐ │ │
│ │ │ 🇨🇴 COP $ — Peso Colombiano              <Down> │ │ │
│ │ └────────────────────────────────────────────────┘ │ │
│ │                                                    │ │
│ │ Regla de división por defecto                      │ │
│ │ (•) 50 / 50 Equitativo (Partes iguales)            │ │
│ │ ( ) Proporcional a ingresos                        │ │
│ │ ( ) Porcentual personalizado                       │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ INTEGRANTES (2)                      [ + Invitar ] │ │
│ │                                                    │ │
│ │ ┌────────────────────────────────────────────────┐ │ │
│ │ │ (Avatar) Natalia Gómez              [ ADMIN ]  │ │ │
│ │ │          natalia@kopar.app • Activa            │ │ │
│ │ │          Ingresos: $ 4.200.000                 │ │ │
│ │ ├────────────────────────────────────────────────┤ │ │
│ │ │ (Avatar) Mateo Morales             [ MIEMBRO ] │ │ │
│ │ │          mateo@ejemplo.com • Activo            │ │ │
│ │ │          Ingresos: $ 3.800.000                 │ │ │
│ │ │          [Transferir Admin]   [<Trash> Eliminar]│ │ │
│ │ └────────────────────────────────────────────────┘ │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ ZONA DE CONTROL Y SESIÓN                           │ │
│ │ [ Reiniciar datos demo a estado de fábrica ]       │ │
│ │ [ Cerrar sesión en este dispositivo         ]       │ │
│ └────────────────────────────────────────────────────┘ │
│                                                ( ? )   │
├────────────────────────────────────────────────────────┤
│    ( )            ( )            ( )            (•)    │
│  [Inicio]     [Historial]   [Presupuesto]    [Ajustes] │
└────────────────────────────────────────────────────────┘
```

---

## 6. Modales y Flujos de Acción Crítica

### 6.1. Modal de Añadir / Editar Gasto (`AddExpenseModal.tsx`)
Incorpora autocategorización determinista, detector de duplicados, soporte de recibos y motor de split.

```text
┌────────────────────────────────────────────────────────┐
│ Registrar nuevo gasto                            < X > │
├────────────────────────────────────────────────────────┤
│ ¿De qué es el gasto?                                   │
│ [Factura gas natural Vanti                          ]  │
│ ✨ Sugerencia automática aplicada: Servicios Fijos     │
│                                                        │
│ Monto total pagado                                     │
│ [$  48.000                                          ]  │
│                                                        │
│ Categoría                                              │
│ [• Fijos ]  [ Recurrentes ]  [ Ocasionales ]  [ Imprev]│
│                                                        │
│ ¿Quién pagó la cuenta?                                 │
│ (•) Natalia Gómez (Tú)          ( ) Mateo Morales      │
│                                                        │
│ ¿Cómo dividir el gasto?                                │
│ (•) Equitativo 50/50       ( ) Proporcional   ( ) Otro │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Natalia Gómez: $24.000 (50%)                       │ │
│ │ Mateo Morales: $24.000 (50%)                       │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ Fecha: [ 2026-10-02 <Calendar> ]                       │
│                                                        │
│ Comprobante / Recibo                                   │
│ [ <Upload> Adjuntar foto o PDF del recibo          ]  │
│                                                        │
│ [ Cancelar ]                    [ (Guardar Gasto)    ] │
└────────────────────────────────────────────────────────┘
```

---

### 6.2. Modal de Liquidación de Cuentas (`SettleModal.tsx`)
Basado en el algoritmo **Min-Cash-Flow** (`debtSimplifier.ts`). Resuelve deudas cruzadas en el menor número de pagos directos.

```text
┌────────────────────────────────────────────────────────┐
│ Liquidar cuentas del período                     < X > │
├────────────────────────────────────────────────────────┤
│ <Scale> Algoritmo de Simplificación de Deudas          │
│ Se calculan los saldos netos para saldar todo con las  │
│ menores transferencias posibles.                       │
│                                                        │
│ BALANCE ACTUAL DEL GRUPO:                              │
│ • Natalia Gómez:  +$ 45.000 (A favor / Por cobrar)     │
│ • Mateo Morales:  -$ 45.000 (Debe al hogar)            │
│                                                        │
│ PROPUESTA DE PAGO DIRECTO (1 transferencia):           │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Mateo Morales              ->        Natalia Gómez │ │
│ │ Debe transferir:   $ 45.000                        │ │
│ │ Método sugerido: Transfiya / Nequi / PSE           │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ Método o nota de confirmación:                         │
│ [Transferencia Bancaria Bancolombia / PSE          ]  │
│                                                        │
│ [ Cancelar ]               [ (Confirmar Liquidación) ] │
└────────────────────────────────────────────────────────┘
```

---

### 6.3. Modal de Inspección de Gasto (`ExpenseDetailModal.tsx`)
Detalle de una transacción registrada con opción de edición y borrado protegido.

```text
┌────────────────────────────────────────────────────────┐
│ Detalle del gasto                                < X > │
├────────────────────────────────────────────────────────┤
│ (•) Supermercado Carulla                               │
│ $ 185.000                                              │
│ Registrado ayer • 06:30 PM                             │
│                                                        │
│ INFORMACIÓN GENERAL                                    │
│ • Categoría: Mercado y Despensa                        │
│ • Pagado por: Mateo Morales                            │
│ • Estado: Pendiente de liquidación                     │
│                                                        │
│ CÓMO SE DIVIDIÓ                                        │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Mateo Morales (Pagó el 100%)             $ 185.000 │ │
│ │ Su parte correspondiente (50%):          $  92.500 │ │
│ │ Le debes (50%):                          $  92.500 │ │
│ └────────────────────────────────────────────────────┘ │
│                                                        │
│ COMPROBANTE ADJUNTO                                    │
│ [ <FileText> Ver recibo: recibo_carulla_sep.jpg    ]   │
│                                                        │
│ [ <Trash> Eliminar gasto ]    [ (<Pencil> Editar) ]    │
└────────────────────────────────────────────────────────┘
```

---

### 6.4. Modal de Invitación al Hogar (`InviteModal.tsx`)
Generación de enlace y código único para incorporación inmediata.

```text
┌────────────────────────────────────────────────────────┐
│ Invitar integrante a KOPAR                       < X > │
├────────────────────────────────────────────────────────┤
│ Invita a tu compañero de piso o pareja para compartir  │
│ cuentas y presupuestos en tiempo real.                 │
│                                                        │
│ CÓDIGO DE INVITACIÓN DIRECTA:                          │
│ ┌────────────────────────────────────────────────────┐ │
│ │                     K P R - 8 4 9 2                │ │
│ └────────────────────────────────────────────────────┘ │
│ [ <Copy> Copiar código de 6 caracteres ]               │
│                                                        │
│ O ENVIAR ENLACE DIRECTO POR CORREO:                    │
│ [Correo electrónico del invitado                   ]  │
│ [Rol: Miembro (Gastos y presupuestos)        <Down>]  │
│                                                        │
│ [ (Enviar Invitación por Correo)                   ]   │
└────────────────────────────────────────────────────────┘
```

---

### 6.5. Modal de Centro de Ayuda (`HelpModal.tsx`)
Guía rápida y preguntas frecuentes accesible globalmente mediante el botón flotante (FAB).

```text
┌────────────────────────────────────────────────────────┐
│ Centro de Ayuda y Preguntas                      < X > │
├────────────────────────────────────────────────────────┤
│ [ <Search> Buscar en artículos de ayuda...           ] │
│                                                        │
│ PREGUNTAS FRECUENTES                                   │
│                                                        │
│ [v] ¿Cómo calcula KOPAR el balance neto?               │
│     El balance neto es la resta simple entre lo que    │
│     otros convivientes te deben por gastos que tú      │
│     pagaste y lo que tú debes de gastos ajenos.        │
│                                                        │
│ [>] ¿Qué es la simplificación de deudas (Min-Cash)?    │
│                                                        │
│ [>] ¿Cómo funciona el reparto proporcional a ingresos? │
│                                                        │
│ [>] ¿Puede haber más de un Administrador en casa?      │
│     No. Cada hogar en KOPAR tiene exactamente un (1)   │
│     administrador para salvaguardar la coherencia.     │
│                                                        │
│ [ Contactar a soporte ]            [ (Entendido) ]     │
└────────────────────────────────────────────────────────┘
```

---

## 7. Matriz de Trazabilidad Componentes ↔ Wireframes

| Pantalla / Modal | Archivo React (`src/`) | Rol de UI | Tokens Clave |
|---|---|---|---|
| **Welcome Screen** | `components/auth/WelcomeScreen.tsx` | Landing inicial | `#0052ff`, `rounded-full`, `rounded-[24px]` |
| **Auth Screen** | `components/auth/AuthScreen.tsx` | Login & Sign up | `rounded-[12px]`, `border-[#dedfe2]`, `pl-11` |
| **Onboarding Wizard** | `components/auth/OnboardingWizard.tsx` | Configuración 4 pasos | Stepper `#0052ff`, `rounded-[24px]`, Sliders |
| **Header** | `components/Header.tsx` | Top bar sticky | `h-14`, `border-b border-[#dedfe2]`, `rounded-full` |
| **Navigation Sidebar** | `components/NavigationSidebar.tsx` | Menú lateral desktop | `w-64 lg:w-72`, `border-r border-[#dedfe2]` |
| **Bottom Navigation** | `components/BottomNavigation.tsx` | Menú inferior móvil | `fixed bottom-0`, `rounded-full` active tab |
| **Balance Card** | `components/BalanceCard.tsx` | Hero financiero | Portada `21/11`, `rounded-[24px]`, `#27ad75`/`#f0616d` |
| **Quick Actions** | `components/QuickActions.tsx` | CTAs principales | Grid 2 columnas, `#0052ff` pill, `#ffffff` pill |
| **Recent Activity** | `components/RecentActivity.tsx` | Feed del inicio | Filas `rounded-[16px]`, badges `rounded-full` |
| **Tab Actividad** | `components/tabs/ActividadTab.tsx` | Historial completo | Chips horizontales, input search `rounded-[12px]` |
| **Tab Presupuesto** | `components/tabs/PresupuestoTab.tsx` | Control y alertas | Barra de progreso `#eef0f3`, Insights box |
| **Tab Hogar** | `components/tabs/HogarTab.tsx` | Gestión de casa | Selectores radio, lista de miembros, danger zone |
| **Add Expense Modal** | `components/modals/AddExpenseModal.tsx` | Carga de gasto | Prefijo `pl-11`, chips categorías, modal `28px` |
| **Settle Modal** | `components/modals/SettleModal.tsx` | Liquidación de cuentas | Min-Cash-Flow, transferencias mínimas |
| **Expense Detail Modal**| `components/modals/ExpenseDetailModal.tsx`| Detalle de gasto | Visualizador de recibo, acciones editar/borrar |
| **Invite Modal** | `components/modals/InviteModal.tsx` | Código e invitaciones | Input de código, botón copiar `rounded-full` |
| **Help Modal** | `components/modals/HelpModal.tsx` | FAQs y soporte | Acordeón, botón flotante `w-11 h-11` |
