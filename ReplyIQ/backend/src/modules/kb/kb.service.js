import { query } from '../../config/db.js';
import { embedText } from '../../config/gemini.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../middleware/errorHandler.js';

function formatEntry(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toVectorLiteral(values) {
  if (!values) return null;
  return `[${values.join(',')}]`;
}

export async function listEntries(tenantId, category) {
  const params = [tenantId];
  let sql = `
    SELECT id, title, category, content, created_at, updated_at
    FROM kb_entries
    WHERE tenant_id = $1
  `;

  if (category) {
    params.push(category);
    sql += ' AND category = $2';
  }

  sql += ' ORDER BY updated_at DESC';

  const result = await query(sql, params);
  return result.rows.map(formatEntry);
}

export async function createEntry(tenantId, { title, category, content }) {
  const embedding = await embedText(`${title}\n${content}`);
  const vectorLiteral = toVectorLiteral(embedding);

  const result = await query(
    `INSERT INTO kb_entries (tenant_id, title, category, content, embedding)
     VALUES ($1, $2, $3, $4, $5::vector)
     RETURNING id, title, category, content, created_at, updated_at`,
    [tenantId, title.trim(), category, content.trim(), vectorLiteral],
  );

  logger.info(
    { source: 'kb/create', tenantId, entryId: result.rows[0].id, category },
    'Knowledge Base entry created',
  );

  return formatEntry(result.rows[0]);
}

export async function updateEntry(tenantId, id, updates) {
  const existingRes = await query(
    `SELECT id, title, category, content
     FROM kb_entries
     WHERE id = $1 AND tenant_id = $2`,
    [id, tenantId],
  );

  if (existingRes.rows.length === 0) {
    throw new AppError(
      404,
      'KB_ENTRY_NOT_FOUND',
      'Knowledge Base entry not found',
    );
  }

  const current = existingRes.rows[0];
  const nextTitle = updates.title?.trim() ?? current.title;
  const nextCategory = updates.category ?? current.category;
  const nextContent = updates.content?.trim() ?? current.content;

  const embedding = await embedText(`${nextTitle}\n${nextContent}`);
  const vectorLiteral = toVectorLiteral(embedding);

  const result = await query(
    `UPDATE kb_entries
     SET title = $1,
         category = $2,
         content = $3,
         embedding = COALESCE($4::vector, embedding),
         updated_at = NOW()
     WHERE id = $5 AND tenant_id = $6
     RETURNING id, title, category, content, created_at, updated_at`,
    [nextTitle, nextCategory, nextContent, vectorLiteral, id, tenantId],
  );

  logger.info(
    { source: 'kb/update', tenantId, entryId: id },
    'Knowledge Base entry updated',
  );

  return formatEntry(result.rows[0]);
}

export async function deleteEntry(tenantId, id) {
  const result = await query(
    `DELETE FROM kb_entries
     WHERE id = $1 AND tenant_id = $2
     RETURNING id`,
    [id, tenantId],
  );

  if (result.rows.length === 0) {
    throw new AppError(
      404,
      'KB_ENTRY_NOT_FOUND',
      'Knowledge Base entry not found',
    );
  }

  logger.info(
    { source: 'kb/delete', tenantId, entryId: id },
    'Knowledge Base entry deleted',
  );

  return { deleted: true, id };
}

export async function hybridSearch(tenantId, queryText, limit = 6) {
  const trimmedQuery = queryText.trim();
  if (!trimmedQuery) return [];

  const embedding = await embedText(trimmedQuery);
  const vectorLiteral = toVectorLiteral(embedding);

  if (vectorLiteral) {
    const result = await query(
      `WITH keyword_hits AS (
         SELECT id,
                ROW_NUMBER() OVER (
                  ORDER BY ts_rank_cd(search_vector, plainto_tsquery('english', $2)) DESC
                ) AS rank
         FROM kb_entries
         WHERE tenant_id = $1
           AND search_vector @@ plainto_tsquery('english', $2)
         LIMIT 12
       ),
       vector_hits AS (
         SELECT id,
                ROW_NUMBER() OVER (ORDER BY embedding <=> $3::vector ASC) AS rank
         FROM kb_entries
         WHERE tenant_id = $1
           AND embedding IS NOT NULL
         LIMIT 12
       ),
       combined AS (
         SELECT COALESCE(k.id, v.id) AS id,
                (COALESCE(1.0 / (60 + k.rank), 0.0) + COALESCE(1.0 / (60 + v.rank), 0.0)) AS rrf_score
         FROM keyword_hits k
         FULL OUTER JOIN vector_hits v ON k.id = v.id
       )
       SELECT e.id, e.title, e.category, e.content, c.rrf_score
       FROM combined c
       JOIN kb_entries e ON e.id = c.id
       WHERE e.tenant_id = $1
       ORDER BY c.rrf_score DESC
       LIMIT $4`,
      [tenantId, trimmedQuery, vectorLiteral, limit],
    );

    if (result.rows.length > 0) {
      return result.rows;
    }
  }

  // Fallback to full-text search when embeddings are unavailable
  const ftsResult = await query(
    `SELECT id, title, category, content,
            ts_rank_cd(search_vector, plainto_tsquery('english', $2)) AS rrf_score
     FROM kb_entries
     WHERE tenant_id = $1
       AND search_vector @@ plainto_tsquery('english', $2)
     ORDER BY rrf_score DESC
     LIMIT $3`,
    [tenantId, trimmedQuery, limit],
  );

  if (ftsResult.rows.length > 0) {
    return ftsResult.rows;
  }

  // Small-KB fallback: return top entries for the tenant so Gemini can evaluate directly
  const fallbackResult = await query(
    `SELECT id, title, category, content, 0.0 AS rrf_score
     FROM kb_entries
     WHERE tenant_id = $1
     ORDER BY updated_at DESC
     LIMIT $2`,
    [tenantId, limit],
  );

  return fallbackResult.rows;
}
