import React, { useState } from 'react';
import {
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Eye,
  Lock,
  Search,
} from 'lucide-react';
import { PairBadge } from './PairBadge';

export function LandingPage({ onEnterApp }) {
  const [activeCard, setActiveCard] = useState('legal');

  const cardDetails = {
    legal: {
      title: 'Legal & Formal Identity',
      email: 'dipak.official.legal@gmail.com',
      phone: '+91 98250 11204',
      accounts: [
        { name: 'HDFC Bank NetBanking', meta: '2FA on Legal SIM', tag: 'Banking' },
        { name: 'Aadhaar & PAN e-Filing', meta: 'DigiLocker Synced', tag: 'Govt ID' },
        { name: 'Property Sale Deed', meta: 'Tax due Mar 2027', tag: 'Property' },
      ],
      metric: '₹1,10,000 inflow · ₹25,000 debt cleared',
    },
    casual: {
      title: 'Casual & Personal Identity',
      email: 'dipx.personal@gmail.com',
      phone: '+91 78742 72483',
      accounts: [
        { name: 'GitHub & Vercel', meta: 'SSH + Passkey', tag: 'Developer' },
        { name: 'Instagram & Snapchat', meta: 'Isolated from Bank SIM', tag: 'Social' },
        { name: 'JioFiber & Domains', meta: '₹999/mo · Due Jan 14', tag: 'Billing' },
      ],
      metric: '₹7,449 monthly subscriptions & living',
    },
  };

  const current = cardDetails[activeCard];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] font-display text-sm font-bold text-white">
              N
            </div>
            <span className="font-display text-lg font-semibold tracking-tight text-[#0F172A]">
              Nivora
            </span>
          </div>

          <button
            onClick={onEnterApp}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
          >
            Open Live App
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-14 pb-20 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-medium text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Wealth + Dual-Identity Vault
            </div>

            <h1 className="mt-6 font-display text-4xl leading-[1.06] font-bold tracking-tight text-[#0F172A] sm:text-6xl">
              Know your money. <br />
              Know your identity. <br />
              <span className="text-emerald-700">Everything connected.</span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#475569]">
              Built for people who keep their <strong className="text-[#0F172A]">Legal</strong> life (banks, property, Aadhaar/PAN) strictly separate from their <strong className="text-[#0F172A]">Casual</strong> life (social, dev, subscriptions)—and never want to forget where anything lives.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={onEnterApp}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 cursor-pointer"
              >
                Launch Interactive Workspace
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                onClick={onEnterApp}
                className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer"
              >
                <Smartphone className="h-4 w-4 text-amber-600" />
                Android Preview
              </button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6">
              <div>
                <p className="font-mono-num text-lg font-semibold text-[#0F172A]">2 Pairs</p>
                <p className="text-xs text-[#64748B]">Legal &amp; Casual</p>
              </div>
              <div>
                <p className="font-mono-num text-lg font-semibold text-[#0F172A]">&lt; 5 sec</p>
                <p className="text-xs text-[#64748B]">Instant Recall</p>
              </div>
              <div>
                <p className="font-mono-num text-lg font-semibold text-[#0F172A]">100%</p>
                <p className="text-xs text-[#64748B]">Web + Android</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[11px] uppercase tracking-wider text-[#64748B]">
                  Tap a card to inspect
                </span>
                <div className="flex gap-1.5 rounded-full bg-[#F1F5F9] p-1">
                  <button
                    onClick={() => setActiveCard('legal')}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      activeCard === 'legal'
                        ? 'bg-emerald-700 text-white'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    Legal Card
                  </button>
                  <button
                    onClick={() => setActiveCard('casual')}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      activeCard === 'casual'
                        ? 'bg-amber-600 text-white'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    Casual Card
                  </button>
                </div>
              </div>

              <div
                className={`mt-4 rounded-2xl p-5 transition-all duration-300 ${
                  activeCard === 'legal' ? 'card-legal-satin' : 'card-casual-satin'
                }`}
              >
                <div className="flex items-center justify-between">
                  <PairBadge pairId={activeCard} />
                  {activeCard === 'legal' ? (
                    <ShieldCheck className="h-5 w-5 text-emerald-700" />
                  ) : (
                    <Sparkles className="h-5 w-5 text-amber-700" />
                  )}
                </div>
                <p className="mt-5 font-display text-xl font-semibold text-[#0F172A]">
                  {current.title}
                </p>
                <div className="mt-3 space-y-1">
                  <p className="font-mono-num text-xs font-medium text-[#0F172A]">
                    {current.email}
                  </p>
                  <p className="font-mono-num text-xs text-[#475569]">{current.phone}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {current.accounts.map((acc) => (
                  <div
                    key={acc.name}
                    className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">{acc.name}</p>
                      <p className="text-[11px] text-[#64748B]">{acc.meta}</p>
                    </div>
                    <span className="rounded-md bg-white border border-[#E2E8F0] px-2 py-0.5 font-mono-num text-[10px] text-[#475569]">
                      {acc.tag}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-xs">
                <span className="text-[#64748B]">Connected Cashflow</span>
                <span className="font-mono-num font-semibold text-emerald-700">
                  {current.metric}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F9FA] p-6">
            <Search className="h-5 w-5 text-emerald-700" />
            <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
              Ctrl+K Instant Recall
            </h3>
            <p className="mt-1.5 text-sm text-[#475569]">
              Type any bank, app, or document. Immediately see which email, mobile, and renewal date belongs to it.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F9FA] p-6">
            <Eye className="h-5 w-5 text-amber-600" />
            <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
              1-Tap Privacy Shield
            </h3>
            <p className="mt-1.5 text-sm text-[#475569]">
              Mask all rupee balances and email addresses instantly when opening Nivora in public.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F9FA] p-6">
            <Lock className="h-5 w-5 text-[#0F172A]" />
            <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
              Zero Password Risk
            </h3>
            <p className="mt-1.5 text-sm text-[#475569]">
              Stores identity mappings, 2FA SIM reminders, and document expiry dates—never raw passwords.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
