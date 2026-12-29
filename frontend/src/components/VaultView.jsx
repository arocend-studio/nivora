import React, { useState } from 'react';
import { Copy, Check, Star, Search, Calendar, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import { PairBadge } from './PairBadge';
import { formatINR } from '../data/mockData';

export function VaultView({ pairs, vaultItems, privacyMode, onSelectInspect, onOpenQuickAdd }) {
  const [importanceFilter, setImportanceFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (e, val, key) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1300);
  };

  const filtered = vaultItems.filter((item) => {
    if (importanceFilter === 'critical' && item.importance !== 'critical') return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.identifierHint.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Identity Directory
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#0F172A]">Identity Vault</h1>
        </div>
        <button
          onClick={() => onOpenQuickAdd('vault')}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Save Account / Doc
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {pairs.map((pair) => {
          const isLegal = pair.id === 'legal';
          const count = vaultItems.filter((v) => v.pairId === pair.id).length;
          return (
            <div
              key={pair.id}
              className={`rounded-2xl p-5 ${isLegal ? 'card-legal-satin' : 'card-casual-satin'}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <PairBadge pairId={pair.id} />
                  <h2 className="mt-3 font-display text-xl font-semibold text-[#0F172A]">
                    {pair.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#475569]">{pair.description}</p>
                </div>
                {isLegal ? (
                  <ShieldCheck className="h-5 w-5 text-emerald-700" />
                ) : (
                  <Sparkles className="h-5 w-5 text-amber-700" />
                )}
              </div>

              <div className="mt-5 space-y-2 rounded-xl border border-black/5 bg-white/80 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Email</span>
                  <button
                    onClick={(e) => handleCopy(e, pair.email, `${pair.id}-e`)}
                    className="inline-flex items-center gap-1.5 font-mono-num font-medium text-[#0F172A] hover:text-emerald-700 cursor-pointer"
                  >
                    {privacyMode ? '••••••••@gmail.com' : pair.email}
                    {copiedKey === `${pair.id}-e` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#94A3B8]" />
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Mobile</span>
                  <button
                    onClick={(e) => handleCopy(e, pair.phone, `${pair.id}-p`)}
                    className="inline-flex items-center gap-1.5 font-mono-num font-medium text-[#0F172A] hover:text-emerald-700 cursor-pointer"
                  >
                    {privacyMode ? '+91 ••••• •••••' : pair.phone}
                    {copiedKey === `${pair.id}-p` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#94A3B8]" />
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between font-mono-num text-[11px] text-[#475569]">
                <span>{count} connected records</span>
                <span>{isLegal ? 'HIGH SECURITY' : 'EVERYDAY'}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              setImportanceFilter(importanceFilter === 'critical' ? 'all' : 'critical')
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              importanceFilter === 'critical'
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Star className="h-3 w-3" />
            Critical Only
          </button>
          <span className="font-mono-num text-xs text-[#64748B]">{filtered.length} items</span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-2.5 left-3.5 h-3.5 w-3.5 text-[#94A3B8]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter accounts, docs..."
            className="w-full rounded-full border border-[#E2E8F0] bg-white py-2 pr-4 pl-9 text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map((item) => {
          const linkedPair = pairs.find((p) => p.id === item.pairId);
          return (
            <button
              key={item.id}
              onClick={() => onSelectInspect({ kind: 'vault', data: item })}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left transition-colors hover:border-[#CBD5E1] cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                      {item.category}
                    </span>
                    {item.importance === 'critical' && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 border border-rose-200">
                        <Star className="h-2.5 w-2.5 fill-current" /> Critical
                      </span>
                    )}
                  </div>
                  <PairBadge pairId={item.pairId} size="xs" />
                </div>

                <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">{item.title}</h3>
                <p className="mt-1 font-mono-num text-xs text-[#64748B]">
                  {privacyMode ? '••••••••••••' : item.identifierHint}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3 text-[11px] text-[#64748B]">
                <span className="font-mono-num">
                  {privacyMode ? '••••@gmail.com' : linkedPair?.email}
                </span>
                <div className="flex items-center gap-3">
                  {item.linkedMonthlyCost > 0 && (
                    <span className="font-mono-num font-semibold text-[#0F172A]">
                      {formatINR(item.linkedMonthlyCost)}/mo
                    </span>
                  )}
                  {item.renewalDate && (
                    <span className="inline-flex items-center gap-1 font-mono-num text-amber-700">
                      <Calendar className="h-3 w-3" />
                      {item.renewalDate}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
