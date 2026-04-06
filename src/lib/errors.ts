export class FlowiseTimeoutError extends Error {
  constructor(ms: number) {
    super(`Flowise request timed out after ${ms}ms`);
    this.name = 'FlowiseTimeoutError';
  }
}

export class FlowiseEmptyResponseError extends Error {
  constructor() {
    super('Flowise returned an empty response');
    this.name = 'FlowiseEmptyResponseError';
  }
}

export class SeoJsonParseError extends Error {
  constructor(raw: string) {
    super(`Failed to parse LLM response as valid SEO JSON. Raw: ${raw.slice(0, 200)}`);
    this.name = 'SeoJsonParseError';
  }
}
