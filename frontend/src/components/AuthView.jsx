import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { api, setToken } from '../utils/api';

export function AuthView({ mode, onSwitchMode, onBackPublic, onAuthSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'forgot') {
      setLoading(true);
      try {
        await api.requestPasswordReset(email.trim());
        setResetSent(true);
      } catch (err) {
        setError(err.message || 'Unable to process request');
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === 'signup'
          ? await api.register({ name: name.trim(), email: email.trim(), password })
          : await api.login({
              email: email.trim(),
              password,
              ...(mfaRequired && mfaCode.trim() ? { mfaCode: mfaCode.trim() } : {}),
            });

      setToken(res.token);
      await onAuthSuccess(res.user);
    } catch (err) {
      if (err.message === 'MFA_REQUIRED') {
        setMfaRequired(true);
        setError('Enter your 6-digit authenticator code or recovery code to continue.');
      } else {
        setError(err.message || 'Authentication failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white px-4 py-3.5 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <button
            onClick={onBackPublic}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Nivora
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] font-display text-xs font-bold text-white">
              N
            </div>
            <span className="font-display text-base font-semibold text-[#0F172A]">Nivora</span>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="mb-6">
            <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
              {mode === 'login'
                ? 'Account Access'
                : mode === 'signup'
                ? 'Create Account'
                : 'Reset Access'}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
              {mode === 'login'
                ? 'Sign in to Nivora'
                : mode === 'signup'
                ? 'Create your account'
                : 'Forgot password'}
            </h1>
            <p className="mt-1.5 text-xs text-[#64748B]">
              {mode === 'login'
                ? 'Access your financial ledger, savings targets, and identity pairs.'
                : mode === 'signup'
                ? 'Start tracking your money and digital identities in one place.'
                : 'Enter your account email to receive a recovery link.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {mode === 'forgot' && resetSent ? (
            <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" />
              <p className="text-sm font-semibold text-[#0F172A]">Reset link sent</p>
              <p className="text-xs text-[#475569]">
                Check <span className="font-mono-num font-medium">{email}</span> for recovery instructions.
              </p>
              <button
                onClick={() => {
                  setResetSent(false);
                  onSwitchMode('login');
                }}
                className="w-full rounded-xl bg-[#0F172A] py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="text-xs font-medium text-[#475569]">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-[#475569]">Email Address</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 font-mono-num text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                />
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-[#475569]">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setMfaRequired(false);
                          setMfaCode('');
                          onSwitchMode('forgot');
                        }}
                        className="text-[11px] font-medium text-emerald-700 hover:underline cursor-pointer"
                      >
                        Forgot?
                      </button>
                    )}
                  </div>
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 font-mono-num text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
              )}

              {mode === 'login' && mfaRequired && (
                <div>
                  <label className="text-xs font-medium text-[#475569]">
                    Authenticator / Recovery Code
                  </label>
                  <input
                    required
                    autoFocus
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="6-digit TOTP or recovery code"
                    className="mt-1 w-full rounded-xl border border-emerald-300 bg-emerald-50/40 px-3.5 py-2.5 font-mono-num text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : mode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#F1F5F9] pt-4 text-center text-xs text-[#64748B]">
            {mode === 'login' ? (
              <>
                New to Nivora?{' '}
                <button
                  onClick={() => {
                    setError('');
                    onSwitchMode('signup');
                  }}
                  className="font-semibold text-[#0F172A] hover:underline cursor-pointer"
                >
                  Create free account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => {
                    setError('');
                    onSwitchMode('login');
                  }}
                  className="font-semibold text-[#0F172A] hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
