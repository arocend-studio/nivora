import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { formatINR } from '../data/mockData';
import { PairBadge } from './PairBadge';

const MONTHLY_FLOW = [
  { month: 'Aug', inc: 68000, exp: 32000 },
  { month: 'Sep', inc: 75000, exp: 28000 },
  { month: 'Oct', inc: 82000, exp: 35000 },
  { month: 'Nov', inc: 94000, exp: 29000 },
  { month: 'Dec', inc: 110000, exp: 11649 },
];

export function DashboardView({
  activePairFilter,
  vaultItems,
  transactions,
  goals,
  privacyMode,
  onNavigate,
  onSelectInspect,
  onOpenQuickAdd,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(4);

  const mask = (val) => (privacyMode ? '••••••' : val);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSaved = transactions
    .filter((t) => t.type === 'savings')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;
  const totalGoalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalGoalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
  const goalPct =
    totalGoalTarget > 0 ? Math.min(100, Math.round((totalGoalSaved / totalGoalTarget) * 100)) : 0;

  const maxVal = 120000;
  const ptsInc = MONTHLY_FLOW.map((m, i) => [
    20 + i * 90,
    115 - Math.round((m.inc / maxVal) * 95),
  ]);
  const ptsExp = MONTHLY_FLOW.map((m, i) => [
    20 + i * 90,
    115 - Math.round((m.exp / maxVal) * 95),
  ]);

  const toPath = (pts) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');

  const areaInc = `${toPath(ptsInc)} L ${ptsInc[ptsInc.length - 1][0]} 120 L ${ptsInc[0][0]} 120 Z`;
  const hovered = MONTHLY_FLOW[hoveredIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Workspace // {activePairFilter === 'all' ? 'Unified View' : `${activePairFilter} Isolated`}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0F172A]">
            Welcome back, Dipak
          </h1>
        </div>
        <div className="flex items-center gap-2">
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

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4">
          <div>
            <span className="text-xs font-medium text-[#64748B]">Net Monthly Cashflow</span>
            <p className="mt-2 font-display text-4xl font-bold tracking-tight text-[#0F172A]">
              {mask(formatINR(netBalance))}
            </p>
            <p className="mt-1.5 text-xs font-medium text-emerald-700">
              {mask(formatINR(totalSaved))} allocated to debt &amp; goals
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

        <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">Cashflow Pulse</h2>
              <p className="text-xs text-[#64748B]">Hover any month to inspect</p>
            </div>
            <div className="text-right">
              <span className="font-mono-num text-xs font-semibold text-emerald-700">
                {hovered.month}: +{mask(formatINR(hovered.inc))}
              </span>
              <p className="font-mono-num text-[11px] text-amber-600">
                Out: -{mask(formatINR(hovered.exp))}
              </p>
            </div>
          </div>

          <div className="mt-3">
            <svg viewBox="0 0 400 130" className="h-32 w-full overflow-visible">
              <defs>
                <linearGradient id="incGradLight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <path d={areaInc} fill="url(#incGradLight)" />
              <path
                d={toPath(ptsInc)}
                fill="none"
                stroke="#059669"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d={toPath(ptsExp)}
                fill="none"
                stroke="#D97706"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />

              {MONTHLY_FLOW.map((m, i) => {
                const [x, yInc] = ptsInc[i];
                const isActive = hoveredIdx === i;
                return (
                  <g
                    key={m.month}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(i)}
                  >
                    <rect x={x - 30} y={0} width={60} height={130} fill="transparent" />
                    {isActive && (
                      <line
                        x1={x}
                        y1={10}
                        x2={x}
                        y2={120}
                        stroke="#CBD5E1"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      cx={x}
                      cy={yInc}
                      r={isActive ? 5 : 3}
                      fill={isActive ? '#059669' : '#FFFFFF'}
                      stroke="#059669"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
            <div className="flex justify-between px-2 font-mono-num text-[10px] text-[#64748B]">
              {MONTHLY_FLOW.map((m, i) => (
                <span
                  key={m.month}
                  onMouseEnter={() => setHoveredIdx(i)}
                  className={`cursor-pointer ${
                    hoveredIdx === i ? 'text-[#0F172A] font-semibold' : ''
                  }`}
                >
                  {m.month}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">300K Target</span>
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
            Manage Milestones →
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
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
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7">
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
                    {tx.date} · {tx.category}
                  </p>
                </div>
                <span
                  className={`shrink-0 font-mono-num text-sm font-semibold ${
                    tx.type === 'income'
                      ? 'text-emerald-700'
                      : tx.type === 'savings'
                      ? 'text-teal-700'
                      : 'text-[#0F172A]'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {mask(formatINR(tx.amount))}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
