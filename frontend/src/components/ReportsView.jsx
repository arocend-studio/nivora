import React from 'react';
import { Printer, Calendar } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatINR } from '../utils/formatters';
import { PairBadge } from './PairBadge';

export function ReportsView({ report, calendarEvents, privacyMode }) {
  const mask = (v) => (privacyMode ? '••••••' : v);
  const totals = report?.totals ?? { income: 0, expenses: 0, savings: 0, net: 0 };
  const byCategory = report?.byCategory ?? [];
  const byPair = report?.byPair ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Analytics &amp; Schedule
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Reports &amp; Calendar
          </h1>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" />
          Print Report
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <span className="text-xs text-[#64748B]">Total Income</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-emerald-700">
            {mask(formatINR(totals.income))}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <span className="text-xs text-[#64748B]">Total Expenses</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-[#0F172A]">
            {mask(formatINR(totals.expenses))}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <span className="text-xs text-[#64748B]">Total Savings</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-teal-700">
            {mask(formatINR(totals.savings))}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <span className="text-xs text-[#64748B]">Net Cashflow</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-[#0F172A]">
            {mask(formatINR(totals.net))}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7">
          <h2 className="text-sm font-semibold text-[#0F172A]">Category-Wise Spending</h2>
          <div className="mt-4 h-56 w-full">
            {byCategory.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] text-xs text-[#64748B]">
                No expense data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory}>
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    formatter={(val) => (privacyMode ? '••••••' : formatINR(val))}
                    contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0', fontSize: 12 }}
                  />
                  <Bar dataKey="amount" fill="#0F172A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-[#0F172A]">Identity Pair Spending</h2>
          <div className="mt-4 space-y-3">
            {byPair.map((p) => (
              <div
                key={p.pair}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3"
              >
                <span className="text-xs font-medium text-[#0F172A]">{p.pair}</span>
                <span className="font-mono-num text-sm font-semibold text-[#0F172A]">
                  {mask(formatINR(p.amount))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-3">
          <Calendar className="h-4 w-4 text-emerald-700" />
          <h2 className="text-sm font-semibold text-[#0F172A]">Financial Calendar Agenda</h2>
        </div>
        {calendarEvents.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#64748B]">
            No upcoming renewals or goal deadlines scheduled.
          </p>
        ) : (
          <div className="divide-y divide-[#F1F5F9]">
            {calendarEvents.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num text-xs font-semibold text-amber-700">
                      {ev.date}
                    </span>
                    <span className="text-sm font-medium text-[#0F172A]">{ev.title}</span>
                    <PairBadge pairId={ev.pairId} size="xs" />
                  </div>
                  <p className="mt-0.5 font-mono-num text-[11px] uppercase text-[#64748B]">
                    {ev.kind}
                  </p>
                </div>
                {ev.amount > 0 && (
                  <span className="shrink-0 font-mono-num text-sm font-semibold text-[#0F172A]">
                    {mask(formatINR(ev.amount))}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
