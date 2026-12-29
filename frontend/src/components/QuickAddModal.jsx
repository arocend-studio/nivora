import React, { useState } from 'react';
import { X } from 'lucide-react';

export function QuickAddModal({ initialTab = 'transaction', onClose, onAddTransaction, onAddVault }) {
  const [tab, setTab] = useState(initialTab);

  const [txTitle, setTxTitle] = useState('');
  const [txType, setTxType] = useState('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Living');
  const [txPair, setTxPair] = useState('casual');

  const [vTitle, setVTitle] = useState('');
  const [vCategory, setVCategory] = useState('Banking');
  const [vPair, setVPair] = useState('legal');
  const [vImportance, setVImportance] = useState('critical');
  const [vHint, setVHint] = useState('');
  const [vNotes, setVNotes] = useState('');

  const submitTx = (e) => {
    e.preventDefault();
    if (!txTitle.trim() || !txAmount) return;
    onAddTransaction({
      id: `t-${Date.now()}`,
      title: txTitle.trim(),
      type: txType,
      amount: Number(txAmount),
      category: txCategory,
      pairId: txPair,
      date: new Date().toISOString().slice(0, 10),
      vaultId: null,
    });
    onClose();
  };

  const submitVault = (e) => {
    e.preventDefault();
    if (!vTitle.trim()) return;
    onAddVault({
      id: `v-${Date.now()}`,
      title: vTitle.trim(),
      category: vCategory,
      pairId: vPair,
      importance: vImportance,
      identifierHint: vHint.trim() || 'Linked to pair',
      renewalDate: null,
      linkedMonthlyCost: 0,
      notes: vNotes.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/30 backdrop-blur-xs p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl border border-[#E2E8F0] bg-white p-5 text-[#0F172A] sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <div className="flex gap-1 rounded-xl bg-[#F1F5F9] p-1">
            <button
              onClick={() => setTab('transaction')}
              className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
                tab === 'transaction' ? 'bg-white text-[#0F172A]' : 'text-[#64748B]'
              }`}
            >
              Add Transaction
            </button>
            <button
              onClick={() => setTab('vault')}
              className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
                tab === 'vault' ? 'bg-white text-[#0F172A]' : 'text-[#64748B]'
              }`}
            >
              Save Account / Doc
            </button>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {tab === 'transaction' ? (
          <form onSubmit={submitTx} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-3 gap-1.5">
              {['expense', 'income', 'savings'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTxType(type)}
                  className={`rounded-lg border py-1.5 text-xs font-medium capitalize cursor-pointer ${
                    txType === type
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#64748B]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div>
              <label className="text-xs font-medium text-[#475569]">Title</label>
              <input
                required
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                placeholder="e.g., Client Retainer or Electricity Bill"
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#475569]">Amount (₹)</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="2500"
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#475569]">Category</label>
                <input
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#475569]">Identity Pair Used</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTxPair('legal')}
                  className={`rounded-xl border py-2 text-xs font-medium cursor-pointer ${
                    txPair === 'legal'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  Legal Pair
                </button>
                <button
                  type="button"
                  onClick={() => setTxPair('casual')}
                  className={`rounded-xl border py-2 text-xs font-medium cursor-pointer ${
                    txPair === 'casual'
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  Casual Pair
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-[#0F172A] py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Save Transaction
            </button>
          </form>
        ) : (
          <form onSubmit={submitVault} className="mt-4 space-y-3.5">
            <div>
              <label className="text-xs font-medium text-[#475569]">
                Website / App / Document Name
              </label>
              <input
                required
                value={vTitle}
                onChange={(e) => setVTitle(e.target.value)}
                placeholder="e.g., SBI YONO, Income Tax Portal, Spotify"
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#475569]">Category</label>
                <select
                  value={vCategory}
                  onChange={(e) => setVCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                >
                  <option>Banking</option>
                  <option>Government</option>
                  <option>Property</option>
                  <option>Developer</option>
                  <option>Social</option>
                  <option>Business</option>
                  <option>Subscription</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[#475569]">Importance</label>
                <select
                  value={vImportance}
                  onChange={(e) => setVImportance(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                >
                  <option value="critical">Critical</option>
                  <option value="normal">Normal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#475569]">Assign Identity Pair</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVPair('legal')}
                  className={`rounded-xl border py-2 text-xs font-medium cursor-pointer ${
                    vPair === 'legal'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  Legal Pair
                </button>
                <button
                  type="button"
                  onClick={() => setVPair('casual')}
                  className={`rounded-xl border py-2 text-xs font-medium cursor-pointer ${
                    vPair === 'casual'
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  Casual Pair
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#475569]">
                Identifier Hint (No raw passwords)
              </label>
              <input
                value={vHint}
                onChange={(e) => setVHint(e.target.value)}
                placeholder="e.g., Username @dipxcode, 2FA via Authenticator"
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#475569]">Notes</label>
              <input
                value={vNotes}
                onChange={(e) => setVNotes(e.target.value)}
                placeholder="Optional reminder..."
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-[#0F172A] py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Save to Identity Vault
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
