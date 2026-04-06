'use client';

import { useEffect, useState } from 'react';

interface Props {
  streamedText: string;
}

export default function StreamProgress({ streamedText }: Props) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      setElapsed((Date.now() - start) / 1000);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const displayText = streamedText.slice(-100);

  return (
    <div className="border border-zinc-700 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-amber-500">
          Generating...
        </span>
        <span className="text-xs text-zinc-500 font-mono">
          {elapsed.toFixed(1)}s
        </span>
      </div>

      <div className="w-full h-1 bg-zinc-800 overflow-hidden">
        <div className="h-full bg-amber-500 animate-pulse" style={{ width: '60%' }} />
      </div>

      {displayText && (
        <p className="text-zinc-500 text-sm font-mono leading-relaxed truncate">
          {displayText}
        </p>
      )}
    </div>
  );
}
