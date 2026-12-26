import React from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';

export function PairBadge({ pairId, size = 'sm' }) {
  const isLegal = pairId === 'legal';
  const padding = size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-mono-num font-medium tracking-tight ${padding} ${
        isLegal
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-amber-200 bg-amber-50 text-amber-800'
      }`}
    >
      {isLegal ? <ShieldCheck className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
      {isLegal ? 'Legal Pair' : 'Casual Pair'}
    </span>
  );
}
