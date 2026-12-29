import React from 'react';
import { Target, Plus } from 'lucide-react';
import { formatINR } from '../data/mockData';

export function GoalsView({ goals, privacyMode, onContribute }) {
  const mask = (val) => (privacyMode ? '••••••' : val);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
          300K Capital Roadmap
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#0F172A]">
          Savings &amp; Targets
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
          const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
          return (
            <div
              key={goal.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono-num text-[11px] font-medium text-emerald-800">
                    {goal.priority}
                  </span>
                  <span className="font-mono-num text-xs text-[#64748B]">Due {goal.deadline}</span>
                </div>

                <div className="mt-4 flex items-start gap-3">
                  <div className="mt-0.5 rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                    <Target className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                      {goal.title}
                    </h2>
                    {goal.subtitle && (
                      <p className="mt-0.5 text-xs text-[#64748B]">{goal.subtitle}</p>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono-num text-xl font-semibold text-[#0F172A]">
                      {mask(formatINR(goal.savedAmount))}
                    </span>
                    <span className="font-mono-num text-xs text-[#64748B]">
                      of {formatINR(goal.targetAmount)} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 font-mono-num text-xs text-[#64748B]">
                    Remaining: {mask(formatINR(remaining))}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-[#F1F5F9] pt-4">
                <button
                  onClick={() => onContribute(goal.id, 5000)}
                  disabled={remaining === 0}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#0F172A] hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {remaining === 0 ? 'Milestone Completed' : 'Add ₹5,000 Contribution'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
