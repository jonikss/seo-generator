'use client';

import SeoForm from '@/components/SeoForm';
import StreamProgress from '@/components/StreamProgress';
import SeoResult from '@/components/SeoResult';
import { useSeoStream } from '@/lib/use-seo-stream';

export default function Home() {
  const { state, streamedText, result, error, generate } = useSeoStream();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <header className="mb-16">
          <h1 className="text-4xl font-serif font-bold tracking-tight">
            SEO Generator
          </h1>
          <p className="mt-2 text-zinc-500 text-sm uppercase tracking-widest">
            Product description generator powered by AI
          </p>
          <div className="mt-4 h-px bg-zinc-800" />
        </header>

        <SeoForm onSubmit={generate} isLoading={state === 'streaming'} />

        {state === 'streaming' && (
          <StreamProgress streamedText={streamedText} />
        )}

        {state === 'error' && (
          <div className="mt-12 border border-red-900 p-6">
            <p className="text-xs uppercase tracking-widest text-red-500 mb-2">Error</p>
            <p className="text-red-400 text-sm font-mono">{error}</p>
          </div>
        )}

        {state === 'done' && result && (
          <div className="mt-12">
            <h2 className="text-xs uppercase tracking-widest text-amber-500 mb-6">Result</h2>
            <SeoResult result={result} />
          </div>
        )}
      </div>
    </div>
  );
}
