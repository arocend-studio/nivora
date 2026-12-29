import React, { useState } from 'react';
import {
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Eye,
  Lock,
  Search,
  Wallet,
  Target,
  Menu,
  X,
  ChevronDown,
  CheckCircle2,
  FileText,
  BellRing,
  Smartphone,
} from 'lucide-react';
import { PairBadge } from './PairBadge';

const RECALL_EXAMPLES = [
  {
    name: 'Primary Bank & NetBanking',
    category: 'Banking',
    pairId: 'legal',
    hint: '2FA OTP on Legal SIM · Customer ID hint saved',
    cost: 'Salary & Settlements',
  },
  {
    name: 'Aadhaar, PAN & DigiLocker',
    category: 'Government',
    pairId: 'legal',
    hint: 'Linked to Legal Email + Legal Mobile',
    cost: 'Critical Govt Entity',
  },
  {
    name: 'Property Sale Deed & Tax',
    category: 'Property',
    pairId: 'legal',
    hint: 'Sub-Registrar Ref · Annual municipal tax alert',
    cost: 'Yearly Renewal',
  },
  {
    name: 'GitHub, Cloud & Domains',
    category: 'Developer',
    pairId: 'casual',
    hint: 'SSH + Passkey · Domain renewal on Casual Email',
    cost: 'Recurring Billing',
  },
  {
    name: 'Instagram, LinkedIn & Social',
    category: 'Social',
    pairId: 'casual',
    hint: 'Isolated from Banking SIM & Legal Email',
    cost: 'Zero Financial Risk',
  },
  {
    name: 'Broadband & OTT Subscriptions',
    category: 'Subscription',
    pairId: 'casual',
    hint: 'Auto-reminder 3 days before due date',
    cost: 'Monthly Expense',
  },
];

const WORKFLOW_SCENARIOS = [
  {
    id: 'legal-flow',
    label: '01 · Legal & Property',
    title: 'Keep critical banking, government, and property records airtight.',
    description:
      'Every high-stakes entity—your primary bank, Aadhaar/PAN, income tax portal, and property documents—maps to your Legal Email + Legal Mobile pair.',
    steps: [
      { label: 'Identity Anchor', value: 'Legal Email + Legal SIM (High Security)' },
      { label: 'Vault Record', value: 'Bank, Govt ID, or Property Deed + Renewal Date' },
      { label: 'Linked Ledger', value: 'Salary inflow, tax payments, and debt clearance' },
    ],
  },
  {
    id: 'casual-flow',
    label: '02 · Casual & Everyday',
    title: 'Isolate social media, dev tools, games, and promos from your core identity.',
    description:
      'Never expose your banking SIM or legal email to newsletters, social apps, or promotional signups. Track casual subscriptions without cluttering legal records.',
    steps: [
      { label: 'Identity Anchor', value: 'Casual Email + Personal SIM (Everyday)' },
      { label: 'Vault Record', value: 'GitHub, Instagram, LinkedIn, Games, OTT' },
      { label: 'Linked Ledger', value: 'Broadband, domains, and monthly lifestyle spend' },
    ],
  },
  {
    id: 'goal-flow',
    label: '03 · Milestones & Debt',
    title: 'Turn monthly cashflow into visible progress toward real-life targets.',
    description:
      'Whether paying off borrowing, building an emergency reserve, or saving for hardware upgrades, every rupee saved updates your milestone ring.',
    steps: [
      { label: 'Income Logged', value: 'Salary or freelance payouts tagged to source' },
      { label: 'Expense Control', value: 'Subscriptions and daily spending tracked cleanly' },
      { label: 'Goal Allocation', value: 'Direct contributions toward priority milestones' },
    ],
  },
];

const FAQS = [
  {
    q: 'Does Nivora store my actual passwords?',
    a: 'No. Nivora stores which email and phone pair, username hint, 2FA device, and renewal date belong to each platform—so you never forget where you signed up without exposing raw passwords.',
  },
  {
    q: 'How does Legal vs. Casual separation help?',
    a: 'Your banking, government IDs, and property portals stay strictly tied to your Legal Pair, while social media, developer tools, games, and promos stay isolated on your Casual Pair.',
  },
  {
    q: 'Can I filter my entire workspace by one Identity Pair?',
    a: 'Yes. Selecting Legal Pair or Casual Pair in the Identity Switchboard isolates your Overview, Vault, and Ledger to only records tied to that identity.',
  },
  {
    q: 'Is Nivora free for both Web and Android?',
    a: 'Yes. Nivora is built to run free across Web and Android, with CSV and JSON export so your data is always portable.',
  },
];

export function LandingPage({ onOpenAuth }) {
  const [activeCard, setActiveCard] = useState('legal');
  const [activeScenario, setActiveScenario] = useState('legal-flow');
  const [recallQuery, setRecallQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [legalModal, setLegalModal] = useState(null);

  const cardDetails = {
    legal: {
      title: 'Legal & Formal Identity',
      email: 'legal.identity@example.com',
      phone: '+91 ••••• •••01',
      accounts: [
        { name: 'Primary Bank & NetBanking', meta: '2FA on Legal SIM', tag: 'Banking' },
        { name: 'Government ID Portals', meta: 'Tax & Official Filings', tag: 'Govt ID' },
        { name: 'Property & Asset Deeds', meta: 'Renewal & Tax Alerts', tag: 'Property' },
      ],
    },
    casual: {
      title: 'Casual & Personal Identity',
      email: 'personal.apps@example.com',
      phone: '+91 ••••• •••02',
      accounts: [
        { name: 'Developer & Cloud Tools', meta: 'GitHub, Hosting, Domains', tag: 'Developer' },
        { name: 'Social & Community Apps', meta: 'Isolated from Bank SIM', tag: 'Social' },
        { name: 'Monthly Subscriptions', meta: 'Linked Recurring Billing', tag: 'Billing' },
      ],
    },
  };

  const current = cardDetails[activeCard];
  const scenario = WORKFLOW_SCENARIOS.find((s) => s.id === activeScenario) || WORKFLOW_SCENARIOS[0];

  const matchingRecall = RECALL_EXAMPLES.filter((item) => {
    if (!recallQuery.trim()) return true;
    const q = recallQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.pairId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 2xl:max-w-7xl">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] font-display text-sm font-bold text-white">
              N
            </div>
            <span className="font-display text-lg font-semibold tracking-tight text-[#0F172A]">
              Nivora
            </span>
          </div>

          <nav className="hidden items-center gap-8 text-xs font-medium text-[#475569] md:flex">
            <a href="#interactive" className="hover:text-[#0F172A] transition-colors">How It Works</a>
            <a href="#features" className="hover:text-[#0F172A] transition-colors">Features</a>
            <a href="#pricing" className="hover:text-[#0F172A] transition-colors">Plans</a>
            <a href="#security" className="hover:text-[#0F172A] transition-colors">Security</a>
            <a href="#faq" className="hover:text-[#0F172A] transition-colors">FAQ</a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              onClick={() => onOpenAuth('login')}
              className="rounded-full px-4 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Get Started
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="rounded-lg border border-[#E2E8F0] p-2 text-[#0F172A] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3 md:hidden">
            <div className="flex flex-col gap-2.5 text-sm font-medium text-[#475569]">
              <a href="#interactive" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>Plans</a>
              <a href="#security" onClick={() => setMobileMenuOpen(false)}>Security</a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#F1F5F9]">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login');
                }}
                className="rounded-xl border border-[#E2E8F0] py-2.5 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('signup');
                }}
                className="rounded-xl bg-[#0F172A] py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 md:pt-20 md:pb-24 2xl:max-w-7xl">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-medium text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Wealth + Dual-Identity Vault
            </div>

            <h1 className="mt-6 font-display text-4xl leading-[1.06] font-bold tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl">
              Know your money. <br />
              Know your identity. <br />
              <span className="text-emerald-700">Everything connected.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#475569] sm:text-base">
              Most finance apps only track rupees while your real-life accounts, SIM numbers, and documents stay scattered. Nivora unites your <strong className="text-[#0F172A]">Income, Savings, and Expenses</strong> with separate <strong className="text-[#0F172A]">Legal</strong> and <strong className="text-[#0F172A]">Casual</strong> identity pairs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 cursor-pointer"
              >
                Create Free Account
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-6 py-3 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer"
              >
                Sign In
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
                <p className="font-mono-num text-lg font-semibold text-[#0F172A]">100% Free</p>
                <p className="text-xs text-[#64748B]">Web + Android</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num text-[11px] uppercase tracking-wider text-[#64748B]">
                  Interactive Pair Preview
                </span>
                <div className="flex gap-1 rounded-full bg-[#F1F5F9] p-1">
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
                    <span className="rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono-num text-[10px] text-[#475569]">
                      {acc.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="interactive" className="border-t border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 2xl:max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
                Real-Life Workflows
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-[#0F172A]">
                See how Nivora organizes every corner of your life.
              </h2>

              <div className="mt-6 flex flex-wrap gap-2">
                {WORKFLOW_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => setActiveScenario(sc.id)}
                    className={`rounded-full px-3.5 py-1.5 font-mono-num text-xs font-medium transition-colors cursor-pointer ${
                      activeScenario === sc.id
                        ? 'bg-[#0F172A] text-white'
                        : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#F8F9FA] p-6">
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  {scenario.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {scenario.description}
                </p>

                <div className="mt-5 space-y-2.5">
                  {scenario.steps.map((st) => (
                    <div
                      key={st.label}
                      className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <div>
                        <p className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                          {st.label}
                        </p>
                        <p className="text-xs font-medium text-[#0F172A]">{st.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-[#E2E8F0] bg-[#F8F9FA] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono-num text-[11px] uppercase tracking-wider text-amber-700">
                      Try Instant Recall
                    </p>
                    <h3 className="mt-0.5 font-display text-xl font-semibold text-[#0F172A]">
                      &ldquo;Which email did I use for this?&rdquo;
                    </h3>
                  </div>
                  <Search className="h-5 w-5 text-[#64748B]" />
                </div>

                <div className="relative mt-4">
                  <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    value={recallQuery}
                    onChange={(e) => setRecallQuery(e.target.value)}
                    placeholder="Type Bank, Property, GitHub, Social, or Legal..."
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pr-4 pl-10 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                  />
                </div>

                <div className="mt-4 space-y-2">
                  {matchingRecall.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#0F172A]">{item.name}</span>
                          <PairBadge pairId={item.pairId} size="xs" />
                        </div>
                        <p className="mt-0.5 text-xs text-[#64748B]">{item.hint}</p>
                      </div>
                      <span className="shrink-0 rounded-md bg-[#F1F5F9] px-2 py-1 font-mono-num text-[10px] font-medium text-[#475569]">
                        {item.cost}
                      </span>
                    </div>
                  ))}
                  {matchingRecall.length === 0 && (
                    <p className="py-6 text-center text-xs text-[#64748B]">
                      No matching examples. Try &ldquo;Bank&rdquo;, &ldquo;GitHub&rdquo;, or &ldquo;Legal&rdquo;.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-[#E2E8F0] bg-[#F8F9FA] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 2xl:max-w-7xl">
          <div className="max-w-2xl">
            <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
              Built for Forgetful Minds
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#0F172A]">
              Six pillars that replace scattered notes and spreadsheets.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <ShieldCheck className="h-5 w-5 text-emerald-700" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
                Identity Switchboard
              </h3>
              <p className="mt-1.5 text-sm text-[#475569]">
                Isolate your entire workspace to Legal Pair or Casual Pair in 1 click across Overview, Vault, and Ledger.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <Search className="h-5 w-5 text-amber-600" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
                Ctrl+K Instant Recall
              </h3>
              <p className="mt-1.5 text-sm text-[#475569]">
                Find any bank, government portal, property document, or social signup with 1-tap email &amp; phone copy.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <Wallet className="h-5 w-5 text-[#0F172A]" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
                3-Bucket Cashflow Ledger
              </h3>
              <p className="mt-1.5 text-sm text-[#475569]">
                Track Income, Expenses, and Savings/Debt allocations linked directly to the accounts behind them.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <Target className="h-5 w-5 text-emerald-700" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
                Goal Milestones
              </h3>
              <p className="mt-1.5 text-sm text-[#475569]">
                Set concrete targets for debt clearance, emergency reserves, or equipment upgrades with live progress rings.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <FileText className="h-5 w-5 text-amber-600" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
                Document &amp; Renewal Tracking
              </h3>
              <p className="mt-1.5 text-sm text-[#475569]">
                Store reference IDs, property tax dates, and subscription renewal reminders without clutter.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <Smartphone className="h-5 w-5 text-[#0F172A]" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
                Web + Android Ready
              </h3>
              <p className="mt-1.5 text-sm text-[#475569]">
                Responsive across mobile, tablet, desktop, and widescreen—designed for 5-second mobile entry.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="security" className="border-t border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-3 2xl:max-w-7xl">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F9FA] p-6">
            <Eye className="h-5 w-5 text-amber-600" />
            <h3 className="mt-4 font-display text-xl font-semibold text-[#0F172A]">
              1-Tap Privacy Shield
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Opening Nivora in public? Tap the Eye icon to mask all rupee amounts, emails, and mobile numbers instantly.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F9FA] p-6">
            <Lock className="h-5 w-5 text-emerald-700" />
            <h3 className="mt-4 font-display text-xl font-semibold text-[#0F172A]">
              Zero Raw Passwords
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Nivora never asks for banking or social passwords. It tracks identity pairs, 2FA SIM reminders, and login hints.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F9FA] p-6">
            <BellRing className="h-5 w-5 text-[#0F172A]" />
            <h3 className="mt-4 font-display text-xl font-semibold text-[#0F172A]">
              Full Data Portability
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Export your ledger to CSV or download a full JSON backup of your vault and goals anytime.
            </p>
          </div>
        </div>
      </section>

      <section id="pricing" className="border-t border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 2xl:max-w-7xl">
          <div className="text-center">
            <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
              Transparent Tiers
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#0F172A]">
              Core security &amp; data portability are always free.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: 'Free',
                price: '₹0',
                desc: 'Complete personal finance & dual-identity vault.',
                items: ['Legal & Casual Pairs', '3-Bucket Ledger & CSV', 'Identity Vault & Recall', 'JSON Backup & 2FA'],
                cta: 'Start Free',
              },
              {
                name: 'Plus',
                price: '₹0',
                desc: 'Unlocked free during early access.',
                items: ['Category Budgets & Alerts', 'Subscription Tracker', 'Net Worth & Investments', 'Financial Calendar'],
                cta: 'Get Plus Free',
              },
              {
                name: 'Intelligence',
                price: '₹0',
                desc: 'Local health & anomaly engine included.',
                items: ['Financial Health Score', 'Cash-Flow Forecast', 'Anomaly Detection', 'Natural-Language Q&A'],
                cta: 'Try Intelligence',
              },
              {
                name: 'Family',
                price: 'Roadmap',
                desc: 'Shared household budgets with private vaults.',
                items: ['Shared Household Goals', 'Role-Based Permissions', 'Private Vault Isolation', 'Multi-Member Ledger'],
                cta: 'Join Waitlist',
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
              >
                <div>
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-lg font-bold text-[#0F172A]">{tier.name}</h3>
                    <span className="font-mono-num text-sm font-bold text-emerald-700">{tier.price}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">{tier.desc}</p>
                  <ul className="mt-4 space-y-2 text-xs text-[#334155]">
                    {tier.items.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => onOpenAuth('signup')}
                  className="mt-5 w-full rounded-xl border border-[#CBD5E1] bg-white py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#0F172A] hover:text-white cursor-pointer"
                >
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-[#E2E8F0] bg-[#F8F9FA] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-[#0F172A]">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-2xl border border-[#E2E8F0] bg-white">
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#0F172A] cursor-pointer"
                  >
                    {item.q}
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="border-t border-[#E2E8F0] px-5 py-3.5 text-sm text-[#475569]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-[#E2E8F0] bg-[#0F172A] py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 2xl:max-w-7xl">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Ready to connect your money and digital identity?
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Create your free workspace in seconds. Configure your Legal and Casual pairs anytime inside Settings.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              onClick={() => onOpenAuth('login')}
              className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-6 py-2.5 text-xs font-semibold text-[#08120E] hover:bg-emerald-300 cursor-pointer"
            >
              Create Free Account
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E2E8F0] bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#64748B] sm:flex-row sm:px-6 2xl:max-w-7xl">
          <span>Nivora — Know your money. Know your identity. Know where everything is connected.</span>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => setLegalModal('privacy')} className="hover:text-[#0F172A] cursor-pointer">
              Privacy Policy
            </button>
            <button onClick={() => setLegalModal('terms')} className="hover:text-[#0F172A] cursor-pointer">
              Terms &amp; Conditions
            </button>
            <button onClick={() => setLegalModal('contact')} className="hover:text-[#0F172A] cursor-pointer">
              Contact &amp; Support
            </button>
            <button onClick={() => onOpenAuth('login')} className="hover:text-[#0F172A] cursor-pointer">
              Sign In
            </button>
            <button onClick={() => onOpenAuth('signup')} className="font-semibold text-[#0F172A] cursor-pointer">
              Get Started
            </button>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/35 px-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                {legalModal === 'privacy'
                  ? 'Privacy Policy'
                  : legalModal === 'terms'
                  ? 'Terms & Conditions'
                  : 'Contact & Support'}
              </h3>
              <button
                onClick={() => setLegalModal(null)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#475569]">
              {legalModal === 'privacy' && (
                <>
                  <p>
                    Nivora stores your financial ledger, identity pairs, and documents strictly scoped to your authenticated user account.
                  </p>
                  <p>
                    We never ask for or store raw banking passwords, UPI PINs, or OTPs. You can export all data as JSON/CSV or permanently delete your account anytime from Settings.
                  </p>
                </>
              )}
              {legalModal === 'terms' && (
                <>
                  <p>
                    Nivora is a personal financial organization and digital identity vault tool. Financial health scores and forecasts are informational estimates, not regulated investment or credit advice.
                  </p>
                  <p>
                    You retain full ownership of all uploaded documents and financial records.
                  </p>
                </>
              )}
              {legalModal === 'contact' && (
                <>
                  <p>
                    Need help with Nivora Web or Android? Reach out via your workspace Settings or open an issue on the project repository.
                  </p>
                  <p className="font-mono-num text-[#0F172A]">
                    Support Email: support@nivora.app
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
