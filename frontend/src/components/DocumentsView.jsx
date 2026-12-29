import React, { useState } from 'react';
import { FileText, Upload, Download, Trash2 } from 'lucide-react';
import { PairBadge } from './PairBadge';

export function DocumentsView({ documents, onUpload, onDownload, onDelete }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Identity');
  const [pairId, setPairId] = useState('legal');
  const [expiryDate, setExpiryDate] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', title.trim() || file.name);
      fd.append('category', category);
      fd.append('pairId', pairId);
      fd.append('expiryDate', expiryDate);
      await onUpload(fd);
      setTitle('');
      setExpiryDate('');
      setFile(null);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-num text-[11px] uppercase tracking-wider text-emerald-700">
          Private Storage (PDF, PNG, JPEG · Max 5MB)
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Document Vault
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5"
      >
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Document title (e.g., PAN, Deed)"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
          >
            <option>Identity</option>
            <option>Banking</option>
            <option>Tax</option>
            <option>Insurance</option>
            <option>Property</option>
            <option>Loan</option>
            <option>Investment</option>
          </select>
          <select
            value={pairId}
            onChange={(e) => setPairId(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
          >
            <option value="legal">Legal Pair</option>
            <option value="casual">Casual Pair</option>
          </select>
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            title="Optional expiry date"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono-num text-xs"
          />
          <input
            required
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5" />
          {uploading ? 'Uploading...' : 'Upload Securely'}
        </button>
      </form>

      {documents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No private documents uploaded yet</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Files are validated by signature and stored privately per user.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {documents.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="rounded-xl bg-[#F1F5F9] p-2.5 text-[#0F172A]">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#0F172A]">{d.title}</p>
                    <PairBadge pairId={d.pairId} size="xs" />
                  </div>
                  <p className="mt-0.5 truncate font-mono-num text-[11px] text-[#64748B]">
                    {d.category} · {Math.round(d.sizeBytes / 1024)} KB
                    {d.expiryDate ? ` · Exp: ${d.expiryDate}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={() => onDownload(d.id, d.filename)}
                  className="rounded-lg border border-[#E2E8F0] p-2 text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                  title="Download"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDelete(d.id)}
                  className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
