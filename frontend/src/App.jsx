import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Copy,
  Check,
  Eye,
  EyeOff,
  LayoutGrid,
  ShieldCheck,
  ReceiptText,
  Target,
  Settings,
} from 'lucide-react';
import { DEFAULT_PAIRS } from './utils/formatters';
import { api, clearToken, getToken } from './utils/api';
import { LandingPage } from './components/LandingPage';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { VaultView } from './components/VaultView';
import { LedgerView } from './components/LedgerView';
import { GoalsView } from './components/GoalsView';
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
  const [vaultItems, setVaultItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);

  const [inspectSelection, setInspectSelection] = useState(null);
  const [quickAddTab, setQuickAddTab] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  const loadWorkspace = async () => {
    const data = await api.getWorkspace();
    setUser(data.user);
    setPairs(data.pairs.length ? data.pairs : DEFAULT_PAIRS);
    setVaultItems(data.vaultItems || []);
    setTransactions(data.transactions || []);
    setGoals(data.goals || []);
    setSurface('app');
  };

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let cancelled = false;
    api
      .getWorkspace()
      .then((data) => {
        if (cancelled) return;
        setUser(data.user);
        setPairs(data.pairs.length ? data.pairs : DEFAULT_PAIRS);
        setVaultItems(data.vaultItems || []);
        setTransactions(data.transactions || []);
        setGoals(data.goals || []);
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
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (user && surface === 'app') setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [surface, user]);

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

  const handleAddTransaction = async (newTx) => {
    const saved = await api.createTransaction({
      title: newTx.title,
      type: newTx.type,
      amount: newTx.amount,
      category: newTx.category,
      pairId: newTx.pairId,
      date: newTx.date,
      vaultId: newTx.vaultId,
    });
    setTransactions((prev) => [saved, ...prev]);
  };

  const handleAddVault = async (newItem) => {
    const saved = await api.createVault({
      title: newItem.title,
      category: newItem.category,
      pairId: newItem.pairId,
      importance: newItem.importance,
      identifierHint: newItem.identifierHint,
      renewalDate: newItem.renewalDate,
      linkedMonthlyCost: newItem.linkedMonthlyCost,
      notes: newItem.notes,
    });
    setVaultItems((prev) => [saved, ...prev]);
  };

  const handleAddGoal = async (newGoal) => {
    const saved = await api.createGoal({
      title: newGoal.title,
      subtitle: newGoal.subtitle,
      targetAmount: newGoal.targetAmount,
      deadline: newGoal.deadline,
      priority: newGoal.priority,
    });
    setGoals((prev) => [...prev, saved]);
  };

  const handleDeleteItem = async (kind, id) => {
    if (kind === 'vault') {
      await api.deleteVault(id);
      setVaultItems((prev) => prev.filter((v) => v.id !== id));
    } else {
      await api.deleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    }
    setInspectSelection(null);
  };

  const handleContributeGoal = async (goalId, amount) => {
    const res = await api.contributeGoal(goalId, amount);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? res.goal : g)));
    setTransactions((prev) => [res.transaction, ...prev]);
  };

  const handleUpdatePairs = async (updatedPairs) => {
    const saved = await api.updatePairs(updatedPairs);
    setPairs(saved);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      /* ignore network errors on logout */
    }
    clearToken();
    setUser(null);
    setPairs(DEFAULT_PAIRS);
    setVaultItems([]);
    setTransactions([]);
    setGoals([]);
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
          await loadWorkspace();
        }}
      />
    );
  }

  if (!user || surface === 'landing') {
    return <LandingPage onOpenAuth={(mode) => setSurface(mode)} />;
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'vault', label: 'Vault', icon: ShieldCheck },
    { id: 'ledger', label: 'Ledger', icon: ReceiptText },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] font-display text-xs font-bold text-white">
                N
              </div>
              <span className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
                Nivora
              </span>
            </div>

            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#64748B] hover:border-[#0F172A] hover:text-[#0F172A] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Recall</span>
              <kbd className="hidden rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 font-mono-num text-[10px] text-[#64748B] sm:inline">
                ^K
              </kbd>
            </button>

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
              className="hidden h-7 w-7 items-center justify-center rounded-full bg-[#F1F5F9] font-mono-num text-xs font-semibold text-[#0F172A] hover:bg-[#E2E8F0] sm:inline-flex md:hidden cursor-pointer"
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
              const count = vaultItems.filter((v) => v.pairId === pair.id).length;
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
            {activeTab === 'vault' && (
              <VaultView
                pairs={pairs}
                vaultItems={filteredVault}
                privacyMode={privacyMode}
                onSelectInspect={setInspectSelection}
                onOpenQuickAdd={(tab) => setQuickAddTab(tab)}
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
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 text-[10px] font-medium cursor-pointer ${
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

        {navItems.slice(2, 4).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 text-[10px] font-medium cursor-pointer ${
                active ? 'text-[#0F172A]' : 'text-[#94A3B8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {quickAddTab && (
        <QuickAddModal
          initialTab={quickAddTab}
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
        />
      )}
    </div>
  );
}
