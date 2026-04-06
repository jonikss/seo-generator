import type { SeoInput } from "@/types/seo";
import { FlowiseEmptyResponseError, FlowiseTimeoutError } from "./errors";

const FLOWISE_API_URL = process.env.FLOWISE_API_URL ?? "";
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY ?? "";
const FLOWISE_TIMEOUT_MS = Number(process.env.FLOWISE_TIMEOUT_MS ?? 30000);

export async function callFlowisePrediction(
  input: SeoInput,
  signal: AbortSignal,
): Promise<string> {
  const url = FLOWISE_API_URL;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (FLOWISE_API_KEY) {
    headers["Authorization"] = `Bearer ${FLOWISE_API_KEY}`;
  }

  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal.addEventListener("abort", onAbort);
  const timeout = setTimeout(() => controller.abort(), FLOWISE_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        question: [
          `Product name: ${input.product_name}`,
          `Category: ${input.category}`,
          `Target keywords: ${input.keywords}`,
        ].join("\n"),
        overrideConfig: {
          temperature: 0.3,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Flowise returned HTTP ${response.status}: ${await response.text()}`,
      );
    }

    const data = await response.json();

    if (data?.json && typeof data.json === "object") {
      return JSON.stringify(data.json);
    }

    const text: string = data?.text ?? "";
    if (!text.trim()) {
      throw new FlowiseEmptyResponseError();
    }

    return text;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new FlowiseTimeoutError(FLOWISE_TIMEOUT_MS);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", onAbort);
  }
}

export { FLOWISE_TIMEOUT_MS };
