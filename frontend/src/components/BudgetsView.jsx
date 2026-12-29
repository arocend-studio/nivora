import React, { useState } from 'react';
import { Plus, X, Trash2, AlertTriangle } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export function BudgetsView({ budgets, privacyMode, onCreateBudget, onDeleteBudget }) {
  const [creating, setCreating] = useState(false);
  const [category, setCategory] = useState('Living');
  const [period, setPeriod] = useState('monthly');
  const [pairId, setPairId] = useState('all');
  const [limitAmount, setLimitAmount] = useState('');
  const [alertThresholdPct, setAlertThresholdPct] = useState('80');

  const mask = (v) => (privacyMode ? '••••••' : v);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!category.trim() || !limitAmount) return;
    await onCreateBudget({
      category: category.trim(),
      period,
      pairId,
      limitAmount: Number(limitAmount),
      alertThresholdPct: Number(alertThresholdPct || 80),
    });
    setLimitAmount('');
    setCreating(false);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Spending Guardrails
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Budgets
          </h1>
        </div>
        <button
          onClick={() => setCreating(!creating)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
        >
          {creating ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {creating ? 'Cancel' : 'New Budget'}
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleSubmit}
          className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g., Dining, Living)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          >
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
            <option value="annual">Annual</option>
          </select>
          <select
            value={pairId}
            onChange={(e) => setPairId(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          >
            <option value="all">All Pairs</option>
            <option value="legal">Legal Pair</option>
            <option value="casual">Casual Pair</option>
          </select>
          <input
            required
            type="number"
            min="1"
            value={limitAmount}
            onChange={(e) => setLimitAmount(e.target.value)}
            placeholder="Limit (₹)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="10"
              max="100"
              value={alertThresholdPct}
              onChange={(e) => setAlertThresholdPct(e.target.value)}
              title="Alert threshold %"
              className="w-20 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-sm focus:border-[#0F172A] focus:outline-none"
            />
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {budgets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No budgets configured yet</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Create category budgets with 50%, 75%, 90%, and 100% threshold alerts.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {budgets.map((b) => {
            const barColor =
              b.pctUsed >= 100
                ? 'bg-rose-600'
                : b.pctUsed >= 75
                ? 'bg-amber-500'
                : 'bg-emerald-600';
            return (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-mono-num text-[11px] font-medium capitalize text-[#475569]">
                      {b.period} · {b.pairId}
                    </span>
                    <div className="flex items-center gap-2">
                      {b.thresholdBreached && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                          <AlertTriangle className="h-3 w-3" /> {b.alertLevel}
                        </span>
                      )}
                      <button
                        onClick={() => onDeleteBudget(b.id)}
                        className="text-[#94A3B8] hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold text-[#0F172A]">
                    {b.category}
                  </h3>

                  <div className="mt-4 flex items-baseline justify-between">
                    <span className="font-mono-num text-lg font-semibold text-[#0F172A]">
                      {mask(formatINR(b.spentAmount))}
                    </span>
                    <span className="font-mono-num text-xs text-[#64748B]">
                      of {mask(formatINR(b.limitAmount))} ({b.pctUsed}%)
                    </span>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${Math.min(100, b.pctUsed)}%` }}
                    />
                  </div>
                </div>

                <p className="mt-3 font-mono-num text-xs text-[#64748B]">
                  Remaining: {mask(formatINR(b.remainingAmount))} · Alert at {b.alertThresholdPct}%
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
