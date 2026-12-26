import { GoogleGenAI } from '@google/genai';

import { env } from './env.js';
import { logger } from './logger.js';

let client = null;

export function getGeminiClient() {
  if (!env.GEMINI_API_KEY) {
    return null;
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }
  return client;
}

export async function embedText(text) {
  const ai = getGeminiClient();
  if (!ai) {
    logger.warn(
      { source: 'config/gemini' },
      'GEMINI_API_KEY not configured; skipping vector embedding',
    );
    return null;
  }

  try {
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: text,
      config: { outputDimensionality: 768 },
    });

    const values = response?.embeddings?.[0]?.values;
    if (!Array.isArray(values) || values.length !== 768) {
      logger.warn(
        { source: 'config/gemini', length: values?.length },
        'Unexpected embedding dimensions from Gemini',
      );
      return null;
    }

    return values;
  } catch (err) {
    logger.warn(
      { source: 'config/gemini', err: err.message },
      'Gemini embedding failed; falling back to keyword search',
    );
    return null;
  }
}
