import { chromium, Browser, Page } from 'playwright';
import { preview, PreviewServer } from 'vite';
import * as fs from 'fs';
import * as path from 'path';

// Viewports configuration: Mobile (Retina 3x) and Desktop (2x)
const CONFIGS = [
  {
    name: 'mobile',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  },
  {
    name: 'desktop',
    viewport: { width: 1280, height: 832 },
    deviceScaleFactor: 2,
    isMobile: false,
    hasTouch: false,
  },
];

const BASE_OUTPUT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

function ensureDirectory(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// Ensure all subdirectories exist
for (const cfg of CONFIGS) {
  ensureDirectory(path.join(BASE_OUTPUT_DIR, cfg.name, '01-screens'));
  ensureDirectory(path.join(BASE_OUTPUT_DIR, cfg.name, '02-modals'));
  ensureDirectory(path.join(BASE_OUTPUT_DIR, cfg.name, '03-bottom-sheets'));
}

async function preparePage(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // Wait for motion/react animations and re-renders to settle
  await page.waitForTimeout(450);
}

async function takeSnapshot(page: Page, device: string, subfolder: string, filename: string) {
  const filePath = path.join(BASE_OUTPUT_DIR, device, subfolder, filename);
  await preparePage(page);
  await page.screenshot({ path: filePath, fullPage: false });
  console.log(`  📸 [${device.toUpperCase()}] ${subfolder}/${filename}`);
}

async function run() {
  console.log('=====================================================');
  console.log('  KOPAR — Automated High-Resolution UI Snapshotter   ');
  console.log('=====================================================\n');

  // Start Vite Preview server using the built assets
  const PORT = 4173;
  let server: PreviewServer | null = null;
  try {
    server = await preview({
      preview: {
        port: PORT,
        host: '127.0.0.1',
      },
    });
    console.log(`⚡ Vite Preview Server activo en http://127.0.0.1:${PORT}`);
  } catch (err) {
    console.log('⚠️ Usando servidor preexistente en puerto 3000 o 4173...');
  }

  const BASE_URL = `http://127.0.0.1:${PORT}`;
  const browser: Browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  for (const cfg of CONFIGS) {
    console.log(`\n=====================================================`);
    console.log(`📱 Capturando Dispositivo: ${cfg.name.toUpperCase()} (${cfg.viewport.width}x${cfg.viewport.height})`);
    console.log(`=====================================================`);

    const context = await browser.newContext({
      viewport: cfg.viewport,
      deviceScaleFactor: cfg.deviceScaleFactor,
      isMobile: cfg.isMobile,
      hasTouch: cfg.hasTouch,
    });
    const page = await context.newPage();

    // Helper for navigation tabs based on device
    const navigateTab = async (tabName: 'Inicio' | 'Historial' | 'Presupuesto' | 'Ajustes') => {
      if (cfg.name === 'mobile') {
        const bottomNavBtn = page.locator(`div.fixed.bottom-0 button:has-text("${tabName}")`).first();
        if (await bottomNavBtn.isVisible()) {
          await bottomNavBtn.click();
        }
      } else {
        const sidebarBtn = page.locator(`aside button:has-text("${tabName}")`).first();
        if (await sidebarBtn.isVisible()) {
          await sidebarBtn.click();
        }
      }
      await page.waitForTimeout(350);
    };

    // ------------------------------------------------------------------------
    // FASE 1: PANTALLAS PRINCIPALES (01-screens)
    // ------------------------------------------------------------------------
    console.log('\n--- FASE 1: Vistas y Pantallas Principales ---');

    // 1. Welcome Screen
    await page.goto(BASE_URL);
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('splithome_auth_status', 'welcome');
    });
    await page.reload();
    await takeSnapshot(page, cfg.name, '01-screens', 'screen-welcome-default.png');

    // 2. Auth - Login Screen
    const haveAccountBtn = page.getByRole('button', { name: /ya tengo una cuenta/i });
    if (await haveAccountBtn.isVisible()) {
      await haveAccountBtn.click();
      await page.waitForTimeout(300);
      await page.locator('input[type="email"]').fill('mateo@kopar.app');
      await page.locator('input[type="password"]').fill('kopar2026');
      await takeSnapshot(page, cfg.name, '01-screens', 'screen-auth-login.png');

      // 3. Auth - Signup Screen (Crear Hogar)
      const signupTab = page.getByRole('button', { name: /crear cuenta/i });
      if (await signupTab.isVisible()) {
        await signupTab.click();
        await page.waitForTimeout(300);
        await page.locator('input[placeholder*="Carlos"]').or(page.locator('input[type="text"]').first()).fill('Mateo Morales');
        await page.locator('input[type="email"]').fill('mateo@kopar.app');
        await takeSnapshot(page, cfg.name, '01-screens', 'screen-auth-signup-create.png');

        // 3.1 Legal Modals from AuthScreen (Términos & Privacidad)
        const termsBtn = page.getByRole('button', { name: /términos de servicio/i });
        if (await termsBtn.isVisible()) {
          await termsBtn.click();
          await page.waitForTimeout(350);
          await takeSnapshot(page, cfg.name, '02-modals', 'modal-legal-terms.png');

          // Switch to Privacy tab inside modal
          const privacyTab = page.locator('div.fixed.z-50 button:has-text("Política de Privacidad")').or(page.getByRole('button', { name: 'Política de Privacidad' }).last());
          if (await privacyTab.isVisible()) {
            await privacyTab.click();
            await page.waitForTimeout(300);
            await takeSnapshot(page, cfg.name, '02-modals', 'modal-legal-privacy.png');
          }

          // Close modal
          const closeLegal = page.locator('div.fixed.z-50 button:has(svg.lucide-x)').last();
          if (await closeLegal.isVisible()) {
            await closeLegal.click();
            await page.waitForTimeout(300);
          }
        }

        // 4. Auth - Signup Screen (Unirse a Hogar existente)
        const joinModeBtn = page.getByRole('button', { name: /unirme con código/i });
        if (await joinModeBtn.isVisible()) {
          await joinModeBtn.click();
          await page.waitForTimeout(300);
          const inviteInput = page.locator('input[placeholder*="HOME"]').first();
          if (await inviteInput.isVisible()) {
            await inviteInput.fill('KOP-402');
          }
          await takeSnapshot(page, cfg.name, '01-screens', 'screen-auth-signup-join.png');
        }
      }
    }

    // 5. Onboarding Wizard - Pasos 1 a 4
    await page.goto(BASE_URL);
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('splithome_auth_status', 'welcome');
    });
    await page.reload();

    const startBtn = page.getByRole('button', { name: /comenzar/i });
    if (await startBtn.isVisible()) {
      await startBtn.click();
      await page.waitForTimeout(350);

      // Paso 1: Hogar
      const householdInput = page.locator('input[placeholder*="Apartamento"]').or(page.locator('input[type="text"]').first());
      await householdInput.fill('Apartamento 402');
      await takeSnapshot(page, cfg.name, '01-screens', 'screen-onboarding-step1-household.png');

      // Paso 2: Convivientes
      const step1Next = page.getByRole('button', { name: /continuar/i }).first();
      if (await step1Next.isVisible()) {
        await step1Next.click();
        await page.waitForTimeout(350);

        // Fill creator
        const creatorNameInput = page.locator('input[placeholder*="Tu nombre completo"]');
        const creatorEmailInput = page.locator('input[placeholder*="tu@correo.com"]');
        if (await creatorNameInput.isVisible()) await creatorNameInput.fill('Natalia Gómez');
        if (await creatorEmailInput.isVisible()) await creatorEmailInput.fill('natalia@kopar.app');

        // Add invited member to satisfy isStep2Valid
        const newMemberName = page.locator('input[placeholder*="Sofía"]');
        const newMemberEmail = page.locator('input[placeholder*="sofia@email.com"]');
        const addMemberBtn = page.getByRole('button', { name: /agregar integrante/i });
        if (await newMemberName.isVisible() && await addMemberBtn.isVisible()) {
          await newMemberName.fill('Mateo Morales');
          await newMemberEmail.fill('mateo@kopar.app');
          await addMemberBtn.click();
          await page.waitForTimeout(300);
        }

        await takeSnapshot(page, cfg.name, '01-screens', 'screen-onboarding-step2-members.png');

        // Paso 3: Presupuesto
        const step2Next = page.getByRole('button', { name: /continuar a presupuesto/i });
        if (await step2Next.isVisible()) {
          await step2Next.click();
          await page.waitForTimeout(350);
          await takeSnapshot(page, cfg.name, '01-screens', 'screen-onboarding-step3-budget.png');

          // Paso 4: Primer gasto
          const step3Next = page.getByRole('button', { name: /continuar al paso final/i });
          if (await step3Next.isVisible()) {
            await step3Next.click();
            await page.waitForTimeout(350);

            // Optional: fill first expense
            const expTitleInput = page.locator('input[placeholder*="Mercado"]').or(page.locator('input[type="text"]').first());
            const expAmountInput = page.locator('input[type="number"]').first();
            if (await expTitleInput.isVisible()) await expTitleInput.fill('Compra despensa mensual');
            if (await expAmountInput.isVisible()) await expAmountInput.fill('450000');

            await takeSnapshot(page, cfg.name, '01-screens', 'screen-onboarding-step4-expense.png');
          }
        }
      }
    }

    // 6. Dashboard - Estado Autenticado con Datos
    await page.goto(BASE_URL);
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('splithome_auth_status', 'authenticated');
    });
    await page.reload();
    await takeSnapshot(page, cfg.name, '01-screens', 'screen-dashboard-default.png');

    // 7. Dashboard - Estado Cuentas al Día (Settled)
    await page.evaluate(() => {
      const expensesRaw = localStorage.getItem('splithome_expenses');
      if (expensesRaw) {
        const expenses = JSON.parse(expensesRaw).map((e: any) => ({ ...e, status: 'PAGADO' }));
        localStorage.setItem('splithome_expenses', JSON.stringify(expenses));
      }
    });
    await page.reload();
    await takeSnapshot(page, cfg.name, '01-screens', 'screen-dashboard-settled.png');

    // Restaurar datos completos
    await page.evaluate(() => {
      localStorage.removeItem('splithome_expenses');
    });
    await page.reload();

    // 8. Tab Historial (Actividad)
    await navigateTab('Historial');
    await takeSnapshot(page, cfg.name, '01-screens', 'screen-activity-default.png');

    // Filtro por categoría (Gastos Fijos)
    const fijosChip = page.getByRole('button', { name: /Gastos Fijos/i }).first();
    if (await fijosChip.isVisible()) {
      await fijosChip.click();
      await page.waitForTimeout(250);
      await takeSnapshot(page, cfg.name, '01-screens', 'screen-activity-filtered-category.png');
      // Reset filter
      await page.getByRole('button', { name: /todas/i }).click();
    }

    // Búsqueda Vacía
    const searchInput = page.locator('input[placeholder*="Buscar"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('xyz_gasto_no_existente');
      await page.waitForTimeout(300);
      await takeSnapshot(page, cfg.name, '01-screens', 'screen-activity-empty-search.png');
      await searchInput.fill('');
      await page.waitForTimeout(200);
    }

    // 9. Tab Presupuesto & Insights
    await navigateTab('Presupuesto');
    await takeSnapshot(page, cfg.name, '01-screens', 'screen-budget-default.png');

    // Scroll down to financial insights
    await page.evaluate(() => window.scrollBy({ top: 400, behavior: 'instant' }));
    await page.waitForTimeout(300);
    await takeSnapshot(page, cfg.name, '01-screens', 'screen-budget-insights.png');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

    // 10. Tab Ajustes (Hogar) & Dropdown de Divisas
    await navigateTab('Ajustes');
    await takeSnapshot(page, cfg.name, '01-screens', 'screen-household-default.png');

    // Dropdown de Divisas
    const currencyDropdownTrigger = page.locator('button:has-text("Peso Colombiano")').or(page.locator('button:has-text("COP")')).first();
    if (await currencyDropdownTrigger.isVisible()) {
      await currencyDropdownTrigger.click();
      await page.waitForTimeout(300);
      await takeSnapshot(page, cfg.name, '01-screens', 'screen-household-currency-dropdown.png');
      // Close dropdown by clicking its backdrop
      const backdrop = page.locator('div.fixed.inset-0.z-30');
      if (await backdrop.isVisible()) {
        await backdrop.click();
      }
      await page.waitForTimeout(250);
    }

    // ------------------------------------------------------------------------
    // FASE 2: MODALES DE CONFIRMACIÓN, ERROR Y AYUDA (02-modals)
    // ------------------------------------------------------------------------
    console.log('\n--- FASE 2: Modales de Diálogo y Confirmación ---');

    // 11. HelpModal (Centro de Ayuda & FAQ)
    const helpFab = page.locator('button[aria-label="Ayuda"]');
    if (await helpFab.isVisible()) {
      await helpFab.click();
      await page.waitForTimeout(350);
      await takeSnapshot(page, cfg.name, '02-modals', 'modal-help-faq-default.png');

      // Expand first article
      const firstArticle = page.locator('button:has-text("¿Cómo invito a mi pareja")').first();
      if (await firstArticle.isVisible()) {
        await firstArticle.click();
        await page.waitForTimeout(300);
        await takeSnapshot(page, cfg.name, '02-modals', 'modal-help-faq-article.png');
      }

      // Close Help modal
      const closeHelp = page.locator('button:has(svg.lucide-x)').first();
      if (await closeHelp.isVisible()) {
        await closeHelp.click();
        await page.waitForTimeout(300);
      }
    }

    // 12. CustomCoverModal (desde BalanceCard en Inicio)
    await navigateTab('Inicio');
    const editCoverBtn = page.locator('button[aria-label="Personalizar foto de portada"]').first();
    if (await editCoverBtn.isVisible()) {
      await editCoverBtn.click();
      await page.waitForTimeout(350);
      await takeSnapshot(page, cfg.name, '02-modals', 'modal-cover-presets.png');

      // Switch to upload tab
      const uploadTab = page.getByRole('button', { name: /subir foto/i });
      if (await uploadTab.isVisible()) {
        await uploadTab.click();
        await page.waitForTimeout(300);
        await takeSnapshot(page, cfg.name, '02-modals', 'modal-cover-custom-upload.png');
      }

      const closeCover = page.locator('button:has(svg.lucide-x)').first();
      if (await closeCover.isVisible()) {
        await closeCover.click();
        await page.waitForTimeout(300);
      }
    }

    // 13. EditBudgetModal (Ajuste de Presupuesto)
    await navigateTab('Presupuesto');
    const adjustBudgetBtn = page.getByRole('button', { name: /editar presupuesto/i });
    if (await adjustBudgetBtn.isVisible()) {
      await adjustBudgetBtn.click();
      await page.waitForTimeout(350);
      await takeSnapshot(page, cfg.name, '02-modals', 'modal-edit-budget-percentages.png');

      const closeBudget = page.locator('button:has(svg.lucide-x)').first();
      if (await closeBudget.isVisible()) {
        await closeBudget.click();
        await page.waitForTimeout(300);
      }
    }

    // 14. ExpenseDetailModal & Confirm Delete
    await navigateTab('Historial');
    const expenseItem = page.locator('div[role="button"]:has-text("$")').or(page.locator('div.cursor-pointer:has-text("$")')).first();
    if (await expenseItem.isVisible()) {
      await expenseItem.click();
      await page.waitForTimeout(350);
      await takeSnapshot(page, cfg.name, '02-modals', 'modal-expense-detail.png');

      // Confirm Delete state
      const deleteExpenseBtn = page.getByRole('button', { name: /eliminar gasto/i });
      if (await deleteExpenseBtn.isVisible()) {
        await deleteExpenseBtn.click();
        await page.waitForTimeout(300);
        await takeSnapshot(page, cfg.name, '02-modals', 'modal-delete-expense-confirm.png');
      }

      // Close expense detail modal
      const closeDetail = page.locator('button:has(svg.lucide-x)').first();
      if (await closeDetail.isVisible()) {
        await closeDetail.click();
        await page.waitForTimeout(300);
      }
    }

    // 15. HogarTab Diálogos de Confirmación
    await navigateTab('Ajustes');

    // Diálogo Confirmar Baja Miembro
    const deleteMemberBtn = page.locator('button[title="Eliminar integrante"]').first();
    if (await deleteMemberBtn.isVisible()) {
      await deleteMemberBtn.click();
      await page.waitForTimeout(300);
      await takeSnapshot(page, cfg.name, '02-modals', 'modal-delete-member-confirm.png');
      const cancelDelete = page.getByRole('button', { name: 'No' }).first();
      if (await cancelDelete.isVisible()) await cancelDelete.click();
    }

    // Diálogo Reasignar Administrador
    const transferAdminBtn = page.locator('button[title*="Reasignar rol de administrador"]').first();
    if (await transferAdminBtn.isVisible()) {
      await transferAdminBtn.click();
      await page.waitForTimeout(300);
      await takeSnapshot(page, cfg.name, '02-modals', 'modal-transfer-admin-confirm.png');
      const cancelTransfer = page.getByRole('button', { name: 'Cancelar' }).first();
      if (await cancelTransfer.isVisible()) await cancelTransfer.click();
    }

    // Diálogo Confirmar Restablecer Datos Demo
    const resetDataBtn = page.getByRole('button', { name: /restablecer datos demo/i });
    if (await resetDataBtn.isVisible()) {
      await resetDataBtn.click();
      await page.waitForTimeout(300);
      await takeSnapshot(page, cfg.name, '02-modals', 'modal-reset-data-confirm.png');
      const cancelReset = page.getByRole('button', { name: 'Cancelar' }).first();
      if (await cancelReset.isVisible()) await cancelReset.click();
    }

    // ------------------------------------------------------------------------
    // FASE 3: BOTTOM SHEETS Y FORMULARIOS INTERACTIVOS (03-bottom-sheets)
    // ------------------------------------------------------------------------
    console.log('\n--- FASE 3: Bottom Sheets y Formularios Desplegables ---');

    await navigateTab('Inicio');

    // 16. AddExpenseModal - Estado Inicial
    const openAddExpenseBtn = page.getByRole('button', { name: /añadir gasto/i }).first();
    if (await openAddExpenseBtn.isVisible()) {
      await openAddExpenseBtn.click();
      await page.waitForTimeout(350);
      await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-add-expense-default.png');

      // 17. Autocategorización Inteligente
      const amountInput = page.locator('input[type="number"]').first();
      const titleInput = page.locator('input[placeholder*="Mercado"]').or(page.locator('input[type="text"]')).first();
      await amountInput.fill('385000');
      await titleInput.fill('Mercado Éxito semana');
      await page.waitForTimeout(350);
      await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-add-expense-autocategory.png');

      // 18. Reparto Personalizado (Custom Split)
      const customSplitBtn = page.getByRole('button', { name: /por porcentaje/i }).first();
      if (await customSplitBtn.isVisible()) {
        await customSplitBtn.click();
        await page.waitForTimeout(300);
        await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-add-expense-split-custom.png');
      }

      // 19. Alerta Gasto Duplicado
      await titleInput.fill('Arriendo / Hipoteca');
      await amountInput.fill('2800000');
      await page.waitForTimeout(400);
      await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-add-expense-duplicate-warning.png');

      // Cerrar AddExpense
      const closeAdd = page.locator('button:has(svg.lucide-x)').first();
      if (await closeAdd.isVisible()) {
        await closeAdd.click();
        await page.waitForTimeout(300);
      }
    }

    // 20. Bottom Sheet: Editar Gasto Existente
    await navigateTab('Historial');
    const expenseForEdit = page.locator('div[role="button"]:has-text("$")').or(page.locator('div.cursor-pointer:has-text("$")')).first();
    if (await expenseForEdit.isVisible()) {
      await expenseForEdit.click();
      await page.waitForTimeout(350);

      const editBtn = page.getByRole('button', { name: /editar gasto/i });
      if (await editBtn.isVisible()) {
        await editBtn.click();
        await page.waitForTimeout(350);
        await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-edit-expense-default.png');

        const closeEdit = page.locator('button:has(svg.lucide-x)').first();
        if (await closeEdit.isVisible()) {
          await closeEdit.click();
          await page.waitForTimeout(300);
        }
      }
    }

    // 21. Bottom Sheet: Invitar (Enlace/QR & Email)
    await navigateTab('Inicio');
    const inviteBtn = page.locator('button[aria-label="Invitar a un integrante"]').or(page.getByRole('button', { name: /invitar/i })).first();
    if (await inviteBtn.isVisible()) {
      await inviteBtn.click();
      await page.waitForTimeout(350);
      await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-invite-link-share.png');

      // Formulario por correo
      const inviteEmailInput = page.locator('input[type="email"]');
      const inviteNameInput = page.locator('input[placeholder*="Ej: Camilo"]');
      if (await inviteEmailInput.isVisible()) {
        await inviteEmailInput.fill('camilo@ejemplo.com');
        if (await inviteNameInput.isVisible()) await inviteNameInput.fill('Camilo Torres');
        await page.waitForTimeout(250);
        await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-invite-email-form.png');
      }

      const closeInvite = page.locator('button:has(svg.lucide-x)').first();
      if (await closeInvite.isVisible()) {
        await closeInvite.click();
        await page.waitForTimeout(300);
      }
    }

    // 22. Bottom Sheet: Liquidar Cuentas (Settle Modal & Success)
    const settleBtn = page.getByRole('button', { name: /saldar cuentas/i }).first();
    if (await settleBtn.isVisible()) {
      await settleBtn.click();
      await page.waitForTimeout(350);
      await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-settle-balances.png');

      // Confirmar liquidación para capturar estado de éxito
      const confirmSettleBtn = page.locator('button:has-text("Registrar pago y dejar cuentas en $0")');
      if (await confirmSettleBtn.isVisible()) {
        await confirmSettleBtn.click();
        await page.waitForTimeout(600);
        await takeSnapshot(page, cfg.name, '03-bottom-sheets', 'bottomsheet-settle-success.png');
        await page.waitForTimeout(2000);
      }
    }

    await context.close();
  }

  await browser.close();
  if (server) {
    await server.close();
  }

  console.log('\n=====================================================');
  console.log('✅ EXPORTACIÓN COMPLETADA EXITOSAMENTE');
  console.log(`📁 Revisa los archivos generados en: ${BASE_OUTPUT_DIR}`);
  console.log('=====================================================\n');
}

run().catch((err) => {
  console.error('❌ Error durante la exportación de capturas:', err);
  process.exit(1);
});
