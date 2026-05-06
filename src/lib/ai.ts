import type { Item } from '@/types';
import { query } from './db';

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

async function generateEmbedding(text: string): Promise<number[]> {
  const response = await fetch(`${OPENROUTER_BASE}/embeddings`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.EMBEDDING_MODEL || 'deepseek/deepseek-embed',
      input: text,
    }),
  });

  if (!response.ok) {
    throw new Error(`Embedding API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data[0].embedding;
}

export async function createEmbedding(text: string): Promise<number[]> {
  return generateEmbedding(text);
}

export async function aiSearch(userQuery: string): Promise<{
  items: Item[];
  explanation: string;
  fallbackUsed: boolean;
}> {
  try {
    const llmResponse = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'deepseek/deepseek-chat',
        messages: [
          {
            role: 'system',
            content: `Extract search filters from the user's inventory query. Return JSON only:
{
  "filters": {
    "name": string | null,
    "location": string | null,
    "category": string | null,
    "tags": string | null,
    "minQuantity": number | null,
    "maxQuantity": number | null
  },
  "searchText": string,
  "isSemantic": boolean,
  "explanation": string
}`,
          },
          { role: 'user', content: userQuery },
        ],
      }),
    });

    if (!llmResponse.ok) throw new Error(`LLM API error: ${llmResponse.statusText}`);

    const llmData = await llmResponse.json();
    const parsed = JSON.parse(llmData.choices[0].message.content);

    const embedding = await generateEmbedding(userQuery);
    const embeddingStr = `[${embedding.join(',')}]`;

    let sql = `
      SELECT i.id, i.name, i.location, i.description, i.sku, i.barcode, i.tags, i.category, i.note, i.quantity, i.created_at, i.updated_at, i.deleted_at
      FROM items i
      WHERE i.deleted_at IS NULL
    `;
    const params: any[] = [embeddingStr];
    let paramIndex = 2;

    if (parsed.filters.name) {
      sql += ` AND i.name ILIKE $${paramIndex}`;
      params.push(`%${parsed.filters.name}%`);
      paramIndex++;
    }
    if (parsed.filters.location) {
      sql += ` AND i.location ILIKE $${paramIndex}`;
      params.push(`%${parsed.filters.location}%`);
      paramIndex++;
    }
    if (parsed.filters.category) {
      sql += ` AND i.category = $${paramIndex}`;
      params.push(parsed.filters.category);
      paramIndex++;
    }
    if (parsed.filters.tags) {
      sql += ` AND $${paramIndex} = ANY(i.tags)`;
      params.push(parsed.filters.tags);
      paramIndex++;
    }
    if (parsed.filters.minQuantity !== null) {
      sql += ` AND i.quantity >= $${paramIndex}`;
      params.push(parsed.filters.minQuantity);
      paramIndex++;
    }
    if (parsed.filters.maxQuantity !== null) {
      sql += ` AND i.quantity <= $${paramIndex}`;
      params.push(parsed.filters.maxQuantity);
      paramIndex++;
    }

    sql += ` ORDER BY distance LIMIT 20`;

    const items = await query<Item>(sql, params);

    return {
      items,
      explanation: parsed.explanation || 'AI search results',
      fallbackUsed: false,
    };
  } catch (error) {
    console.error('AI search failed, falling back to local search:', error);
    const items = await localFallbackSearch(userQuery);
    return {
      items,
      explanation: 'AI search was unavailable. Showing local search results instead.',
      fallbackUsed: true,
    };
  }
}

async function localFallbackSearch(searchText: string): Promise<Item[]> {
  const searchPattern = `%${searchText}%`;
  const columns = 'id, name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at, updated_at, deleted_at';
  const sql = `
    SELECT ${columns} FROM items
    WHERE deleted_at IS NULL
      AND (
        name ILIKE $1
        OR location ILIKE $1
        OR sku ILIKE $1
        OR barcode ILIKE $1
        OR category ILIKE $1
        OR $2 = ANY(tags)
        OR description ILIKE $1
        OR note ILIKE $1
      )
    ORDER BY updated_at DESC
    LIMIT 20
  `;
  return query<Item>(sql, [searchPattern, searchText]);
}

export async function localSearch(searchText: string): Promise<Item[]> {
  const searchPattern = `%${searchText}%`;
  const columns = 'id, name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at, updated_at, deleted_at';
  const sql = `
    SELECT ${columns} FROM items
    WHERE deleted_at IS NULL
      AND (
        name ILIKE $1
        OR location ILIKE $1
        OR sku ILIKE $1
        OR barcode ILIKE $1
        OR category ILIKE $1
        OR $2 = ANY(tags)
        OR description ILIKE $1
        OR note ILIKE $1
      )
    ORDER BY updated_at DESC
    LIMIT $3
    OFFSET $4
  `;
  return query<Item>(sql, [searchPattern, searchText, 50, 0]);
}

export function buildItemEmbeddingText(item: Partial<Item>): string {
  const parts = [
    item.name,
    item.description,
    item.location,
    item.category,
    item.note,
    item.sku,
    ...(item.tags || []),
  ].filter(Boolean);
  return parts.join(' ');
}
