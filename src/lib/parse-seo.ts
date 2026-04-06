import type { SeoOutput } from '@/types/seo';
import { SeoJsonParseError } from './errors';

export function extractJson(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw);
  } catch {
    // continue
  }

  const fenceMatch = raw.match(/```json?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1]);
    } catch {
      // continue
    }
  }

  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(raw.slice(start, end + 1));
    } catch {
      // continue
    }
  }

  throw new SeoJsonParseError(raw);
}

export function normalizeSeoOutput(obj: Record<string, unknown>): SeoOutput {
  return {
    title: String(obj.title ?? ''),
    meta_description: String(obj.meta_description ?? ''),
    h1: String(obj.h1 ?? ''),
    description: String(obj.description ?? ''),
    bullets: Array.isArray(obj.bullets)
      ? obj.bullets.map(String)
      : String(obj.bullets ?? '').split(',').map((s: string) => s.trim()).filter(Boolean),
  };
}
