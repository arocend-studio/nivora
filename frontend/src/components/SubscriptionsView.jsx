import React, { useState } from 'react';
import { Plus, X, Calendar, CheckCircle2, Trash2, Pause, Play } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { PairBadge } from './PairBadge';

export function SubscriptionsView({
  subscriptions,
  accounts,
  privacyMode,
  onCreateSubscription,
  onRecordPayment,
  onUpdateSubscription,
  onDeleteSubscription,
}) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState('monthly');
  const [pairId, setPairId] = useState('casual');
  const [nextRenewalDate, setNextRenewalDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [accountId, setAccountId] = useState('');

  const mask = (v) => (privacyMode ? '••••••' : v);

  const totalMonthly = subscriptions
    .filter((s) => s.status === 'active')
    .reduce((sum, s) => sum + s.monthlyEquivalent, 0);
  const totalAnnual = subscriptions
    .filter((s) => s.status === 'active')
    .reduce((sum, s) => sum + s.annualEquivalent, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !amount) return;
    await onCreateSubscription({
      name: name.trim(),
      amount: Number(amount),
      frequency,
      pairId,
      nextRenewalDate,
      accountId: accountId ? Number(accountId) : null,
    });
    setName('');
    setAmount('');
    setCreating(false);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Recurring Commitments
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Subscriptions
          </h1>
        </div>
        <button
          onClick={() => setCreating(!creating)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
        >
          {creating ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {creating ? 'Cancel' : 'Add Subscription'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <span className="text-xs font-medium text-[#64748B]">Monthly Run Rate</span>
          <p className="mt-1.5 font-mono-num text-2xl font-bold text-[#0F172A]">
            {mask(formatINR(totalMonthly))}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <span className="text-xs font-medium text-[#64748B]">Annual Commitment</span>
          <p className="mt-1.5 font-mono-num text-2xl font-bold text-amber-700">
            {mask(formatINR(totalAnnual))}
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
            placeholder="Service name (e.g., Broadband, Cloud)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <input
            required
            type="number"
            step="0.01"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (₹)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          >
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
            <option value="weekly">Weekly</option>
          </select>
          <input
            required
            type="date"
            value={nextRenewalDate}
            onChange={(e) => setNextRenewalDate(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <select
            value={pairId}
            onChange={(e) => setPairId(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          >
            <option value="casual">Casual Pair</option>
            <option value="legal">Legal Pair</option>
          </select>
          <div className="flex gap-2">
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="flex-1 rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs focus:border-[#0F172A] focus:outline-none"
            >
              <option value="">No linked account</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {subscriptions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No subscriptions tracked yet</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Track renewals, monthly/annual costs, and reconcile payments manually to your ledger.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <PairBadge pairId={sub.pairId} size="xs" />
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono-num text-[10px] font-medium capitalize ${
                        sub.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onUpdateSubscription && sub.status !== 'cancelled' && (
                      <button
                        onClick={() =>
                          onUpdateSubscription(sub.id, {
                            status: sub.status === 'active' ? 'paused' : 'active',
                          })
                        }
                        title={sub.status === 'active' ? 'Pause subscription' : 'Resume subscription'}
                        className="rounded-lg border border-[#E2E8F0] p-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      >
                        {sub.status === 'active' ? (
                          <Pause className="h-3 w-3" />
                        ) : (
                          <Play className="h-3 w-3" />
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteSubscription(sub.id)}
                      className="text-[#94A3B8] hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-xl font-semibold text-[#0F172A]">
                  {sub.name}
                </h3>
                <p className="mt-1 font-mono-num text-lg font-bold text-[#0F172A]">
                  {mask(formatINR(sub.amount))}{' '}
                  <span className="text-xs font-normal text-[#64748B]">/ {sub.frequency}</span>
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 font-mono-num text-xs text-amber-700">
                  <Calendar className="h-3.5 w-3.5" /> Next renewal: {sub.nextRenewalDate}
                </p>
              </div>

              <div className="mt-4 border-t border-[#F1F5F9] pt-3">
                <button
                  onClick={() => onRecordPayment(sub.id)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#0F172A] hover:text-white cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Log Renewal Payment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
