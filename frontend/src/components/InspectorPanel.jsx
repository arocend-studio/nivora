import React, { useState } from 'react';
import { X, Copy, Check, Calendar, Trash2 } from 'lucide-react';
import { PairBadge } from './PairBadge';
import { formatINR } from '../utils/formatters';

export function InspectorPanel({
  selection,
  pairs,
  vaultItems,
  privacyMode,
  onClose,
  onDeleteItem,
}) {
  const [copied, setCopied] = useState(null);
  if (!selection) return null;

  const isVault = selection.kind === 'vault';
  const item = selection.data;
  const pair = pairs.find((p) => p.id === item.pairId);
  const linkedVault =
    !isVault && item.vaultId ? vaultItems.find((v) => v.id === item.vaultId) : null;

  const copyText = (val, key) => {
    navigator.clipboard?.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(null), 1200);
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-[#0F172A]/25 backdrop-blur-xs lg:hidden"
      />
      <aside className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-[#E2E8F0] bg-white p-5 lg:static lg:z-auto lg:max-h-none lg:w-80 lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <span className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
            RECORD INSPECTOR
          </span>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          <div>
            <PairBadge pairId={item.pairId} />
            <h3 className="mt-2.5 font-display text-xl font-semibold text-[#0F172A]">
              {item.title}
            </h3>
            <p className="mt-1 font-mono-num text-xs text-[#64748B]">{item.category}</p>
          </div>

          {!isVault && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#64748B]">
                AMOUNT ({item.type})
              </span>
              <p className="mt-1 font-mono-num text-2xl font-semibold text-[#0F172A]">
                {item.type === 'income' ? '+' : '-'}
                {privacyMode ? '••••••' : formatINR(item.amount)}
              </p>
              <p className="mt-1 font-mono-num text-[11px] text-[#64748B]">Date: {item.date}</p>
            </div>
          )}

          {isVault && (
            <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div>
                <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#64748B]">
                  IDENTIFIER / HINT
                </span>
                <p className="mt-0.5 font-mono-num text-xs font-medium text-[#0F172A]">
                  {privacyMode ? '••••••••••••' : item.identifierHint}
                </p>
              </div>
              {item.notes && (
                <div>
                  <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#64748B]">
                    NOTES
                  </span>
                  <p className="mt-0.5 text-xs text-[#475569]">{item.notes}</p>
                </div>
              )}
              {item.renewalDate && (
                <div className="flex items-center gap-1.5 font-mono-num text-xs text-amber-700">
                  <Calendar className="h-3.5 w-3.5" />
                  Renewal: {item.renewalDate}
                </div>
              )}
            </div>
          )}

          {linkedVault && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#64748B]">
                LINKED ACCOUNT
              </span>
              <p className="mt-1 text-xs font-semibold text-[#0F172A]">{linkedVault.title}</p>
              <p className="font-mono-num text-[11px] text-[#64748B]">
                {linkedVault.identifierHint}
              </p>
            </div>
          )}

          {pair && (
            <div className="space-y-2.5 border-t border-[#F1F5F9] pt-4">
              <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#64748B]">
                CONNECTED IDENTITY ({pair.shortLabel})
              </span>

              <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <span className="truncate font-mono-num text-xs text-[#0F172A]">
                  {privacyMode ? '••••@gmail.com' : pair.email}
                </span>
                <button
                  onClick={() => copyText(pair.email, 'email')}
                  className="ml-2 shrink-0 text-[#64748B] hover:text-emerald-700 cursor-pointer"
                >
                  {copied === 'email' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <span className="font-mono-num text-xs text-[#0F172A]">
                  {privacyMode ? '+91 ••••• •••••' : pair.phone}
                </span>
                <button
                  onClick={() => copyText(pair.phone, 'phone')}
                  className="ml-2 shrink-0 text-[#64748B] hover:text-emerald-700 cursor-pointer"
                >
                  {copied === 'phone' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-[#F1F5F9] pt-4">
            <button
              onClick={() => onDeleteItem(selection.kind, item.id)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Record
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
