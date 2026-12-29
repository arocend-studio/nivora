import React, { useState } from 'react';
import { Plus, X, Trash2, TrendingUp, Calculator } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { api } from '../utils/api';

export function WealthView({
  investments,
  liabilities,
  privacyMode,
  onCreateInvestment,
  onDeleteInvestment,
  onCreateLiability,
  onDeleteLiability,
}) {
  const [addingInv, setAddingInv] = useState(false);
  const [invName, setInvName] = useState('');
  const [assetType, setAssetType] = useState('mutual_fund');
  const [quantity, setQuantity] = useState('');
  const [avgCost, setAvgCost] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');

  const [addingLiab, setAddingLiab] = useState(false);
  const [liabName, setLiabName] = useState('');
  const [principal, setPrincipal] = useState('');
  const [outstandingBalance, setOutstandingBalance] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [emi, setEmi] = useState('');

  const [strategy, setStrategy] = useState('avalanche');
  const [extraPayment, setExtraPayment] = useState('2000');
  const [simResult, setSimResult] = useState(null);

  const mask = (v) => (privacyMode ? '••••••' : v);

  const totalPortfolio = investments.reduce((s, i) => s + i.currentValue, 0);
  const totalDebt = liabilities.reduce((s, l) => s + l.outstandingBalance, 0);

  const submitInv = async (e) => {
    e.preventDefault();
    await onCreateInvestment({
      name: invName.trim(),
      assetType,
      quantity: Number(quantity),
      avgCost: Number(avgCost),
      currentPrice: Number(currentPrice),
    });
    setInvName('');
    setQuantity('');
    setAvgCost('');
    setCurrentPrice('');
    setAddingInv(false);
  };

  const submitLiab = async (e) => {
    e.preventDefault();
    await onCreateLiability({
      name: liabName.trim(),
      principal: Number(principal),
      outstandingBalance: Number(outstandingBalance),
      interestRate: Number(interestRate || 0),
      emi: Number(emi || 0),
    });
    setLiabName('');
    setPrincipal('');
    setOutstandingBalance('');
    setInterestRate('');
    setEmi('');
    setAddingLiab(false);
  };

  const runSimulation = async () => {
    const res = await api.simulateDebt({
      strategy,
      extraMonthlyPayment: Number(extraPayment || 0),
    });
    setSimResult(res);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
          Investments &amp; Debt Strategy
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Wealth &amp; Liabilities
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <span className="text-xs font-medium text-[#64748B]">Investment Portfolio</span>
          <p className="mt-1.5 font-mono-num text-2xl font-bold text-emerald-700">
            {mask(formatINR(totalPortfolio))}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <span className="text-xs font-medium text-[#64748B]">Total Outstanding Debt</span>
          <p className="mt-1.5 font-mono-num text-2xl font-bold text-rose-700">
            {mask(formatINR(totalDebt))}
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-700" />
            <h2 className="text-sm font-semibold text-[#0F172A]">Investments</h2>
          </div>
          <button
            onClick={() => setAddingInv(!addingInv)}
            className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            {addingInv ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {addingInv ? 'Cancel' : 'Add Holding'}
          </button>
        </div>

        {addingInv && (
          <form onSubmit={submitInv} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            <input
              required
              value={invName}
              onChange={(e) => setInvName(e.target.value)}
              placeholder="Holding name"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs lg:col-span-2"
            />
            <select
              value={assetType}
              onChange={(e) => setAssetType(e.target.value)}
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
            >
              <option value="mutual_fund">Mutual Fund</option>
              <option value="stock">Stock</option>
              <option value="etf">ETF</option>
              <option value="fd">Fixed Deposit</option>
              <option value="gold">Gold</option>
              <option value="bond">Bond</option>
            </select>
            <input
              required
              type="number"
              step="0.0001"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Qty"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
            />
            <input
              required
              type="number"
              step="0.01"
              value={avgCost}
              onChange={(e) => setAvgCost(e.target.value)}
              placeholder="Avg Cost"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
            />
            <div className="flex gap-2">
              <input
                required
                type="number"
                step="0.01"
                value={currentPrice}
                onChange={(e) => setCurrentPrice(e.target.value)}
                placeholder="Price"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {investments.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#64748B]">No investment holdings added yet.</p>
        ) : (
          <div className="divide-y divide-[#F1F5F9]">
            {investments.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">{inv.name}</p>
                  <p className="font-mono-num text-[11px] text-[#64748B]">
                    {inv.assetType.toUpperCase()} · {inv.quantity} units
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-mono-num text-sm font-semibold text-[#0F172A]">
                      {mask(formatINR(inv.currentValue))}
                    </p>
                    <p
                      className={`font-mono-num text-[11px] ${
                        inv.unrealizedPL >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {inv.unrealizedPL >= 0 ? '+' : ''}
                      {mask(formatINR(inv.unrealizedPL))} ({inv.returnPct}%)
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteInvestment(inv.id)}
                    className="text-[#94A3B8] hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-amber-700" />
            <h2 className="text-sm font-semibold text-[#0F172A]">Loans &amp; Payoff Simulator</h2>
          </div>
          <button
            onClick={() => setAddingLiab(!addingLiab)}
            className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            {addingLiab ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {addingLiab ? 'Cancel' : 'Add Loan'}
          </button>
        </div>

        {addingLiab && (
          <form onSubmit={submitLiab} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            <input
              required
              value={liabName}
              onChange={(e) => setLiabName(e.target.value)}
              placeholder="Loan name"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs lg:col-span-2"
            />
            <input
              required
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="Principal (₹)"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
            />
            <input
              required
              type="number"
              value={outstandingBalance}
              onChange={(e) => setOutstandingBalance(e.target.value)}
              placeholder="Outstanding (₹)"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
            />
            <input
              type="number"
              step="0.1"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              placeholder="Rate %"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
            />
            <div className="flex gap-2">
              <input
                type="number"
                value={emi}
                onChange={(e) => setEmi(e.target.value)}
                placeholder="EMI"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {liabilities.length > 0 && (
          <>
            <div className="divide-y divide-[#F1F5F9]">
              {liabilities.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-[#0F172A]">{l.name}</p>
                    <p className="font-mono-num text-[11px] text-[#64748B]">
                      {l.interestRate}% APR · EMI {mask(formatINR(l.emi))}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-sm font-semibold text-rose-700">
                      {mask(formatINR(l.outstandingBalance))}
                    </span>
                    <button
                      onClick={() => onDeleteLiability(l.id)}
                      className="text-[#94A3B8] hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[#F1F5F9] pt-4">
              <select
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
              >
                <option value="avalanche">Avalanche (Highest Rate First)</option>
                <option value="snowball">Snowball (Smallest Balance First)</option>
              </select>
              <input
                type="number"
                value={extraPayment}
                onChange={(e) => setExtraPayment(e.target.value)}
                placeholder="Extra ₹/mo"
                className="w-32 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
              />
              <button
                onClick={runSimulation}
                className="rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Simulate Payoff
              </button>
            </div>

            {simResult && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs">
                <p className="font-semibold text-[#0F172A]">
                  Debt-Free Estimate: {simResult.monthsToDebtFree} months · Est. Interest:{' '}
                  {mask(formatINR(simResult.totalInterestPaid))}
                </p>
                <p className="mt-1 text-[#475569]">
                  Order: {simResult.payoffOrder.join(' → ')} ({simResult.assumption})
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
