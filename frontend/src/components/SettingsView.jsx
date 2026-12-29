import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Download,
  LogOut,
  Check,
  KeyRound,
  Monitor,
  Smartphone,
  History,
  Trash2,
} from 'lucide-react';
import { api } from '../utils/api';

export function SettingsView({ user, pairs, vaultItems, transactions, goals, onUpdatePairs, onLogout }) {
  const [legalEmail, setLegalEmail] = useState(pairs[0]?.email || '');
  const [legalPhone, setLegalPhone] = useState(pairs[0]?.phone || '');
  const [casualEmail, setCasualEmail] = useState(pairs[1]?.email || '');
  const [casualPhone, setCasualPhone] = useState(pairs[1]?.phone || '');
  const [saved, setSaved] = useState(false);

  const [sessions, setSessions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMessage, setPwMessage] = useState('');
  const [pwError, setPwError] = useState('');

  const [mfaEnabled, setMfaEnabled] = useState(Boolean(user?.mfaEnabled));
  const [mfaSetup, setMfaSetup] = useState(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaMsg, setMfaMsg] = useState('');
  const [mfaErr, setMfaErr] = useState('');

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteErr, setDeleteErr] = useState('');

  useEffect(() => {
    api.getSessions().then(setSessions).catch(() => {});
    api.getAuditLogs().then(setAuditLogs).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await onUpdatePairs([
      { ...pairs[0], email: legalEmail, phone: legalPhone },
      { ...pairs[1], email: casualEmail, phone: casualPhone },
    ]);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwMessage('');
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setPwMessage('Password updated and other sessions revoked.');
      const updated = await api.getSessions();
      setSessions(updated);
    } catch (err) {
      setPwError(err.message || 'Failed to update password');
    }
  };

  const handleRevoke = async (sessionId) => {
    await api.revokeSession(sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  const handleStartMfa = async () => {
    setMfaErr('');
    setMfaMsg('');
    try {
      const data = await api.setupMfa();
      setMfaSetup(data);
    } catch (err) {
      setMfaErr(err.message || 'Unable to start MFA setup');
    }
  };

  const handleEnableMfa = async (e) => {
    e.preventDefault();
    setMfaErr('');
    setMfaMsg('');
    try {
      await api.enableMfa(mfaCode.trim());
      setMfaEnabled(true);
      setMfaSetup(null);
      setMfaCode('');
      setMfaMsg('Two-factor authentication is now enabled.');
      api.getAuditLogs().then(setAuditLogs).catch(() => {});
    } catch (err) {
      setMfaErr(err.message || 'Invalid authenticator code');
    }
  };

  const handleDisableMfa = async (e) => {
    e.preventDefault();
    setMfaErr('');
    setMfaMsg('');
    try {
      await api.disableMfa(mfaCode.trim());
      setMfaEnabled(false);
      setMfaCode('');
      setMfaMsg('Two-factor authentication has been disabled.');
      api.getAuditLogs().then(setAuditLogs).catch(() => {});
    } catch (err) {
      setMfaErr(err.message || 'Invalid code');
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleteErr('');
    try {
      await api.deleteUserAccount(deletePassword);
      await onLogout();
    } catch (err) {
      setDeleteErr(err.message || 'Could not delete account');
    }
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
            Account &amp; Security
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
                type="email"
                value={legalEmail}
                onChange={(e) => setLegalEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#475569]">Legal Mobile</label>
              <input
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
                type="email"
                value={casualEmail}
                onChange={(e) => setCasualEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#475569]">Casual Mobile</label>
              <input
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

      <div className="grid gap-4 md:grid-cols-2">
        <form onSubmit={handleChangePassword} className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <KeyRound className="h-4 w-4 text-emerald-700" />
            Change Password
          </div>
          {pwError && <p className="text-xs font-medium text-rose-700">{pwError}</p>}
          {pwMessage && <p className="text-xs font-medium text-emerald-700">{pwMessage}</p>}
          <div>
            <label className="text-[11px] font-medium text-[#475569]">Current Password</label>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#0F172A] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#475569]">New Password (min 8 chars)</label>
            <input
              required
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs focus:border-[#0F172A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
          >
            Update Password
          </button>
        </form>

        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <Monitor className="h-4 w-4 text-emerald-700" />
            Active Sessions ({sessions.length})
          </div>
          <div className="space-y-2">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#0F172A]">
                    {s.current ? 'Current Device' : 'Active Session'}
                  </p>
                  <p className="truncate font-mono-num text-[10px] text-[#64748B]">
                    {s.ipAddress || 'local'} · {s.createdAt.slice(0, 10)}
                  </p>
                </div>
                {!s.current && (
                  <button
                    onClick={() => handleRevoke(s.id)}
                    className="shrink-0 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
            {sessions.length === 0 && (
              <p className="text-xs text-[#64748B]">No active sessions found.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Smartphone className="h-4 w-4 text-emerald-700" />
              Two-Factor Authentication (TOTP)
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                mfaEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {mfaEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          {mfaErr && <p className="text-xs font-medium text-rose-700">{mfaErr}</p>}
          {mfaMsg && <p className="text-xs font-medium text-emerald-700">{mfaMsg}</p>}

          {!mfaEnabled && !mfaSetup && (
            <div className="space-y-2">
              <p className="text-xs text-[#64748B]">
                Protect your account with an authenticator app (Google Authenticator, Aegis, or 1Password).
              </p>
              <button
                type="button"
                onClick={handleStartMfa}
                className="rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Enable 2FA
              </button>
            </div>
          )}

          {!mfaEnabled && mfaSetup && (
            <form onSubmit={handleEnableMfa} className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div>
                <p className="text-[11px] font-medium text-[#475569]">Secret Key (enter in authenticator app)</p>
                <p className="mt-1 select-all rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 font-mono-num text-xs font-semibold text-[#0F172A]">
                  {mfaSetup.secret}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#475569]">Single-Use Recovery Codes (save safely)</p>
                <div className="mt-1 grid grid-cols-2 gap-1.5">
                  {mfaSetup.recoveryCodes?.map((rc) => (
                    <span
                      key={rc}
                      className="rounded border border-[#E2E8F0] bg-white px-2 py-1 text-center font-mono-num text-[11px] text-[#0F172A]"
                    >
                      {rc}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#475569]">Verify 6-digit Code</label>
                <input
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456"
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  Confirm &amp; Activate
                </button>
                <button
                  type="button"
                  onClick={() => setMfaSetup(null)}
                  className="rounded-full border border-[#CBD5E1] px-4 py-1.5 text-xs font-medium text-[#475569] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {mfaEnabled && (
            <form onSubmit={handleDisableMfa} className="space-y-2.5">
              <p className="text-xs text-[#64748B]">
                Enter a current TOTP or recovery code to disable two-factor authentication.
              </p>
              <div className="flex gap-2">
                <input
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="6-digit code"
                  className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs focus:border-[#0F172A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  Disable 2FA
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <History className="h-4 w-4 text-emerald-700" />
            Security &amp; Login History
          </div>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono-num text-xs font-medium text-[#0F172A]">
                    {log.action}
                  </p>
                  <p className="truncate font-mono-num text-[10px] text-[#64748B]">
                    {log.ipAddress || 'local'} · {log.resourceType}
                  </p>
                </div>
                <span className="shrink-0 font-mono-num text-[10px] text-[#64748B]">
                  {log.createdAt.slice(0, 16).replace('T', ' ')}
                </span>
              </div>
            ))}
            {auditLogs.length === 0 && (
              <p className="text-xs text-[#64748B]">No recent security events.</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
              <Trash2 className="h-4 w-4" />
              Delete Account Permanently
            </div>
            <p className="mt-0.5 text-xs text-rose-700">
              Deletes your profile, vault, ledger, accounts, documents, and active sessions immediately.
            </p>
          </div>
          {!deleteConfirm && (
            <button
              type="button"
              onClick={() => setDeleteConfirm(true)}
              className="shrink-0 rounded-full border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              Delete Account
            </button>
          )}
        </div>
        {deleteConfirm && (
          <form onSubmit={handleDeleteAccount} className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              required
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Confirm your password to delete permanently"
              className="flex-1 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs focus:border-rose-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-full bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
              >
                Confirm Permanent Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirm(false);
                  setDeleteErr('');
                }}
                className="rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#475569] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        {deleteErr && <p className="mt-2 text-xs font-medium text-rose-700">{deleteErr}</p>}
      </div>
    </div>
  );
}
