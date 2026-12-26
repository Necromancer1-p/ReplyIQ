import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockQuery = vi.fn();
const mockEmbedText = vi.fn();

vi.mock('../../src/config/db.js', () => ({
  query: mockQuery,
  pool: { connect: vi.fn() },
}));

vi.mock('../../src/config/gemini.js', () => ({
  embedText: mockEmbedText,
}));

const kbService = await import('../../src/modules/kb/kb.service.js');

describe('kb.service', () => {
  beforeEach(() => {
    mockQuery.mockReset();
    mockEmbedText.mockReset();
  });

  it('creates a KB entry with Gemini embedding scoped to tenantId', async () => {
    mockEmbedText.mockResolvedValueOnce(new Array(768).fill(0.01));
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 'kb-1',
          title: 'Blue Cotton Kurta',
          category: 'product',
          content: 'Price: ₹1,299.',
          created_at: '2026-12-26T10:00:00.000Z',
          updated_at: '2026-12-26T10:00:00.000Z',
        },
      ],
    });

    const entry = await kbService.createEntry('t-1', {
      title: 'Blue Cotton Kurta',
      category: 'product',
      content: 'Price: ₹1,299.',
    });

    expect(entry.id).toBe('kb-1');
    expect(mockQuery.mock.calls[0][1][0]).toBe('t-1');
    expect(mockQuery.mock.calls[0][1][4]).toContain('[');
  });

  it('throws 404 when deleting a non-existent or cross-tenant KB entry', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    await expect(
      kbService.deleteEntry('t-2', '00000000-0000-0000-0000-000000000001'),
    ).rejects.toMatchObject({
      status: 404,
      code: 'KB_ENTRY_NOT_FOUND',
    });
  });

  it('runs hybrid search with RRF when embedding is available', async () => {
    mockEmbedText.mockResolvedValueOnce(new Array(768).fill(0.02));
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 'kb-1',
          title: 'Delhi Shipping',
          category: 'shipping',
          content: '3-5 business days',
          rrf_score: 0.032,
        },
      ],
    });

    const results = await kbService.hybridSearch('t-1', 'ship to Delhi');
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Delhi Shipping');
    expect(mockQuery.mock.calls[0][0]).toContain('keyword_hits');
    expect(mockQuery.mock.calls[0][0]).toContain('vector_hits');
  });
});
