import React, { useState, useEffect } from 'react';
import { Search, X, Copy, Check, ArrowRight } from 'lucide-react';
import { PairBadge } from './PairBadge';
import { formatINR } from '../utils/formatters';

export function CommandSearchModal({
  pairs,
  vaultItems,
  transactions,
  onClose,
  onNavigate,
  onSelectPair,
  onOpenQuickAdd,
}) {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();

  const commands = [
    { id: 'cmd-expense', label: 'Add Expense / Transaction', run: () => onOpenQuickAdd?.('transaction') },
    { id: 'cmd-vault-add', label: 'Add Identity Vault Record', run: () => onOpenQuickAdd?.('vault') },
    { id: 'cmd-vault', label: 'Open Identity Vault', run: () => onNavigate?.('vault') },
    { id: 'cmd-legal', label: 'Switch to Legal Pair', run: () => onSelectPair?.('legal') },
    { id: 'cmd-casual', label: 'Switch to Casual Pair', run: () => onSelectPair?.('casual') },
    { id: 'cmd-subs', label: 'Open Subscriptions & Renewals', run: () => onNavigate?.('subscriptions') },
    { id: 'cmd-reports', label: 'Open Financial Reports', run: () => onNavigate?.('reports') },
  ].filter((c) => !q || c.label.toLowerCase().includes(q));

  const matchingVault = vaultItems.filter(
    (v) =>
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q) ||
      v.identifierHint.toLowerCase().includes(q)
  );

  const matchingTx = q
    ? transactions.filter(
        (t) => t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      )
    : [];

  const handleCopy = (val, id) => {
    navigator.clipboard?.writeText(val);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#0F172A]/25 backdrop-blur-xs px-4 pt-16 sm:pt-24">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-[#0F172A]">
        <div className="flex items-center gap-3 border-b border-[#F1F5F9] px-4 py-3.5">
          <Search className="h-4 w-4 text-[#64748B]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any bank, website, document, email, or expense..."
            className="w-full bg-transparent text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {commands.length > 0 && (
            <div>
              <p className="px-2 font-mono-num text-[10px] uppercase tracking-wider text-[#94A3B8]">
                Quick Commands ({commands.length})
              </p>
              <div className="mt-1.5 grid gap-1 sm:grid-cols-2">
                {commands.map((cmd) => (
                  <button
                    key={cmd.id}
                    onClick={() => {
                      cmd.run();
                      onClose();
                    }}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <span>{cmd.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="px-2 font-mono-num text-[10px] uppercase tracking-wider text-[#94A3B8]">
              Identity Vault ({matchingVault.length})
            </p>
            <div className="mt-1.5 space-y-1">
              {matchingVault.map((item) => {
                const pair = pairs.find((p) => p.id === item.pairId);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-[#F8FAFC]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-[#0F172A]">
                          {item.title}
                        </span>
                        <PairBadge pairId={item.pairId} size="xs" />
                      </div>
                      <p className="mt-0.5 truncate font-mono-num text-xs text-[#64748B]">
                        {pair?.email} · {pair?.phone}
                      </p>
                    </div>
                    <button
                      onClick={() => handleCopy(pair?.email || '', item.id)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy Email
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
              {matchingVault.length === 0 && (
                <p className="px-3 py-2 text-xs text-[#64748B]">No matching accounts found.</p>
              )}
            </div>
          </div>

          {matchingTx.length > 0 && (
            <div>
              <p className="px-2 font-mono-num text-[10px] uppercase tracking-wider text-[#94A3B8]">
                Ledger Entries ({matchingTx.length})
              </p>
              <div className="mt-1.5 space-y-1">
                {matchingTx.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between rounded-xl px-3 py-2 hover:bg-[#F8FAFC]"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">{tx.title}</p>
                      <p className="font-mono-num text-xs text-[#64748B]">{tx.date}</p>
                    </div>
                    <span className="font-mono-num text-sm font-semibold text-emerald-700">
                      {formatINR(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
