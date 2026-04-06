'use client';

import { useState, useRef, useCallback } from 'react';
import type { SeoInput, SeoOutput, StreamChunk } from '@/types/seo';

type State = 'idle' | 'streaming' | 'done' | 'error';

export function useSeoStream() {
  const [state, setState] = useState<State>('idle');
  const [streamedText, setStreamedText] = useState('');
  const [result, setResult] = useState<SeoOutput | null>(null);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const generate = useCallback(async (input: SeoInput) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState('streaming');
    setStreamedText('');
    setResult(null);
    setError('');

    try {
      const response = await fetch('/api/generate-seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: controller.signal,
      });

      if (!response.ok && !response.headers.get('content-type')?.includes('text/event-stream')) {
        const err = await response.json();
        throw new Error(err.error || `HTTP ${response.status}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith('data: ')) continue;

          try {
            const chunk: StreamChunk = JSON.parse(line.slice(6));
            switch (chunk.type) {
              case 'token':
                setStreamedText(chunk.value);
                break;
              case 'done':
                setResult(chunk.result);
                setState('done');
                break;
              case 'error':
                setError(chunk.message);
                setState('error');
                break;
            }
          } catch {
            // skip malformed SSE
          }
        }
      }

      setState((prev) => {
        if (prev === 'streaming') {
          setError('Stream ended unexpectedly');
          return 'error';
        }
        return prev;
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  }, []);

  return { state, streamedText, result, error, generate };
}
