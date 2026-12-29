import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Download, LogOut, Check } from 'lucide-react';

export function SettingsView({ user, pairs, vaultItems, transactions, goals, onUpdatePairs, onLogout }) {
  const [legalEmail, setLegalEmail] = useState(pairs[0]?.email || '');
  const [legalPhone, setLegalPhone] = useState(pairs[0]?.phone || '');
  const [casualEmail, setCasualEmail] = useState(pairs[1]?.email || '');
  const [casualPhone, setCasualPhone] = useState(pairs[1]?.phone || '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdatePairs([
      { ...pairs[0], email: legalEmail, phone: legalPhone },
      { ...pairs[1], email: casualEmail, phone: casualPhone },
    ]);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleExportAll = () => {
    const payload = { user, pairs, vaultItems, transactions, goals };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nivora-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
            Account &amp; Pairs
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Settings
          </h1>
        </div>
        <button
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-[#0F172A]">Profile</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <span className="text-xs text-[#64748B]">Name</span>
            <p className="mt-0.5 text-sm font-medium text-[#0F172A]">{user.name}</p>
          </div>
          <div>
            <span className="text-xs text-[#64748B]">Primary Account Email</span>
            <p className="mt-0.5 font-mono-num text-sm font-medium text-[#0F172A]">{user.email}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Identity Pairs Configuration</h2>
            <p className="text-xs text-[#64748B]">
              Changes sync immediately across Vault, Ledger, and Quick Recall.
            </p>
          </div>
          {saved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" /> Saved
            </span>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-4 w-4" />
              Legal &amp; Formal Pair
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#475569]">Legal Email</label>
              <input
                required
                type="email"
                value={legalEmail}
                onChange={(e) => setLegalEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#475569]">Legal Mobile</label>
              <input
                required
                value={legalPhone}
                onChange={(e) => setLegalPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <Sparkles className="h-4 w-4" />
              Casual &amp; Personal Pair
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#475569]">Casual Email</label>
              <input
                required
                type="email"
                value={casualEmail}
                onChange={(e) => setCasualEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#475569]">Casual Mobile</label>
              <input
                required
                value={casualPhone}
                onChange={(e) => setCasualPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleExportAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </button>
          <button
            type="submit"
            className="rounded-full bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            Save Identity Pairs
          </button>
        </div>
      </form>
    </div>
  );
}
