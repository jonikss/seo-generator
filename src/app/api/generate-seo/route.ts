import { callFlowisePrediction } from '@/lib/flowise';
import { SeoOutputSchema } from '@/lib/seo-schema';
import { extractJson, normalizeSeoOutput } from '@/lib/parse-seo';
import { createSseSender, SSE_HEADERS } from '@/lib/sse';
import type { SeoInput } from '@/types/seo';

export async function POST(request: Request) {
  let body: SeoInput;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { product_name, category, keywords } = body;
  if (
    !product_name?.trim() || product_name.trim().length < 2 ||
    !category?.trim() || category.trim().length < 2 ||
    !keywords?.trim()
  ) {
    return new Response(
      JSON.stringify({ error: 'All fields are required (product_name, category, keywords)' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const stream = new ReadableStream({
    async start(controller) {
      const send = createSseSender(controller);

      try {
        send({ type: 'token', value: 'Generating...' });

        const abortController = new AbortController();
        const onClientDisconnect = () => abortController.abort();
        request.signal.addEventListener('abort', onClientDisconnect);

        let raw: string;
        try {
          raw = await callFlowisePrediction(
            { product_name: product_name.trim(), category: category.trim(), keywords: keywords.trim() },
            abortController.signal
          );
        } finally {
          request.signal.removeEventListener('abort', onClientDisconnect);
        }

        const parsed = extractJson(raw);
        const normalized = normalizeSeoOutput(parsed);
        const validated = SeoOutputSchema.parse(normalized);

        const desc = validated.description;
        const chunkSize = 20;
        let streamed = '';
        for (let i = 0; i < desc.length; i += chunkSize) {
          streamed += desc.slice(i, i + chunkSize);
          send({ type: 'token', value: streamed });
          await new Promise((r) => setTimeout(r, 30));
        }

        send({ type: 'done', result: validated });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Internal server error';
        send({ type: 'error', message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: SSE_HEADERS });
}
