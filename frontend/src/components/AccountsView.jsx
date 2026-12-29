import React, { useState } from 'react';
import { Landmark, Plus, X, Archive, Trash2 } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { PairBadge } from './PairBadge';

const ACCOUNT_TYPES = [
  { id: 'savings', label: 'Savings Bank' },
  { id: 'current', label: 'Current Account' },
  { id: 'cash', label: 'Cash' },
  { id: 'wallet', label: 'Digital Wallet' },
  { id: 'credit_card', label: 'Credit Card' },
  { id: 'investment', label: 'Investment' },
  { id: 'loan', label: 'Loan / Liability' },
  { id: 'other', label: 'Other' },
];

export function AccountsView({
  accounts,
  privacyMode,
  onCreateAccount,
  onToggleArchive,
  onDeleteAccount,
}) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState('savings');
  const [institution, setInstitution] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [pairId, setPairId] = useState('legal');

  const mask = (v) => (privacyMode ? '••••••' : v);

  const assets = accounts
    .filter((a) => a.status === 'active' && !['loan', 'credit_card'].includes(a.accountType))
    .reduce((s, a) => s + a.currentBalance, 0);
  const liabilities = accounts
    .filter((a) => a.status === 'active' && ['loan', 'credit_card'].includes(a.accountType))
    .reduce((s, a) => s + Math.abs(a.currentBalance), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateAccount({
      name: name.trim(),
      accountType,
      institution: institution.trim(),
      openingBalance: Number(openingBalance || 0),
      pairId,
    });
    setName('');
    setInstitution('');
    setOpeningBalance('');
    setCreating(false);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Accounts &amp; Net Worth
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Financial Accounts
          </h1>
        </div>
        <button
          onClick={() => setCreating(!creating)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
        >
          {creating ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {creating ? 'Cancel' : 'Add Account'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <span className="text-xs font-medium text-[#64748B]">Total Assets</span>
          <p className="mt-1.5 font-mono-num text-2xl font-bold text-emerald-700">
            {mask(formatINR(assets))}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <span className="text-xs font-medium text-[#64748B]">Total Liabilities</span>
          <p className="mt-1.5 font-mono-num text-2xl font-bold text-rose-700">
            {mask(formatINR(liabilities))}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <span className="text-xs font-medium text-[#64748B]">Net Worth</span>
          <p className="mt-1.5 font-mono-num text-2xl font-bold text-[#0F172A]">
            {mask(formatINR(assets - liabilities))}
          </p>
        </div>
      </div>

      {creating && (
        <form
          onSubmit={handleSubmit}
          className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Account name (e.g., Primary Bank)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <select
            value={accountType}
            onChange={(e) => setAccountType(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          >
            {ACCOUNT_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <input
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="Institution (optional)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <input
            type="number"
            step="0.01"
            value={openingBalance}
            onChange={(e) => setOpeningBalance(e.target.value)}
            placeholder="Opening balance (₹)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <select
            value={pairId}
            onChange={(e) => setPairId(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          >
            <option value="legal">Legal Pair</option>
            <option value="casual">Casual Pair</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            Save Account
          </button>
        </form>
      )}

      {accounts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No financial accounts yet</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Add your bank accounts, cash wallet, credit cards, or loans to track real balances.
          </p>
          <button
            onClick={() => setCreating(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add First Account
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className={`flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 ${
                acc.status !== 'active' ? 'opacity-65' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-[#F1F5F9] p-2 text-[#0F172A]">
                      <Landmark className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#0F172A]">{acc.name}</h3>
                      <p className="text-[11px] capitalize text-[#64748B]">
                        {acc.accountType.replace('_', ' ')}
                        {acc.institution ? ` · ${acc.institution}` : ''}
                      </p>
                    </div>
                  </div>
                  <PairBadge pairId={acc.pairId} size="xs" />
                </div>

                <p className="mt-5 font-mono-num text-2xl font-bold text-[#0F172A]">
                  {mask(formatINR(acc.currentBalance))}
                </p>
                <p className="mt-0.5 font-mono-num text-[11px] text-[#64748B]">
                  Opening: {mask(formatINR(acc.openingBalance))}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#64748B]">
                  {acc.status}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      onToggleArchive(acc.id, acc.status === 'active' ? 'archived' : 'active')
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-[11px] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    <Archive className="h-3 w-3" />
                    {acc.status === 'active' ? 'Archive' : 'Restore'}
                  </button>
                  <button
                    onClick={() => onDeleteAccount(acc.id)}
                    className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
