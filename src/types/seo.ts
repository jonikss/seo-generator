export interface SeoInput {
  product_name: string;
  category: string;
  keywords: string;
}

export interface SeoOutput {
  title: string;
  meta_description: string;
  h1: string;
  description: string;
  bullets: string[];
}

export type StreamChunk =
  | { type: 'token'; value: string }
  | { type: 'done'; result: SeoOutput }
  | { type: 'error'; message: string };
