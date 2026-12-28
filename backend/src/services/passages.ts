import { passage, type Hit, type Turn } from '@clarityai/shared/search';
import { cosineSimilarity, embedMany, type EmbeddingModel } from 'ai';

/** Rank turns by meaning. Problems here are not fatal, because the keyword search still works. */
export async function byMeaning(question: string, turns: Turn[], model: EmbeddingModel): Promise<string[]> {
  const { embeddings } = await embedMany({ model, values: [question, ...turns.map(passage)], maxRetries: 1 });
  const [asked, ...rest] = embeddings;
  return rest.map((v, i) => ({ id: turns[i].id, score: cosineSimilarity(v, asked) })).sort((a, b) => b.score - a.score).map((r) => r.id);
}

/** The turns found, each with the one before and after it, in the order they were said. */
export function withContext(hits: Hit[], turns: Turn[]): Turn[] {
  const wanted = new Set<number>();
  for (const hit of hits) {
    const i = turns.findIndex((t) => t.id === hit.id);
    for (const j of [i - 1, i, i + 1]) if (turns[j]?.meeting === turns[i].meeting) wanted.add(j);
  }
  return [...wanted].sort((a, b) => a - b).map((i) => turns[i]);
}
