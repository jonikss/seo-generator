export function sseEvent(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export function createSseSender(controller: ReadableStreamDefaultController) {
  const encoder = new TextEncoder();
  return (data: unknown) => controller.enqueue(encoder.encode(sseEvent(data)));
}

export const SSE_HEADERS = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache',
  Connection: 'keep-alive',
} as const;
