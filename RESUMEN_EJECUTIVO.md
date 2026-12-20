# KOPAR — Resumen Ejecutivo de Producto

> **Finanzas compartidas y gestión transparente del hogar**  
> **Versión actual:** 0.2.0-beta · **Plataforma:** Aplicación Web Responsiva (Mobile-First & Desktop)

---

## 1. Visión General

**KOPAR** es una aplicación web *fintech* diseñada para parejas, *roommates* y familias que comparten gastos cotidianos. Su propósito es eliminar la fricción, los malentendidos y el desgaste operativo que implica administrar las cuentas de un hogar, transformando el registro de gastos, el control presupuestal y la liquidación de saldos en una experiencia clara, equitativa y verificable en tiempo real.

A diferencia de las hojas de cálculo manuales o aplicaciones recargadas de funciones accesorias, KOPAR combina una interfaz minimalista de alto contraste con **motores financieros deterministas** que operan en menos de un milisegundo —incluso sin conexión a internet— y una arquitectura híbrida en la nube preparada para sincronización multiusuario segura.

---

## 2. La Problemática

Compartir vivienda implica tomar decenas de microdecisiones financieras cada mes (arriendo, servicios públicos, mercado, suscripciones, salidas e imprevistos). Sin una herramienta diseñada específicamente para esta dinámica, los hogares enfrentan seis problemas recurrentes:

1. **Fragmentación y falta de visibilidad:** Los comprobantes se dispersan entre chats, capturas de pantalla, notas y hojas de cálculo desactualizadas, impidiendo saber con certeza cuánto se debe o cuánto le deben a cada integrante en un momento dado.
2. **Injusticia percibida en la división de gastos:** Muchas soluciones solo contemplan divisiones 50/50, ignorando realidades donde los integrantes tienen ingresos distintos o acuerdan porcentajes personalizados para ciertos rubros.
3. **Fricción en la captura diaria:** Registrar cada compra manualmente toma demasiado tiempo, lo que genera olvidos, desorden en categorías y registros duplicados cuando dos personas anotan la misma factura.
4. **Estrés al cierre de mes:** Cuando varias personas pagan distintos gastos durante el periodo, cruzar cuentas se convierte en una cadena confusa de múltiples transferencias pequeñas.
5. **Sobrecarga visual y baja legibilidad:** Muchas interfaces financieras abusan de modos oscuros, sombras difusas y gráficos densos que dificultan la lectura rápida de cifras y disminuyen la confianza en los cálculos.
6. **Dependencia de conectividad y costos ocultos:** Las soluciones apoyadas en modelos de IA en la nube introducen latencia en el punto de venta, fallan sin señal móvil, implican costos recurrentes por consulta y conllevan riesgos de privacidad o imprecisión numérica en operaciones contables.

---

## 3. Proceso de Investigación y Descubrimiento

El diseño de KOPAR partió de un análisis profundo de los hábitos financieros de convivencia y de las fricciones reales en el ecosistema de pagos local (con foco inicial en el mercado colombiano y escalabilidad multidivisa). Los principales hallazgos que guiaron las decisiones de producto fueron:

- **Estructura mental del gasto doméstico:** Los hogares no piensan en decenas de categorías contables complejas, sino en cuatro grandes bloques comprensibles de inmediato: **Fijos** (imprescindibles mensuales como arriendo y servicios), **Recurrentes** (periódicos prescindibles como suscripciones y gimnasio), **Ocasionales** (planeados como restaurantes o viajes) e **Imprevistos** (urgencias y reparaciones).
- **Equidad flexible:** La convivencia sana exige alternar sin esfuerzo entre división equitativa (`50/50`), pagos asumidos al `100%` por un integrante y repartición **proporcional al ingreso** o por porcentajes personalizados.
- **Integración con el hábito bancario real:** Gran parte de los gastos se confirman mediante notificaciones o textos de plataformas locales como **Bancolombia, Nequi, Daviplata, PSE y Transfiya**. Aprovechar esos mensajes reduce drásticamente el tiempo de registro.
- **Gobernanza clara del hogar:** Para evitar conflictos de configuración (cambios accidentales de moneda, reglas o miembros), cada hogar necesita una estructura simple con **exactamente un administrador** y la posibilidad de transferir ese rol de forma ordenada.
- **Confianza basada en claridad visual y exactitud matemática:** En productos financieros personales, la precisión de los balances (suma cero exacta) y el formato monetario familiar (`es-CO`, separadores de miles claros y sin decimales innecesarios) pesan más que la ornamentación visual.

---

## 4. Proceso de Diseño (UX/UI & Sistema de Diseño)

Con base en los hallazgos de descubrimiento, se estructuró una experiencia centrada en reducir la carga cognitiva desde el primer minuto de uso.

### 4.1 Arquitectura de Información y Flujos
- **Navegación en 4 pilares:** Toda la aplicación se organiza en cuatro vistas claras —**Inicio**, **Actividad**, **Presupuesto** y **Hogar**— accesibles mediante barra inferior fija en dispositivos móviles y barra lateral fija (*sidebar*) en escritorio.
- **Onboarding progresivo en 4 pasos:** Permite crear el hogar y elegir divisa, configurar el perfil administrador e invitar integrantes, definir el presupuesto mensual con distribución porcentual validada al 100% y registrar opcionalmente el primer gasto (o iniciar en cero).
- **Wireframing y validación responsiva:** Se definieron especificaciones estructurales para cada pantalla, estado y modal, asegurando paridad funcional entre vistas móviles (`< 768px`) y escritorios de 2 columnas (`≥ 768px / ≥ 1024px`).

### 4.2 Sistema de Diseño de Alto Contraste
KOPAR adopta un lenguaje visual arquitectónico inspirado en estándares modernos de banca digital:
- **100% Light Mode sin sombras difusas:** Cero `box-shadow` decorativos. La jerarquía se construye únicamente mediante bordes nítidos de `1px` (`#dedfe2`) y alternancia de superficies limpias (`#ffffff` sobre `#f7f8f9`).
- **Paleta semántica y acento único:** Un azul eléctrico (`#0052ff`) reservado estrictamente para llamadas a la acción primarias (CTA), pestaña activa e identidad de marca; verde positivo (`#27ad75`) para saldos a favor y pagos completados; rojo negativo (`#f0616d`) para deudas y alertas de sobrecosto.
- **Geometría consistente:** Todos los botones, filtros y etiquetas son píldoras (`rounded-full`). Los contenedores siguen una escala de radios anidados (`24px` tarjetas principales, `16px` subcontenedores y filas, `12px` campos de formulario, `28px` modales) sobre una retícula base de `8px`.
- **Tipografía e iconografía:** **Manrope** para titulares y cifras destacadas, **Inter** para controles y metadatos de una sola línea, junto con iconografía lineal unificada (`lucide-react`).

---

## 5. Proceso de Desarrollo y Arquitectura Técnica

La ingeniería de KOPAR priorizó velocidad de respuesta, mantenibilidad, privacidad y costo operativo cero en cómputo inteligente.

### 5.1 Stack Tecnológico
| Capa | Tecnología | Rol en el producto |
|---|---|---|
| **Frontend Core** | React 19 + TypeScript 5.8 | Interfaz modular con tipado estricto y estado predecible. |
| **Build & Tooling** | Vite 6 + Tailwind CSS v4 | Compilación rápida y tokens de diseño centralizados. |
| **Visualización & Motion** | Recharts 3 + Motion + Lucide | Gráficos presupuestales interactivos y microinteracciones fluidas. |
| **Backend & Seguridad** | Supabase (PostgreSQL + Auth + RLS) | Autenticación, persistencia multiusuario y aislamiento por hogar. |
| **Calidad & QA** | Vitest + Playwright | Pruebas unitarias de lógica financiera y regresión visual automatizada. |

### 5.2 Arquitectura Zero-AI y Motores Deterministas
Una decisión arquitectónica central fue reemplazar cualquier dependencia de modelos de lenguaje externos por **motores algorítmicos locales deterministas** escritos en TypeScript puro. Esto garantiza:
- **Latencia inferior a 1 ms** en todas las operaciones (frente a 800–5.000 ms de APIs externas).
- **Operación 100% offline** en supermercados o zonas con baja cobertura.
- **Exactitud contable garantizada**, eliminando cualquier riesgo de alucinación numérica.
- **Privacidad absoluta**, ya que los textos de comprobantes bancarios se procesan localmente en el dispositivo.
- **Costo de inferencia igual a \$0** por usuario.

### 5.3 Persistencia Híbrida, Seguridad y Cumplimiento
- **Modo Híbrido transparente:** A través de *custom hooks* desacoplados (`useAuth`, `useHousehold`, `useExpenses`), la aplicación sincroniza automáticamente con Supabase cuando existe sesión autenticada y opera en modo local (`localStorage`) para pruebas rápidas o uso invitado sin degradar la experiencia.
- **Seguridad a nivel de fila (RLS) y atomicidad:** El esquema relacional en PostgreSQL protege los datos de cada hogar mediante políticas RLS y **tres procedimientos almacenados atómicos (RPC)** para crear hogares con administrador y categorías iniciales, unirse mediante código único (`KOPAR-XXXX`) y transferir el rol de administrador respetando la restricción única de un administrador por hogar.
- **Marco legal integrado:** Incluye lectura accesible de Términos y Condiciones y Política de Privacidad alineada con la normativa colombiana de protección de datos personales (Ley 1581 de 2012).

### 5.4 Verificación y Calidad
El ciclo de desarrollo se apoya en validación continua:
- **Verificación de tipos y compilación:** `tsc --noEmit` sin errores y *build* de producción limpio.
- **Pruebas unitarias automatizadas:** 9 suites con 46 pruebas aprobadas (`Vitest`) que cubren autocategorización, simplificación de deudas, parser de comprobantes, detección de duplicados, asignación presupuestal, sanitización de estado, mapeo de errores de autenticación y mappers de base de datos.
- **QA Visual automatizado:** Script con Playwright que exporta 76 capturas en resolución Retina cubriendo flujos móviles y de escritorio.

---

## 6. Funcionalidades Clave

### 6.1 Balance General e Identidad del Hogar
- **Tarjeta de Balance Dinámico:** Presenta de forma inmediata cuánto **Debes**, cuánto **Te deben** y el **Balance Neto** consolidado, acompañado de una portada fotográfica personalizable para el hogar.
- **Acciones Rápidas:** Accesos directos para registrar gastos, liquidar cuentas e invitar nuevos integrantes desde la vista principal.

### 6.2 Registro Inteligente de Gastos
- **Autocategorización instantánea:** Identifica automáticamente la categoría y subcategoría a partir de comercios frecuentes y palabras clave (ej. supermercados, servicios públicos, plataformas digitales, transporte).
- **Parser de comprobantes bancarios:** Extrae monto, fecha y comercio al pegar notificaciones de Bancolombia, Nequi, Daviplata, PSE o Transfiya.
- **Detector heurístico de duplicados:** Alerta preventivamente si se intenta registrar un gasto con el mismo monto, ventana temporal de ±48 horas y concepto similar.
- **División flexible:** Soporta división `50/50`, `100%` a cargo de un miembro o porcentajes personalizados/proporcionales al ingreso.
- **Historial con búsqueda y filtros:** Feed completo de actividad con filtrado por categoría, estado (`PAGADO`, `PENDIENTE`, `DEBES`) y marcas de tiempo relativas.

### 6.3 Presupuestos y Diagnóstico Financiero
- **Monitoreo visual por categoría:** Barras de progreso y gráficos interactivos (Recharts) que comparan el gasto ejecutado frente al tope mensual y muestran el saldo disponible.
- **Alertas deterministas de sobrecosto:** Diagnósticos automáticos al alcanzar umbrales del 80% y 100% del presupuesto, junto con la proporción entre gastos esenciales y discrecionales.
- **Gestión de límites:** Modal dedicado para ajustar los topes por categoría en cualquier momento.

### 6.4 Liquidación Óptima de Cuentas (Min-Cash-Flow)
- **Minimización de transferencias:** Implementa un algoritmo *Min-Cash-Flow* en tiempo `O(N log N)` que calcula el plan mínimo de pagos necesario para saldar todas las deudas del hogar (como máximo `N - 1` transferencias para `N` integrantes), manteniendo invariante de suma cero y registrando el historial de liquidaciones.

### 6.5 Colaboración, Divisas y Gestión del Hogar
- **Invitación por código único (`KOPAR-XXXX`):** Permite sumar convivientes de forma directa y segura.
- **Roles y gobernanza:** Control de miembros activos/pendientes, configuración de ingresos para divisiones proporcionales y transferencia segura del rol de administrador único.
- **Referencia de TRM oficial:** Consulta automatizada de la Tasa Representativa del Mercado (datos.gov.co) con caché local de 24 horas para soporte multidivisa.

---

## 7. Estado Actual y Próximos Hitos

Actualmente KOPAR se encuentra en versión **0.2.0-beta**, con toda la experiencia de usuario, los motores financieros deterministas, la suite de pruebas y la capa de integración híbrida con Supabase implementados y verificados.

### Hoja de Ruta Inmediata
1. **Despliegue productivo del backend en la nube:** Activación del esquema SQL/RLS en el entorno de producción y pruebas *end-to-end* multidispositivo.
2. **Exportación de reportes mensuales:** Descarga de resúmenes financieros y liquidaciones en formatos PDF y CSV.
3. **Notificaciones y recordatorios:** Alertas interactivas ante nuevos gastos compartidos o liquidaciones pendientes.
4. **Categorías personalizables:** Capacidad para que los administradores creen o renombren subcategorías según las dinámicas particulares de su hogar.
