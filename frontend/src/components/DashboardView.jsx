import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatINR } from '../utils/formatters';
import { PairBadge } from './PairBadge';

export function DashboardView({
  user,
  pairs,
  summary,
  activePairFilter,
  vaultItems,
  transactions,
  goals,
  privacyMode,
  onNavigate,
  onSelectInspect,
  onOpenQuickAdd,
}) {
  const [dismissPairBanner, setDismissPairBanner] = React.useState(false);
  const pairsUnconfigured = pairs.every((p) => !p.email && !p.phone);
  const mask = (val) => (privacyMode ? '••••••' : val);

  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpense = summary?.totalExpenses ?? 0;
  const totalSaved = summary?.totalSavings ?? 0;
  const netBalance = summary?.netCashflow ?? 0;
  const netWorth = summary?.netWorth ?? 0;
  const monthlySeries = summary?.monthlySeries ?? [];

  const totalGoalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalGoalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
  const goalPct =
    totalGoalTarget > 0 ? Math.min(100, Math.round((totalGoalSaved / totalGoalTarget) * 100)) : 0;

  return (
    <div className="space-y-5 sm:space-y-6 2xl:space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700 2xl:text-xs">
            Workspace // {activePairFilter === 'all' ? 'Unified View' : `${activePairFilter} Isolated`}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl 2xl:text-4xl">
            Welcome, {user?.name || 'User'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenQuickAdd('transaction')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Log Transaction
          </button>
          <button
            onClick={() => onOpenQuickAdd('vault')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Save Account
          </button>
        </div>
      </div>

      {pairsUnconfigured && !dismissPairBanner && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Optional: Set up your Legal &amp; Casual Identity Pairs
            </p>
            <p className="text-xs text-[#475569]">
              Pair your formal email + phone separately from your personal/promo apps anytime in Settings.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setDismissPairBanner(true)}
              className="rounded-full px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              Skip for now
            </button>
            <button
              onClick={() => onNavigate('settings')}
              className="rounded-full bg-[#0F172A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Configure Pairs
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12 2xl:gap-6">
        <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 md:col-span-1 lg:col-span-4 2xl:p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">Net Cashflow</span>
              <span className="font-mono-num text-[11px] font-medium text-[#475569]">
                Net Worth: {mask(formatINR(netWorth))}
              </span>
            </div>
            <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              {mask(formatINR(netBalance))}
            </p>
            <p className="mt-1.5 text-xs font-medium text-emerald-700">
              {mask(formatINR(totalSaved))} allocated to savings &amp; debt
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#F1F5F9] pt-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <span className="flex items-center gap-1 text-[11px] text-[#64748B]">
                <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600" /> Income
              </span>
              <p className="mt-1 font-mono-num text-sm font-semibold text-[#0F172A]">
                {mask(formatINR(totalIncome))}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <span className="flex items-center gap-1 text-[11px] text-[#64748B]">
                <ArrowUpRight className="h-3.5 w-3.5 text-amber-600" /> Expenses
              </span>
              <p className="mt-1 font-mono-num text-sm font-semibold text-[#0F172A]">
                {mask(formatINR(totalExpense))}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 md:col-span-1 lg:col-span-5 2xl:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">Income vs. Expenses</h2>
              <p className="text-xs text-[#64748B]">Calculated from authoritative ledger</p>
            </div>
          </div>

          <div className="mt-3 h-36 w-full">
            {monthlySeries.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] text-xs text-[#64748B]">
                Log transactions to view monthly cashflow chart
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySeries}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    formatter={(val) => (privacyMode ? '••••••' : formatINR(val))}
                    contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }}
                  />
                  <Bar dataKey="income" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" fill="#D97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 md:col-span-2 lg:col-span-3 2xl:p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Savings Targets</span>
            <Target className="h-4 w-4 text-emerald-700" />
          </div>

          <div className="my-3 flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0">
              <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="7"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  strokeDashoffset={`${2 * Math.PI * 32 * (1 - goalPct / 100)}`}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono-num text-sm font-bold text-[#0F172A]">
                {goalPct}%
              </span>
            </div>
            <div>
              <p className="font-mono-num text-base font-semibold text-[#0F172A]">
                {mask(formatINR(totalGoalSaved))}
              </p>
              <p className="font-mono-num text-[11px] text-[#64748B]">
                of {formatINR(totalGoalTarget)}
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('goals')}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            Manage Goals →
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 2xl:gap-6">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5 2xl:p-6">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">Priority Identity Records</h2>
            <button
              onClick={() => onNavigate('vault')}
              className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
            >
              All ({vaultItems.length})
            </button>
          </div>
          <div className="mt-2 divide-y divide-[#F1F5F9]">
            {vaultItems.slice(0, 4).map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectInspect({ kind: 'vault', data: item })}
                className="flex w-full items-center justify-between rounded-lg px-1 py-3 text-left transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {item.pairId === 'legal' ? (
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    )}
                    <span className="truncate text-sm font-medium text-[#0F172A]">
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate pl-5 font-mono-num text-[11px] text-[#64748B]">
                    {privacyMode ? '••••••••••••' : item.identifierHint}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              </button>
            ))}
            {vaultItems.length === 0 && (
              <div className="py-8 text-center">
                <p className="text-xs text-[#64748B]">No accounts or documents saved yet.</p>
                <button
                  onClick={() => onOpenQuickAdd('vault')}
                  className="mt-2 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  + Save your first record
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7 2xl:p-6">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">Recent Transactions</h2>
            <button
              onClick={() => onNavigate('ledger')}
              className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
            >
              Full Ledger →
            </button>
          </div>
          <div className="mt-2 divide-y divide-[#F1F5F9]">
            {transactions.slice(0, 4).map((tx) => (
              <button
                key={tx.id}
                onClick={() => onSelectInspect({ kind: 'tx', data: tx })}
                className="flex w-full items-center justify-between gap-4 rounded-lg px-1 py-3 text-left transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-[#0F172A]">{tx.title}</span>
                    <PairBadge pairId={tx.pairId} size="xs" />
                  </div>
                  <p className="mt-0.5 font-mono-num text-[11px] text-[#64748B]">
                    {tx.date} · {tx.category} · {tx.type}
                  </p>
                </div>
                <span
                  className={`shrink-0 font-mono-num text-sm font-semibold ${
                    tx.type === 'income' || tx.type === 'refund'
                      ? 'text-emerald-700'
                      : tx.type === 'transfer'
                      ? 'text-[#64748B]'
                      : tx.type === 'savings'
                      ? 'text-teal-700'
                      : 'text-[#0F172A]'
                  }`}
                >
                  {tx.type === 'income' || tx.type === 'refund' ? '+' : tx.type === 'transfer' ? '⇄ ' : '-'}
                  {mask(formatINR(tx.amount))}
                </span>
              </button>
            ))}
            {transactions.length === 0 && (
              <div className="py-8 text-center">
                <p className="text-xs text-[#64748B]">No transactions recorded yet.</p>
                <button
                  onClick={() => onOpenQuickAdd('transaction')}
                  className="mt-2 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  + Log your first entry
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
