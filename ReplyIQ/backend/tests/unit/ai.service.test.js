import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockHybridSearch = vi.fn();
const mockGetGeminiClient = vi.fn();

vi.mock('../../src/modules/kb/kb.service.js', () => ({
  hybridSearch: mockHybridSearch,
}));

vi.mock('../../src/config/gemini.js', () => ({
  getGeminiClient: mockGetGeminiClient,
}));

const { generateAutoPilotReply } = await import(
  '../../src/modules/ai/ai.service.js'
);

describe('ai.service', () => {
  beforeEach(() => {
    mockHybridSearch.mockReset();
    mockGetGeminiClient.mockReset();
  });

  it('escalates immediately when customer explicitly asks for a human', async () => {
    const res = await generateAutoPilotReply({
      tenantId: 't-1',
      customerMessage: 'Let me talk to a real person please',
    });

    expect(res.replied).toBe(false);
    expect(res.escalated).toBe(true);
    expect(mockHybridSearch).not.toHaveBeenCalled();
  });

  it('returns grounded AI reply when confidence >= 0.75', async () => {
    mockHybridSearch.mockResolvedValueOnce([
      {
        id: 'kb-1',
        title: 'Delhi Shipping',
        category: 'shipping',
        content: 'We deliver to Delhi in 2-3 business days.',
      },
    ]);
    mockGetGeminiClient.mockReturnValueOnce({
      models: {
        generateContent: vi.fn().mockResolvedValueOnce({
          text: JSON.stringify({
            reply: 'Yes, we deliver to Delhi in 2-3 business days!',
            confidence: 0.94,
            needs_human: false,
            escalation_reason: null,
          }),
        }),
      },
    });

    const res = await generateAutoPilotReply({
      tenantId: 't-1',
      customerMessage: 'Do you ship to Delhi?',
    });

    expect(res.replied).toBe(true);
    expect(res.escalated).toBe(false);
    expect(res.confidence).toBe(0.94);
    expect(res.replyBody).toContain('Delhi');
  });

  it('falls back safely to NEEDS_HUMAN when Gemini throws', async () => {
    mockHybridSearch.mockResolvedValueOnce([
      {
        id: 'kb-1',
        title: 'Kurta',
        category: 'product',
        content: 'Price: ₹1,299',
      },
    ]);
    mockGetGeminiClient.mockReturnValueOnce({
      models: {
        generateContent: vi.fn().mockRejectedValueOnce(new Error('Timeout')),
      },
    });

    const res = await generateAutoPilotReply({
      tenantId: 't-1',
      customerMessage: 'What is the price?',
    });

    expect(res.replied).toBe(false);
    expect(res.escalated).toBe(true);
    expect(res.escalationReason).toBe('AI service temporarily unavailable');
  });

  it('retries with fallback model when primary model returns 503', async () => {
    mockHybridSearch.mockResolvedValueOnce([
      {
        id: 'kb-1',
        title: 'Kurta',
        category: 'product',
        content: 'Price: ₹1,299',
      },
    ]);

    const err503 = Object.assign(new Error('503 UNAVAILABLE'), { status: 503 });
    const generateContent = vi
      .fn()
      .mockRejectedValueOnce(err503)
      .mockResolvedValueOnce({
        text: JSON.stringify({
          reply: 'The Blue Cotton Kurta is ₹1,299.',
          confidence: 0.92,
          needs_human: false,
          escalation_reason: null,
        }),
      });

    mockGetGeminiClient.mockReturnValueOnce({
      models: { generateContent },
    });

    const res = await generateAutoPilotReply({
      tenantId: 't-1',
      customerMessage: 'What is the price?',
    });

    expect(generateContent).toHaveBeenCalledTimes(2);
    expect(generateContent.mock.calls[0][0].model).toBe('gemini-3.5-flash-lite');
    expect(generateContent.mock.calls[1][0].model).toBe('gemini-3.5-flash');
    expect(res.replied).toBe(true);
    expect(res.replyBody).toContain('1,299');
  });
});
