'use client';

import { useState } from 'react';
import type { SeoOutput } from '@/types/seo';

interface Props {
  result: SeoOutput;
}

function CharCount({ current, min, max }: { current: number; min?: number; max?: number }) {
  const outOfRange = (min && current < min) || (max && current > max);
  return (
    <span className={`text-xs font-mono ${outOfRange ? 'text-red-500' : 'text-zinc-600'}`}>
      {current} chars{min && max ? ` (${min}–${max})` : max ? ` (max ${max})` : ''}
    </span>
  );
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      onClick={handleCopy}
      className="text-xs uppercase tracking-wider text-zinc-500 hover:text-amber-500 transition-colors"
    >
      {copied ? 'Copied!' : label ?? 'Copy'}
    </button>
  );
}

export default function SeoResult({ result }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="border border-zinc-700 p-5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest text-amber-500">SEO Title</span>
          <div className="flex items-center gap-3">
            <CharCount current={result.title.length} max={60} />
            <CopyButton text={result.title} />
          </div>
        </div>
        <p className="text-zinc-100 font-semibold">{result.title}</p>
      </div>

      {/* Meta Description */}
      <div className="border border-zinc-700 p-5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest text-amber-500">Meta Description</span>
          <div className="flex items-center gap-3">
            <CharCount current={result.meta_description.length} min={120} max={160} />
            <CopyButton text={result.meta_description} />
          </div>
        </div>
        <p className="text-zinc-300 text-sm leading-relaxed">{result.meta_description}</p>
      </div>

      {/* H1 */}
      <div className="border border-zinc-700 p-5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest text-amber-500">H1</span>
          <CopyButton text={result.h1} />
        </div>
        <p className="text-zinc-100 text-lg">{result.h1}</p>
      </div>

      {/* Description */}
      <div className="border border-zinc-700 p-5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest text-amber-500">Description</span>
          <CopyButton text={result.description} />
        </div>
        <div className={`text-zinc-300 text-sm leading-relaxed font-mono ${!expanded ? 'line-clamp-3' : ''}`}>
          {result.description}
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-amber-500 hover:text-amber-400 transition-colors"
        >
          {expanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      {/* Bullets */}
      <div className="border border-zinc-700 p-5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest text-amber-500">Key Benefits</span>
          <CopyButton text={result.bullets.join('\n')} />
        </div>
        <ol className="list-decimal list-inside space-y-1 text-zinc-300 text-sm">
          {result.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ol>
      </div>

      <div className="flex justify-end">
        <CopyButton text={JSON.stringify(result, null, 2)} label="Copy All as JSON" />
      </div>
    </div>
  );
}
