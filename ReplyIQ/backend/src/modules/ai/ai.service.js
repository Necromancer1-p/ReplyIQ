import { Type } from '@google/genai';

import { getGeminiClient } from '../../config/gemini.js';
import { logger } from '../../config/logger.js';
import { hybridSearch } from '../kb/kb.service.js';

const CONFIDENCE_THRESHOLD = 0.75;
const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-3.5-flash';

function isTransientError(err) {
  const status = err?.status;
  const msg = String(err?.message || '');
  return (
    status === 503 ||
    status === 429 ||
    msg.includes('"code":503') ||
    msg.includes('"code":429') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

async function generateWithFallback(ai, prompt) {
  const config = {
    temperature: 0.2,
    responseMimeType: 'application/json',
    responseSchema: RESPONSE_SCHEMA,
  };

  try {
    return await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents: prompt,
      config,
    });
  } catch (err) {
    if (!isTransientError(err)) throw err;
    logger.warn(
      { source: 'ai/service', model: PRIMARY_MODEL, fallback: FALLBACK_MODEL },
      'Primary Gemini model transiently unavailable; retrying with fallback model',
    );
    return await ai.models.generateContent({
      model: FALLBACK_MODEL,
      contents: prompt,
      config,
    });
  }
}

const EXPLICIT_HUMAN_PATTERNS = [
  /\btalk to (a )?(human|person|agent|owner|someone|representative)\b/i,
  /\breal person\b/i,
  /\bhuman agent\b/i,
  /\bspeak to (the )?owner\b/i,
];

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    confidence: { type: Type.NUMBER },
    needs_human: { type: Type.BOOLEAN },
    escalation_reason: { type: Type.STRING, nullable: true },
  },
  required: ['reply', 'confidence', 'needs_human'],
};

export async function generateAutoPilotReply({
  tenantId,
  customerMessage,
  history = [],
}) {
  if (EXPLICIT_HUMAN_PATTERNS.some((pattern) => pattern.test(customerMessage))) {
    return {
      replied: false,
      escalated: true,
      confidence: 1.0,
      replyBody: null,
      escalationReason: 'Customer explicitly requested a human agent',
    };
  }

  const kbMatches = await hybridSearch(tenantId, customerMessage, 6);
  if (kbMatches.length === 0) {
    return {
      replied: false,
      escalated: true,
      confidence: 0,
      replyBody: null,
      escalationReason: 'No Knowledge Base entries found for workspace',
    };
  }

  const ai = getGeminiClient();
  if (!ai) {
    logger.warn(
      { source: 'ai/service', tenantId },
      'GEMINI_API_KEY not configured; escalating thread to NEEDS_HUMAN',
    );
    return {
      replied: false,
      escalated: true,
      confidence: null,
      replyBody: null,
      escalationReason: 'AI service unavailable (GEMINI_API_KEY not configured)',
    };
  }

  const kbContext = kbMatches
    .map(
      (entry, idx) =>
        `[${idx + 1}] (${entry.category}) ${entry.title}: ${entry.content}`,
    )
    .join('\n');

  const recentHistory = history
    .slice(-6)
    .map((m) => `${m.senderType}: ${m.body}`)
    .join('\n');

  const prompt = [
    'You are ReplyIQ AI Auto-Pilot for a retail/MSME shop.',
    'Answer ONLY using the Knowledge Base below. Never invent prices, stock, or policies.',
    'Escalate (set needs_human=true) if ANY of these apply:',
    '1) The answer is not clearly in the Knowledge Base (confidence < 0.75).',
    '2) The customer mentions refunds, cancellations, missing/delayed orders, damaged items, or payment failures.',
    '3) The customer expresses anger, frustration, or negative sentiment.',
    '4) The customer asks for a human/owner.',
    '',
    'Knowledge Base:',
    kbContext,
    '',
    recentHistory ? `Recent Conversation:\n${recentHistory}\n` : '',
    `Latest Customer Message: ${customerMessage}`,
  ].join('\n');

  try {
    const response = await generateWithFallback(ai, prompt);

    const parsed = JSON.parse(response.text);
    const confidence =
      typeof parsed.confidence === 'number' ? parsed.confidence : 0;
    const shouldEscalate =
      Boolean(parsed.needs_human) || confidence < CONFIDENCE_THRESHOLD;

    if (shouldEscalate || !parsed.reply?.trim()) {
      return {
        replied: false,
        escalated: true,
        confidence,
        replyBody: null,
        escalationReason:
          parsed.escalation_reason ||
          'Low confidence or sensitive query requiring human attention',
      };
    }

    return {
      replied: true,
      escalated: false,
      confidence,
      replyBody: parsed.reply.trim(),
      escalationReason: null,
    };
  } catch (err) {
    logger.error(
      { source: 'ai/service', tenantId, err: err.message },
      'Gemini generation failed; falling back to NEEDS_HUMAN',
    );
    return {
      replied: false,
      escalated: true,
      confidence: null,
      replyBody: null,
      escalationReason: 'AI service temporarily unavailable',
    };
  }
}
