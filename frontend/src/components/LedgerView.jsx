import React, { useState } from 'react';
import { Plus, Download, ChevronRight } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { PairBadge } from './PairBadge';

export function LedgerView({
  transactions,
  vaultItems,
  privacyMode,
  onSelectInspect,
  onOpenQuickAdd,
}) {
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = transactions.filter((t) =>
    typeFilter === 'all' ? true : t.type === typeFilter
  );

  const exportCSV = () => {
    const header = 'Date,Title,Type,Category,IdentityPair,Amount\n';
    const rows = filtered
      .map((t) => `${t.date},"${t.title}",${t.type},${t.category},${t.pairId},${t.amount}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nivora-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Cashflow Stream
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Ledger
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => onOpenQuickAdd('transaction')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Entry
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: 'All Entries' },
          { id: 'income', label: 'Income' },
          { id: 'expense', label: 'Expenses' },
          { id: 'savings', label: 'Savings / Debt' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setTypeFilter(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              typeFilter === tab.id
                ? 'bg-[#0F172A] text-white'
                : 'border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No ledger entries yet</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Record your income, expenses, or savings transfers to track your cashflow.
          </p>
          <button
            onClick={() => onOpenQuickAdd('transaction')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Log First Entry
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#F1F5F9] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          {filtered.map((tx) => {
            const linkedAccount = vaultItems.find((v) => v.id === tx.vaultId);
            return (
              <button
                key={tx.id}
                onClick={() => onSelectInspect({ kind: 'tx', data: tx })}
                className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-[#F8FAFC] sm:px-5 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-[#0F172A]">{tx.title}</span>
                    <PairBadge pairId={tx.pairId} size="xs" />
                  </div>
                  <p className="mt-1 font-mono-num text-[11px] text-[#64748B]">
                    {tx.date} · {tx.category}
                    {linkedAccount ? ` · ${linkedAccount.title}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                  <span
                    className={`font-mono-num text-sm font-semibold ${
                      tx.type === 'income'
                        ? 'text-emerald-700'
                        : tx.type === 'savings'
                        ? 'text-teal-700'
                        : 'text-[#0F172A]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {privacyMode ? '••••••' : formatINR(tx.amount)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#94A3B8]" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
