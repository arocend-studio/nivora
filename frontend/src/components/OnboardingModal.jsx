import React, { useState } from 'react';
import { ShieldCheck, Sparkles, ArrowRight, X } from 'lucide-react';

export function OnboardingModal({ pairs, onComplete, onSkip }) {
  const [step, setStep] = useState(1);
  const [currency, setCurrency] = useState('INR');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [legalEmail, setLegalEmail] = useState(pairs[0]?.email || '');
  const [legalPhone, setLegalPhone] = useState(pairs[0]?.phone || '');
  const [casualEmail, setCasualEmail] = useState(pairs[1]?.email || '');
  const [casualPhone, setCasualPhone] = useState(pairs[1]?.phone || '');
  const [accountName, setAccountName] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [saving, setSaving] = useState(false);

  const finish = async (skipAccount = false) => {
    setSaving(true);
    try {
      await onComplete({
        currency,
        timezone,
        pairs: [
          { id: 'legal', email: legalEmail, phone: legalPhone },
          { id: 'casual', email: casualEmail, phone: casualPhone },
        ],
        initialAccount:
          !skipAccount && accountName.trim()
            ? {
                name: accountName.trim(),
                accountType: 'savings',
                openingBalance: Number(openingBalance || 0),
                pairId: 'legal',
              }
            : null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-4">
          <div>
            <p className="font-mono-num text-[10px] uppercase tracking-wider text-emerald-700">
              Setup Step {step} of 3
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-bold text-[#0F172A]">
              {step === 1
                ? 'Welcome to Nivora'
                : step === 2
                ? 'Optional: Identity Pairs'
                : 'Optional: First Account'}
            </h2>
          </div>
          <button
            onClick={onSkip}
            title="Skip setup"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 1 && (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-[#475569]">
              Confirm your preferred currency and timezone. You can change these anytime.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-[#475569]">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm focus:border-[#0F172A] focus:outline-none"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[#475569]">Timezone</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm focus:border-[#0F172A] focus:outline-none"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York</option>
                </select>
              </div>
            </div>
            <div className="flex justify-between pt-4">
              <button
                onClick={onSkip}
                className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                Skip setup
              </button>
              <button
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Continue <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-5 space-y-4">
            <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-4 w-4" /> Legal Pair (Banks, Govt, Property)
              </div>
              <input
                type="email"
                value={legalEmail}
                onChange={(e) => setLegalEmail(e.target.value)}
                placeholder="Legal email address"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
              <input
                value={legalPhone}
                onChange={(e) => setLegalPhone(e.target.value)}
                placeholder="Legal mobile number"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
            </div>

            <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Sparkles className="h-4 w-4" /> Casual Pair (Social, Dev, Promos)
              </div>
              <input
                type="email"
                value={casualEmail}
                onChange={(e) => setCasualEmail(e.target.value)}
                placeholder="Casual email address"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
              <input
                value={casualPhone}
                onChange={(e) => setCasualPhone(e.target.value)}
                placeholder="Casual mobile number"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-[#475569]">
              Add your primary bank or cash account (optional).
            </p>
            <div>
              <label className="text-xs font-medium text-[#475569]">Account Name</label>
              <input
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="e.g., Primary Savings Bank"
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus:border-[#0F172A] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#475569]">Opening Balance (₹)</label>
              <input
                type="number"
                step="0.01"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
                placeholder="0"
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 font-mono-num text-sm focus:border-[#0F172A] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between pt-4">
              <button
                disabled={saving}
                onClick={() => finish(true)}
                className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                Skip &amp; Finish
              </button>
              <button
                disabled={saving}
                onClick={() => finish(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Complete Setup'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
