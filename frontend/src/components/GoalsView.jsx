import React, { useState } from 'react';
import { Target, Plus, X } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export function GoalsView({ goals, privacyMode, onContribute, onAddGoal }) {
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');

  const mask = (val) => (privacyMode ? '••••••' : val);

  const submitGoal = (e) => {
    e.preventDefault();
    if (!title.trim() || !targetAmount) return;
    onAddGoal({
      id: `g-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim(),
      targetAmount: Number(targetAmount),
      savedAmount: 0,
      deadline: deadline || 'No deadline',
      priority: `Priority ${goals.length + 1}`,
    });
    setTitle('');
    setSubtitle('');
    setTargetAmount('');
    setDeadline('');
    setCreating(false);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Capital Roadmap
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Savings &amp; Targets
          </h1>
        </div>
        <button
          onClick={() => setCreating(!creating)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
        >
          {creating ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {creating ? 'Cancel' : 'New Goal'}
        </button>
      </div>

      {creating && (
        <form
          onSubmit={submitGoal}
          className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-2"
        >
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Goal title (e.g., Emergency Reserve)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Subtitle / details (optional)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <input
            required
            type="number"
            min="100"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            placeholder="Target amount (₹)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-sm focus:border-[#0F172A] focus:outline-none"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-sm focus:border-[#0F172A] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Create
            </button>
          </div>
        </form>
      )}

      {goals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No savings goals yet</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Create a target for debt payoff, hardware, or emergency savings.
          </p>
          <button
            onClick={() => setCreating(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Create First Goal
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            return (
              <div
                key={goal.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono-num text-[11px] font-medium text-emerald-800">
                      {goal.priority}
                    </span>
                    <span className="font-mono-num text-xs text-[#64748B]">
                      {goal.deadline}
                    </span>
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
      )}
    </div>
  );
}
