import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Copy,
  Check,
  Eye,
  EyeOff,
  Bell,
  LayoutGrid,
  Landmark,
  ShieldCheck,
  ReceiptText,
  Target,
  PiggyBank,
  Repeat,
  BarChart3,
  TrendingUp,
  FileText,
  Sparkles,
  Settings,
} from 'lucide-react';
import { DEFAULT_PAIRS } from './utils/formatters';
import { api, clearToken, getToken } from './utils/api';
import { initNativeShell } from './utils/native';
import { LandingPage } from './components/LandingPage';
import { AuthView } from './components/AuthView';
import { OnboardingModal } from './components/OnboardingModal';
import { DashboardView } from './components/DashboardView';
import { AccountsView } from './components/AccountsView';
import { VaultView } from './components/VaultView';
import { LedgerView } from './components/LedgerView';
import { BudgetsView } from './components/BudgetsView';
import { SubscriptionsView } from './components/SubscriptionsView';
import { GoalsView } from './components/GoalsView';
import { ReportsView } from './components/ReportsView';
import { WealthView } from './components/WealthView';
import { DocumentsView } from './components/DocumentsView';
import { IntelligenceView } from './components/IntelligenceView';
import { SettingsView } from './components/SettingsView';
import { InspectorPanel } from './components/InspectorPanel';
import { QuickAddModal } from './components/QuickAddModal';
import { CommandSearchModal } from './components/CommandSearchModal';

export default function App() {
  const [surface, setSurface] = useState('landing');
  const [checkingSession, setCheckingSession] = useState(Boolean(getToken()));
  const [activeTab, setActiveTab] = useState('overview');
  const [activePairFilter, setActivePairFilter] = useState('all');
  const [privacyMode, setPrivacyMode] = useState(false);

  const [user, setUser] = useState(null);
  const [pairs, setPairs] = useState(DEFAULT_PAIRS);
  const [accounts, setAccounts] = useState([]);
  const [vaultItems, setVaultItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [report, setReport] = useState(null);
  const [investments, setInvestments] = useState([]);
  const [liabilities, setLiabilities] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [intelligence, setIntelligence] = useState(null);
  const [summary, setSummary] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const [inspectSelection, setInspectSelection] = useState(null);
  const [quickAddTab, setQuickAddTab] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  const refreshAll = async (pairFilter = activePairFilter) => {
    const [data, sum, bdgs, subs, cal, notifs, rep, invs, liabs, docs, intel] = await Promise.all([
      api.getWorkspace(),
      api.getDashboardSummary(pairFilter),
      api.getBudgets(),
      api.getSubscriptions(),
      api.getCalendar(),
      api.getNotifications(),
      api.getReportsSummary(),
      api.getInvestments(),
      api.getLiabilities(),
      api.getDocuments(),
      api.getIntelligenceOverview(),
    ]);
    setUser(data.user);
    setPairs(data.pairs.length ? data.pairs : DEFAULT_PAIRS);
    setAccounts(data.accounts || []);
    setVaultItems(data.vaultItems || []);
    setTransactions(data.transactions || []);
    setGoals(data.goals || []);
    setBudgets(bdgs || []);
    setSubscriptions(subs || []);
    setCalendarEvents(cal || []);
    setNotifications(notifs || []);
    setReport(rep);
    setInvestments(invs || []);
    setLiabilities(liabs || []);
    setDocuments(docs || []);
    setIntelligence(intel);
    setSummary(sum);
    if (!data.user.onboardingCompleted) {
      setShowOnboarding(true);
    }
    setSurface('app');
  };

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let cancelled = false;
    Promise.all([
      api.getWorkspace(),
      api.getDashboardSummary('all'),
      api.getBudgets(),
      api.getSubscriptions(),
      api.getCalendar(),
      api.getNotifications(),
      api.getReportsSummary(),
      api.getInvestments(),
      api.getLiabilities(),
      api.getDocuments(),
      api.getIntelligenceOverview(),
    ])
      .then(([data, sum, bdgs, subs, cal, notifs, rep, invs, liabs, docs, intel]) => {
        if (cancelled) return;
        setUser(data.user);
        setPairs(data.pairs.length ? data.pairs : DEFAULT_PAIRS);
        setAccounts(data.accounts || []);
        setVaultItems(data.vaultItems || []);
        setTransactions(data.transactions || []);
        setGoals(data.goals || []);
        setBudgets(bdgs || []);
        setSubscriptions(subs || []);
        setCalendarEvents(cal || []);
        setNotifications(notifs || []);
        setReport(rep);
        setInvestments(invs || []);
        setLiabilities(liabs || []);
        setDocuments(docs || []);
        setIntelligence(intel);
        setSummary(sum);
        if (!data.user.onboardingCompleted) {
          setShowOnboarding(true);
        }
        setSurface('app');
      })
      .catch(() => {
        if (cancelled) return;
        clearToken();
        setUser(null);
        setSurface('landing');
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user || surface !== 'app') return;
    api
      .getDashboardSummary(activePairFilter)
      .then(setSummary)
      .catch(() => {});
  }, [activePairFilter, user, surface]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (user && surface === 'app') setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [surface, user]);

  useEffect(() => {
    return initNativeShell(() => {
      if (searchOpen) {
        setSearchOpen(false);
        return true;
      }
      if (quickAddTab) {
        setQuickAddTab(null);
        return true;
      }
      if (inspectSelection) {
        setInspectSelection(null);
        return true;
      }
      if (notifOpen) {
        setNotifOpen(false);
        return true;
      }
      return false;
    });
  }, [searchOpen, quickAddTab, inspectSelection, notifOpen]);

  const filteredVault =
    activePairFilter === 'all'
      ? vaultItems
      : vaultItems.filter((v) => v.pairId === activePairFilter);

  const filteredTx =
    activePairFilter === 'all'
      ? transactions
      : transactions.filter((t) => t.pairId === activePairFilter);

  const handleCopy = (e, val, key) => {
    e.stopPropagation();
    if (!val) return;
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  const handleCreateAccount = async (payload) => {
    await api.createAccount(payload);
    await refreshAll();
  };

  const handleToggleAccountArchive = async (id, nextStatus) => {
    await api.updateAccount(id, { status: nextStatus });
    await refreshAll();
  };

  const handleDeleteAccount = async (id) => {
    await api.deleteAccount(id);
    await refreshAll();
  };

  const handleAddTransaction = async (newTx) => {
    await api.createTransaction(newTx);
    await refreshAll();
  };

  const handleImportCSV = async (items) => {
    await api.importTransactions(items);
    await refreshAll();
  };

  const handleAddVault = async (newItem) => {
    await api.createVault(newItem);
    await refreshAll();
  };

  const handleToggleVaultArchive = async (id, isArchived) => {
    await api.updateVault(id, { isArchived });
    await refreshAll();
  };

  const handleUpdateVaultItem = async (id, payload) => {
    const updated = await api.updateVault(id, payload);
    setInspectSelection((prev) => (prev?.kind === 'vault' ? { kind: 'vault', data: updated } : prev));
    await refreshAll();
  };

  const handleAddGoal = async (newGoal) => {
    await api.createGoal(newGoal);
    await refreshAll();
  };

  const handleDeleteItem = async (kind, id) => {
    if (kind === 'vault') {
      await api.deleteVault(id);
    } else {
      await api.deleteTransaction(id);
    }
    setInspectSelection(null);
    await refreshAll();
  };

  const handleContributeGoal = async (goalId, amount) => {
    await api.contributeGoal(goalId, amount);
    await refreshAll();
  };

  const handleCreateBudget = async (payload) => {
    await api.createBudget(payload);
    await refreshAll();
  };

  const handleDeleteBudget = async (id) => {
    await api.deleteBudget(id);
    await refreshAll();
  };

  const handleCreateSubscription = async (payload) => {
    await api.createSubscription(payload);
    await refreshAll();
  };

  const handleRecordSubPayment = async (id) => {
    await api.recordSubscriptionPayment(id);
    await refreshAll();
  };

  const handleUpdateSubscription = async (id, payload) => {
    await api.updateSubscription(id, payload);
    await refreshAll();
  };

  const handleDeleteSubscription = async (id) => {
    await api.deleteSubscription(id);
    await refreshAll();
  };

  const handleCreateInvestment = async (payload) => {
    await api.createInvestment(payload);
    await refreshAll();
  };

  const handleDeleteInvestment = async (id) => {
    await api.deleteInvestment(id);
    await refreshAll();
  };

  const handleCreateLiability = async (payload) => {
    await api.createLiability(payload);
    await refreshAll();
  };

  const handleDeleteLiability = async (id) => {
    await api.deleteLiability(id);
    await refreshAll();
  };

  const handleUploadDocument = async (fd) => {
    await api.uploadDocument(fd);
    await refreshAll();
  };

  const handleDownloadDocument = async (id, filename) => {
    await api.downloadDocument(id, filename);
  };

  const handleDeleteDocument = async (id) => {
    await api.deleteDocument(id);
    await refreshAll();
  };

  const handleUpdatePairs = async (updatedPairs) => {
    const saved = await api.updatePairs(updatedPairs);
    setPairs(saved);
  };

  const handleCompleteOnboarding = async (payload) => {
    await api.completeOnboarding(payload);
    setShowOnboarding(false);
    await refreshAll();
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      /* ignore */
    }
    clearToken();
    setUser(null);
    setPairs(DEFAULT_PAIRS);
    setAccounts([]);
    setVaultItems([]);
    setTransactions([]);
    setGoals([]);
    setBudgets([]);
    setSubscriptions([]);
    setCalendarEvents([]);
    setNotifications([]);
    setReport(null);
    setInvestments([]);
    setLiabilities([]);
    setDocuments([]);
    setIntelligence(null);
    setSummary(null);
    setInspectSelection(null);
    setActiveTab('overview');
    setSurface('landing');
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] text-xs font-medium text-[#64748B]">
        Verifying session...
      </div>
    );
  }

  if (surface === 'login' || surface === 'signup' || surface === 'forgot') {
    return (
      <AuthView
        mode={surface}
        onSwitchMode={(mode) => setSurface(mode)}
        onBackPublic={() => setSurface('landing')}
        onAuthSuccess={async () => {
          await refreshAll('all');
        }}
      />
    );
  }

  if (!user || surface === 'landing') {
    return <LandingPage onOpenAuth={(mode) => setSurface(mode)} />;
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'accounts', label: 'Accounts', icon: Landmark },
    { id: 'vault', label: 'Vault', icon: ShieldCheck },
    { id: 'ledger', label: 'Ledger', icon: ReceiptText },
    { id: 'budgets', label: 'Budgets', icon: PiggyBank },
    { id: 'subscriptions', label: 'Subs', icon: Repeat },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'wealth', label: 'Wealth', icon: TrendingUp },
    { id: 'documents', label: 'Docs', icon: FileText },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'insights', label: 'Insights', icon: Sparkles },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] font-display text-xs font-bold text-white">
                N
              </div>
              <span className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
                Nivora
              </span>
            </div>

            <nav className="hidden items-center gap-0.5 overflow-x-auto md:flex">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`shrink-0 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#64748B] hover:border-[#0F172A] hover:text-[#0F172A] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Recall</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                title="Notifications"
                className="relative inline-flex items-center justify-center rounded-full border border-[#E2E8F0] bg-white p-1.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <Bell className="h-3.5 w-3.5" />
                {notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-600" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-[#E2E8F0] bg-white p-3">
                  <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      Alerts ({notifications.length})
                    </span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="mt-2 max-h-60 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#64748B]">All clear</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                          <p className="text-xs font-semibold text-[#0F172A]">{n.title}</p>
                          <p className="text-[11px] text-[#64748B]">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setPrivacyMode(!privacyMode)}
              title={privacyMode ? 'Show sensitive values' : 'Mask sensitive values'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs cursor-pointer ${
                privacyMode
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {privacyMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F1F5F9] font-mono-num text-xs font-semibold text-[#0F172A] hover:bg-[#E2E8F0] md:hidden cursor-pointer"
            >
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:hidden">
          {[
            { id: 'all', label: `All (${vaultItems.length})` },
            { id: 'legal', label: 'Legal Pair' },
            { id: 'casual', label: 'Casual Pair' },
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => setActivePairFilter(pill.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                activePairFilter === pill.id
                  ? pill.id === 'legal'
                    ? 'bg-emerald-700 text-white'
                    : pill.id === 'casual'
                    ? 'bg-amber-600 text-white'
                    : 'bg-[#0F172A] text-white'
                  : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E2E8F0] bg-white p-4 lg:flex 2xl:w-72">
          <div className="space-y-3">
            <span className="px-1 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              Identity Switchboard
            </span>

            <button
              onClick={() => setActivePairFilter('all')}
              className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                activePairFilter === 'all'
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>All Identities</span>
                <span className="font-mono-num text-[11px]">{vaultItems.length}</span>
              </div>
              <p
                className={`mt-0.5 text-[11px] ${
                  activePairFilter === 'all' ? 'text-slate-300' : 'text-[#64748B]'
                }`}
              >
                Unified accounts &amp; cashflow
              </p>
            </button>

            {pairs.map((pair) => {
              const isSelected = activePairFilter === pair.id;
              const isLegal = pair.id === 'legal';
              const count = vaultItems.filter((v) => v.pairId === pair.id && !v.isArchived).length;
              return (
                <div
                  key={pair.id}
                  onClick={() => setActivePairFilter(pair.id)}
                  className={`rounded-xl p-3.5 transition-all cursor-pointer ${
                    isLegal ? 'card-legal-satin' : 'card-casual-satin'
                  } ${
                    isSelected
                      ? isLegal
                        ? 'ring-2 ring-emerald-600'
                        : 'ring-2 ring-amber-600'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                    <span>{pair.shortLabel}</span>
                    <span className="font-mono-num text-[11px] text-[#475569]">{count}</span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-1">
                    <span className="truncate font-mono-num text-[11px] font-medium text-[#0F172A]">
                      {pair.email
                        ? privacyMode
                          ? '••••@••••'
                          : pair.email
                        : 'Not configured'}
                    </span>
                    {pair.email && (
                      <button
                        onClick={(e) => handleCopy(e, pair.email, `${pair.id}-e`)}
                        className="shrink-0 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      >
                        {copiedKey === `${pair.id}-e` ? (
                          <Check className="h-3 w-3 text-emerald-700" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    )}
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-1">
                    <span className="font-mono-num text-[11px] text-[#475569]">
                      {pair.phone
                        ? privacyMode
                          ? '+91 ••••• •••••'
                          : pair.phone
                        : 'Add in Settings'}
                    </span>
                    {pair.phone && (
                      <button
                        onClick={(e) => handleCopy(e, pair.phone, `${pair.id}-p`)}
                        className="shrink-0 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      >
                        {copiedKey === `${pair.id}-p` ? (
                          <Check className="h-3 w-3 text-emerald-700" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="border-t border-[#F1F5F9] pt-3 text-[11px] text-[#64748B]">
            Click a wallet card above to isolate the workspace.
          </p>
        </aside>

        <main className="flex-1 overflow-y-auto p-4 pb-24 sm:p-6 md:pb-8 2xl:p-10">
          <div className="mx-auto max-w-5xl 2xl:max-w-7xl">
            {activeTab === 'overview' && (
              <DashboardView
                user={user}
                pairs={pairs}
                summary={summary}
                activePairFilter={activePairFilter}
                vaultItems={filteredVault}
                transactions={filteredTx}
                goals={goals}
                privacyMode={privacyMode}
                onNavigate={setActiveTab}
                onSelectInspect={setInspectSelection}
                onOpenQuickAdd={(tab) => setQuickAddTab(tab)}
              />
            )}
            {activeTab === 'accounts' && (
              <AccountsView
                accounts={
                  activePairFilter === 'all'
                    ? accounts
                    : accounts.filter((a) => a.pairId === activePairFilter)
                }
                privacyMode={privacyMode}
                onCreateAccount={handleCreateAccount}
                onToggleArchive={handleToggleAccountArchive}
                onDeleteAccount={handleDeleteAccount}
              />
            )}
            {activeTab === 'vault' && (
              <VaultView
                pairs={pairs}
                vaultItems={filteredVault}
                privacyMode={privacyMode}
                onSelectInspect={setInspectSelection}
                onOpenQuickAdd={(tab) => setQuickAddTab(tab)}
                onToggleArchive={handleToggleVaultArchive}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'ledger' && (
              <LedgerView
                transactions={filteredTx}
                vaultItems={vaultItems}
                privacyMode={privacyMode}
                onSelectInspect={setInspectSelection}
                onOpenQuickAdd={(tab) => setQuickAddTab(tab)}
                onImportCSV={handleImportCSV}
              />
            )}
            {activeTab === 'budgets' && (
              <BudgetsView
                budgets={
                  activePairFilter === 'all'
                    ? budgets
                    : budgets.filter((b) => b.pairId === 'all' || b.pairId === activePairFilter)
                }
                privacyMode={privacyMode}
                onCreateBudget={handleCreateBudget}
                onDeleteBudget={handleDeleteBudget}
              />
            )}
            {activeTab === 'subscriptions' && (
              <SubscriptionsView
                subscriptions={
                  activePairFilter === 'all'
                    ? subscriptions
                    : subscriptions.filter((s) => s.pairId === activePairFilter)
                }
                accounts={accounts}
                privacyMode={privacyMode}
                onCreateSubscription={handleCreateSubscription}
                onRecordPayment={handleRecordSubPayment}
                onUpdateSubscription={handleUpdateSubscription}
                onDeleteSubscription={handleDeleteSubscription}
              />
            )}
            {activeTab === 'goals' && (
              <GoalsView
                goals={goals}
                privacyMode={privacyMode}
                onContribute={handleContributeGoal}
                onAddGoal={handleAddGoal}
              />
            )}
            {activeTab === 'wealth' && (
              <WealthView
                investments={
                  activePairFilter === 'all'
                    ? investments
                    : investments.filter((i) => i.pairId === activePairFilter)
                }
                liabilities={
                  activePairFilter === 'all'
                    ? liabilities
                    : liabilities.filter((l) => l.pairId === activePairFilter)
                }
                privacyMode={privacyMode}
                onCreateInvestment={handleCreateInvestment}
                onDeleteInvestment={handleDeleteInvestment}
                onCreateLiability={handleCreateLiability}
                onDeleteLiability={handleDeleteLiability}
              />
            )}
            {activeTab === 'documents' && (
              <DocumentsView
                documents={
                  activePairFilter === 'all'
                    ? documents
                    : documents.filter((d) => d.pairId === activePairFilter)
                }
                onUpload={handleUploadDocument}
                onDownload={handleDownloadDocument}
                onDelete={handleDeleteDocument}
              />
            )}
            {activeTab === 'reports' && (
              <ReportsView
                report={report}
                calendarEvents={calendarEvents}
                privacyMode={privacyMode}
              />
            )}
            {activeTab === 'insights' && (
              <IntelligenceView intelligence={intelligence} privacyMode={privacyMode} />
            )}
            {activeTab === 'settings' && (
              <SettingsView
                user={user}
                pairs={pairs}
                vaultItems={vaultItems}
                transactions={transactions}
                goals={goals}
                onUpdatePairs={handleUpdatePairs}
                onLogout={handleLogout}
              />
            )}
          </div>
        </main>

        <InspectorPanel
          selection={inspectSelection}
          pairs={pairs}
          vaultItems={vaultItems}
          privacyMode={privacyMode}
          onClose={() => setInspectSelection(null)}
          onUpdateVault={handleUpdateVaultItem}
          onDeleteItem={handleDeleteItem}
        />
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#E2E8F0] bg-white px-2 py-2 md:hidden">
        {navItems.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium cursor-pointer ${
                active ? 'text-[#0F172A]' : 'text-[#94A3B8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}

        <button
          onClick={() => setQuickAddTab('transaction')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F172A] text-white cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>

        {[navItems[2], navItems[7]].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium cursor-pointer ${
                active ? 'text-[#0F172A]' : 'text-[#94A3B8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {showOnboarding && (
        <OnboardingModal
          pairs={pairs}
          onComplete={handleCompleteOnboarding}
          onSkip={() => setShowOnboarding(false)}
        />
      )}

      {quickAddTab && (
        <QuickAddModal
          initialTab={quickAddTab}
          accounts={accounts}
          onClose={() => setQuickAddTab(null)}
          onAddTransaction={handleAddTransaction}
          onAddVault={handleAddVault}
        />
      )}

      {searchOpen && (
        <CommandSearchModal
          pairs={pairs}
          vaultItems={vaultItems}
          transactions={transactions}
          onClose={() => setSearchOpen(false)}
          onNavigate={(tab) => setActiveTab(tab)}
          onSelectPair={(pairId) => setActivePairFilter(pairId)}
          onOpenQuickAdd={(tab) => setQuickAddTab(tab)}
        />
      )}
    </div>
  );
}
