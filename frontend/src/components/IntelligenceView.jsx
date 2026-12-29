import React, { useState } from 'react';
import { Sparkles, AlertCircle, Send } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { api } from '../utils/api';

export function IntelligenceView({ intelligence, privacyMode }) {
  const [question, setQuestion] = useState('');
  const [answers, setAnswers] = useState([]);
  const [asking, setAsking] = useState(false);

  const mask = (v) => (privacyMode ? '••••••' : v);
  const score = intelligence?.healthScore ?? 0;
  const comps = intelligence?.components ?? { savingsScore: 0, debtScore: 0, completenessScore: 0 };
  const forecast = intelligence?.forecast ?? {
    projected3MonthsNet: 0,
    projected6MonthsNet: 0,
    netWorthEstimate: 0,
    label: '',
  };
  const anomalies = intelligence?.anomalies ?? [];

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    try {
      const res = await api.askIntelligence(question.trim());
      setAnswers((prev) => [res, ...prev]);
      setQuestion('');
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
          Health, Forecasting &amp; Insights
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Financial Intelligence
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Financial Health Score</span>
            <span className="font-mono-num text-2xl font-bold text-emerald-700">{score}/100</span>
          </div>
          <div className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#475569]">Savings Rate Score</span>
              <span className="font-mono-num font-semibold">{comps.savingsScore}/35</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">Debt Health Score</span>
              <span className="font-mono-num font-semibold">{comps.debtScore}/30</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">Record Completeness</span>
              <span className="font-mono-num font-semibold">{comps.completenessScore}/35</span>
            </div>
          </div>
          <p className="mt-4 border-t border-[#F1F5F9] pt-3 text-[11px] text-[#64748B]">
            {intelligence?.disclaimer}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
          <span className="text-xs font-medium text-[#64748B]">Cashflow Forecast (Estimates)</span>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <span className="text-[11px] text-[#64748B]">3-Month Net Est.</span>
              <p className="mt-1 font-mono-num text-lg font-bold text-[#0F172A]">
                {mask(formatINR(forecast.projected3MonthsNet))}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <span className="text-[11px] text-[#64748B]">6-Month Net Est.</span>
              <p className="mt-1 font-mono-num text-lg font-bold text-[#0F172A]">
                {mask(formatINR(forecast.projected6MonthsNet))}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <span className="text-[11px] text-[#64748B]">Est. Net Worth</span>
              <p className="mt-1 font-mono-num text-lg font-bold text-emerald-700">
                {mask(formatINR(forecast.netWorthEstimate))}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[#64748B]">{forecast.label}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-700" />
            <h2 className="text-sm font-semibold text-[#0F172A]">Ask Nivora Assistant</h2>
          </div>
          <form onSubmit={handleAsk} className="mt-3 flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask: What is my net worth? How much did I spend?"
              className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs focus:border-[#0F172A] focus:outline-none"
            />
            <button
              type="submit"
              disabled={asking}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Ask
            </button>
          </form>
          <div className="mt-4 space-y-2">
            {answers.map((a, idx) => (
              <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                <p className="font-semibold text-[#0F172A]">{a.question}</p>
                <p className="mt-1 text-[#475569]">{privacyMode ? '••••••' : a.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-[#0F172A]">Anomaly Alerts</h2>
          </div>
          <div className="mt-3 space-y-2">
            {anomalies.length === 0 ? (
              <p className="py-4 text-xs text-[#64748B]">No spending spikes or duplicates detected.</p>
            ) : (
              anomalies.map((an) => (
                <div key={an.id} className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs">
                  <p className="font-semibold text-[#0F172A]">{an.title}</p>
                  <p className="font-mono-num text-[11px] text-[#475569]">{an.detail}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
