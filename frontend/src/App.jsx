import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Smartphone,
  Monitor,
  Globe,
  Copy,
  Check,
  Eye,
  EyeOff,
  LayoutGrid,
  ShieldCheck,
  ReceiptText,
  Target,
} from 'lucide-react';
import {
  INITIAL_PAIRS,
  INITIAL_VAULT_ITEMS,
  INITIAL_TRANSACTIONS,
  INITIAL_GOALS,
} from './data/mockData';
import { LandingPage } from './components/LandingPage';
import { DashboardView } from './components/DashboardView';
import { VaultView } from './components/VaultView';
import { LedgerView } from './components/LedgerView';
import { GoalsView } from './components/GoalsView';
import { InspectorPanel } from './components/InspectorPanel';
import { QuickAddModal } from './components/QuickAddModal';
import { CommandSearchModal } from './components/CommandSearchModal';

export default function App() {
  const [surface, setSurface] = useState('landing');
  const [activeTab, setActiveTab] = useState('overview');
  const [activePairFilter, setActivePairFilter] = useState('all');
  const [mobilePreview, setMobilePreview] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);

  const [pairs] = useState(INITIAL_PAIRS);
  const [vaultItems, setVaultItems] = useState(INITIAL_VAULT_ITEMS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [goals, setGoals] = useState(INITIAL_GOALS);

  const [inspectSelection, setInspectSelection] = useState(null);
  const [quickAddTab, setQuickAddTab] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (surface === 'app') setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [surface]);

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
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  const handleAddTransaction = (newTx) => {
    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleAddVault = (newItem) => {
    setVaultItems((prev) => [newItem, ...prev]);
  };

  const handleContributeGoal = (goalId, amount) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, savedAmount: Math.min(g.targetAmount, g.savedAmount + amount) }
          : g
      )
    );
    setTransactions((prev) => [
      {
        id: `t-${Date.now()}`,
        title: `Milestone Contribution`,
        type: 'savings',
        amount,
        category: 'Goal Transfer',
        pairId: 'legal',
        date: new Date().toISOString().slice(0, 10),
        vaultId: 'v1',
      },
      ...prev,
    ]);
  };

  if (surface === 'landing') {
    return <LandingPage onEnterApp={() => setSurface('app')} />;
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'vault', label: 'Vault', icon: ShieldCheck },
    { id: 'ledger', label: 'Ledger', icon: ReceiptText },
    { id: 'goals', label: 'Goals', icon: Target },
  ];

  return (
    <div
      className={`flex min-h-screen flex-col bg-[#F8F9FA] text-[#0F172A] ${
        mobilePreview
          ? 'mx-auto my-6 h-[780px] min-h-0 max-w-[390px] overflow-hidden rounded-[2.25rem] border-4 border-[#0F172A]'
          : ''
      }`}
    >
      <header className="border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] font-display text-xs font-bold text-white">
                N
              </div>
              <span className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
                Nivora
              </span>
            </div>

            {!mobilePreview && (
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
            )}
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
              onClick={() => setMobilePreview(!mobilePreview)}
              title="Toggle Android Frame"
              className="hidden items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs text-[#64748B] hover:text-[#0F172A] md:inline-flex cursor-pointer"
            >
              {mobilePreview ? (
                <Monitor className="h-3.5 w-3.5" />
              ) : (
                <Smartphone className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              onClick={() => setSurface('landing')}
              title="Public Website"
              className="rounded-full border border-[#E2E8F0] bg-white p-1.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {!mobilePreview && (
          <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E2E8F0] bg-white p-4 lg:flex">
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
                        {privacyMode ? '••••@gmail.com' : pair.email}
                      </span>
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
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-1">
                      <span className="font-mono-num text-[11px] text-[#475569]">
                        {privacyMode ? '+91 ••••• •••••' : pair.phone}
                      </span>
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
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="border-t border-[#F1F5F9] pt-3 text-[11px] text-[#64748B]">
              Click a wallet card above to isolate the workspace.
            </p>
          </aside>
        )}

        <main className="flex-1 overflow-y-auto p-4 pb-24 sm:p-6 md:pb-8">
          <div className="mx-auto max-w-5xl">
            {activeTab === 'overview' && (
              <DashboardView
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
              />
            )}
          </div>
        </main>

        {!mobilePreview && (
          <InspectorPanel
            selection={inspectSelection}
            pairs={pairs}
            vaultItems={vaultItems}
            privacyMode={privacyMode}
            onClose={() => setInspectSelection(null)}
          />
        )}
      </div>

      <nav
        className={`items-center justify-around border-t border-[#E2E8F0] bg-white px-2 py-2 ${
          mobilePreview ? 'flex' : 'fixed inset-x-0 bottom-0 z-30 flex md:hidden'
        }`}
      >
        {navItems.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium cursor-pointer ${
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

        {navItems.slice(2).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium cursor-pointer ${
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
