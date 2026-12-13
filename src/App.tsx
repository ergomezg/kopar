import React, { useState, useEffect } from 'react';
import { HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { ActiveTab, Expense } from './types';

// Custom Hooks
import { useAuth } from './hooks/useAuth';
import { AuthUserPayload, useHousehold } from './hooks/useHousehold';
import { useExpenses } from './hooks/useExpenses';
import { createHouseholdWithAdmin, fetchHouseholdBundle } from './services/koparApi';

// Components
import { Header } from './components/Header';
import { BalanceCard } from './components/BalanceCard';
import { QuickActions } from './components/QuickActions';
import { RecentActivity } from './components/RecentActivity';
import { BottomNavigation } from './components/BottomNavigation';
import { NavigationSidebar } from './components/NavigationSidebar';

// Tabs
import { ActividadTab } from './components/tabs/ActividadTab';
import { PresupuestoTab } from './components/tabs/PresupuestoTab';
import { HogarTab } from './components/tabs/HogarTab';

// Modals
import { AddExpenseModal } from './components/modals/AddExpenseModal';
import { InviteModal } from './components/modals/InviteModal';
import { SettleModal } from './components/modals/SettleModal';
import { ExpenseDetailModal } from './components/modals/ExpenseDetailModal';
import { HelpModal } from './components/modals/HelpModal';

// Auth Components
import { WelcomeScreen } from './components/auth/WelcomeScreen';
import { AuthScreen } from './components/auth/AuthScreen';
import { OnboardingWizard, OnboardingData } from './components/auth/OnboardingWizard';
import { ConnectivityBanner } from './components/ui/ConnectivityBanner';

export default function App() {
  const {
    authView,
    setAuthView,
    authUserId,
    isCloudSession,
    markAuthenticated,
    handleLogout,
    handleContinueAsGuest,
    resetAuth,
  } = useAuth();

  const {
    household,
    members,
    currentMember,
    setCurrentMember,
    hydrateHouseholdFromCloud,
    handleTransferAdmin,
    handleInviteMember,
    handleDeleteMember,
    handleUpdateHouseholdName,
    handleUpdateSplitRule,
    handleUpdateCurrency,
    handleUpdateCoverImage,
    applyAuthUser,
    applyOnboardingHousehold,
    resetHousehold,
  } = useHousehold({ isCloudSession });

  const {
    categories,
    expenses,
    hydrateExpensesFromCloud,
    handleAddExpense,
    handleUpdateExpense,
    handleDeleteExpense,
    handleUpdateCategoryBudget,
    handleUpdateAllCategoryBudgets,
    handleSettlePeriod,
    applyOnboardingBudgetAndExpense,
    resetExpenses,
  } = useExpenses({ isCloudSession, householdId: household.id });

  const [activeTab, setActiveTab] = useState<ActiveTab>('inicio');

  // Modal Visibility States
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Hydrate household, categories and expenses when an authenticated Supabase session exists
  useEffect(() => {
    if (!isCloudSession || !authUserId) return;
    let active = true;

    fetchHouseholdBundle(authUserId)
      .then((bundle) => {
        if (!active || !bundle) return;
        hydrateHouseholdFromCloud(bundle.household, bundle.members, bundle.currentMember);
        hydrateExpensesFromCloud(bundle.categories, bundle.expenses);
      })
      .catch((err) => console.error('Error cargando datos del hogar desde Supabase:', err));

    return () => {
      active = false;
    };
  }, [isCloudSession, authUserId, hydrateHouseholdFromCloud, hydrateExpensesFromCloud]);

  // Scroll to Y:0 whenever activeTab or authView changes
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeTab, authView]);

  const handleResetData = () => {
    localStorage.clear();
    resetHousehold();
    resetExpenses();
    resetAuth();
  };

  const handleAuthSuccess = (userData: AuthUserPayload) => {
    if (userData.isCloudAuth) {
      fetchHouseholdBundle(userData.id)
        .then((bundle) => {
          if (!bundle) return;
          hydrateHouseholdFromCloud(bundle.household, bundle.members, bundle.currentMember);
          hydrateExpensesFromCloud(bundle.categories, bundle.expenses);
        })
        .catch((err) => console.error('Error cargando hogar tras iniciar sesión:', err));
      markAuthenticated();
      return;
    }

    applyAuthUser(userData);
    markAuthenticated();
  };

  const handleOnboardingComplete = (data: OnboardingData) => {
    const { newHousehold, adminMember, invitedMembersList, allHouseholdMembers } =
      applyOnboardingHousehold(data);
    applyOnboardingBudgetAndExpense(
      data,
      adminMember,
      invitedMembersList,
      allHouseholdMembers
    );

    if (isCloudSession) {
      createHouseholdWithAdmin({
        householdName: newHousehold.name,
        code: newHousehold.code,
        currency: newHousehold.currency,
        defaultSplitRule: newHousehold.defaultSplitRule,
        coverImage: newHousehold.coverImage,
        memberName: adminMember.name,
        memberEmail: adminMember.email,
        memberAvatar: adminMember.avatar,
        categories,
      })
        .then(() => (authUserId ? fetchHouseholdBundle(authUserId) : null))
        .then((bundle) => {
          if (!bundle) return;
          hydrateHouseholdFromCloud(bundle.household, bundle.members, bundle.currentMember);
          hydrateExpensesFromCloud(bundle.categories, bundle.expenses);
        })
        .catch((err) => console.error('Error creando hogar en Supabase:', err));
    }

    setActiveTab('inicio');
    markAuthenticated();
  };

  // Render Auth Views if not authenticated
  if (authView === 'welcome') {
    return (
      <WelcomeScreen
        onGoToLogin={() => setAuthView('login')}
        onGoToSignup={() => setAuthView('onboarding')}
        onContinueAsGuest={handleContinueAsGuest}
      />
    );
  }

  if (authView === 'onboarding') {
    return (
      <OnboardingWizard
        onBackToWelcome={() => setAuthView('welcome')}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  if (authView === 'login' || authView === 'signup') {
    return (
      <AuthScreen
        initialMode={authView}
        onBackToWelcome={() => setAuthView('welcome')}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#ffffff] md:bg-[#f7f8f9] text-[#0a0b0d] flex flex-col font-sans selection:bg-[#0052ff] selection:text-[#ffffff]">
      {/* Real-time offline / online connectivity banner */}
      <ConnectivityBanner />

      <div className="flex-1 flex flex-col md:flex-row w-full min-h-screen">
        {/* Desktop Navigation Sidebar */}
        <NavigationSidebar
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          householdName={household.name}
          currentMember={currentMember}
          onOpenInvite={() => setIsInviteOpen(true)}
          onOpenHelp={() => setIsHelpOpen(true)}
        />

        {/* Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#ffffff] md:bg-[#f7f8f9]">
          {/* Top Header App Bar */}
          <Header
            currentMember={currentMember}
            allMembers={members}
            onSwitchUser={(m) => setCurrentMember(m)}
            onOpenInvite={() => setIsInviteOpen(true)}
            onLogout={handleLogout}
            activeTab={activeTab}
          />

          {/* Main Content View Port depending on active tab */}
          <main className="flex-1 max-w-lg md:max-w-4xl lg:max-w-5xl mx-auto w-full md:px-6 lg:px-8 md:py-6 lg:py-8">
            {activeTab === 'inicio' && (
              <div className="animate-in fade-in duration-150">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Balance Card & Quick Actions */}
                  <div className="lg:col-span-7 space-y-2">
                    <BalanceCard
                      currentMember={currentMember}
                      expenses={expenses}
                      currency={household.currency}
                      householdName={household.name}
                      onOpenSettleModal={() => setIsSettleOpen(true)}
                      coverImage={household.coverImage}
                      onUpdateCoverImage={handleUpdateCoverImage}
                    />

                    <QuickActions
                      onOpenAddExpense={() => setIsAddExpenseOpen(true)}
                      onOpenInvite={() => setIsInviteOpen(true)}
                      onOpenSettleModal={() => setIsSettleOpen(true)}
                    />
                  </div>

                  {/* Right Column: Recent Activity */}
                  <div className="lg:col-span-5">
                    <RecentActivity
                      expenses={expenses}
                      categories={categories}
                      members={members}
                      currentMember={currentMember}
                      currency={household.currency}
                      onSelectExpense={(exp) => setSelectedExpense(exp)}
                      onViewAll={() => setActiveTab('actividad')}
                      onOpenAddExpense={() => setIsAddExpenseOpen(true)}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'actividad' && (
              <div className="animate-in fade-in duration-150">
                <ActividadTab
                  expenses={expenses}
                  categories={categories}
                  members={members}
                  currentMember={currentMember}
                  currency={household.currency}
                  onSelectExpense={(exp) => setSelectedExpense(exp)}
                  onOpenAddExpense={() => setIsAddExpenseOpen(true)}
                />
              </div>
            )}

            {activeTab === 'presupuesto' && (
              <div className="animate-in fade-in duration-150">
                <PresupuestoTab
                  categories={categories}
                  expenses={expenses}
                  currency={household.currency}
                  onUpdateCategoryBudget={handleUpdateCategoryBudget}
                  onUpdateAllBudgets={handleUpdateAllCategoryBudgets}
                />
              </div>
            )}

            {activeTab === 'hogar' && (
              <div className="animate-in fade-in duration-150">
                <HogarTab
                  household={household}
                  currentMember={currentMember}
                  onOpenInvite={() => setIsInviteOpen(true)}
                  onUpdateHouseholdName={handleUpdateHouseholdName}
                  onUpdateSplitRule={handleUpdateSplitRule}
                  onUpdateCurrency={handleUpdateCurrency}
                  onResetData={handleResetData}
                  onLogout={handleLogout}
                  onDeleteMember={handleDeleteMember}
                  onTransferAdmin={handleTransferAdmin}
                />
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Floating Help Button (FAB) positioned above the bottom navbar on mobile, bottom right on desktop */}
      <div className="fixed bottom-[72px] md:bottom-6 right-4 sm:right-[max(1rem,calc(50%-240px))] md:right-6 z-30">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setIsHelpOpen(true)}
          className="w-10 h-10 sm:w-11 sm:h-11 p-0 pb-0 rounded-full bg-[#ffffff] border border-[#dedfe2] text-[#5b616e] hover:text-[#0052ff] hover:border-[#0052ff]/40 flex items-center justify-center transition-colors cursor-pointer group"
          title="Centro de ayuda y preguntas frecuentes"
          aria-label="Ayuda"
        >
          <HelpCircle className="w-5 h-5 transition-transform group-hover:scale-110" />
        </motion.button>
      </div>

      {/* Bottom Sticky Navigation Bar */}
      <BottomNavigation
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
      />

      {/* Modals & Sheets */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => {
          setIsAddExpenseOpen(false);
          setEditingExpense(null);
        }}
        onAddExpense={handleAddExpense}
        onUpdateExpense={handleUpdateExpense}
        initialExpense={editingExpense}
        categories={categories}
        members={members}
        currentMember={currentMember}
        currency={household.currency}
        existingExpenses={expenses}
      />

      <InviteModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        household={household}
        onInviteMember={handleInviteMember}
      />

      <SettleModal
        isOpen={isSettleOpen}
        onClose={() => setIsSettleOpen(false)}
        expenses={expenses}
        members={members}
        currentMember={currentMember}
        currency={household.currency}
        onSettlePeriod={handleSettlePeriod}
      />

      <ExpenseDetailModal
        expense={selectedExpense}
        onClose={() => setSelectedExpense(null)}
        onEditExpense={(exp) => {
          setSelectedExpense(null);
          setEditingExpense(exp);
          setIsAddExpenseOpen(true);
        }}
        onDeleteExpense={handleDeleteExpense}
        categories={categories}
        members={members}
        currency={household.currency}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
