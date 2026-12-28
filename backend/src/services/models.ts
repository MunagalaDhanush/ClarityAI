import { createGoogle } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import type { EmbeddingModel, LanguageModel } from 'ai';

/** `free` marks a plan where the service may use and read what it is sent. The app then warns before sending. */
export type Models = { name: string; language: LanguageModel; embedding: EmbeddingModel | null; free?: boolean };

/**
 * Pick the AI service from the environment. Returns null when none is set up, and the app then works without AI.
 * Groq has no embedding models, so with Groq questions use the keyword search only.
 */
export function models(env: NodeJS.ProcessEnv = process.env): Models | null {
  if (env.GEMINI_API_KEY) {
    const google = createGoogle({ apiKey: env.GEMINI_API_KEY }), id = env.ANSWER_MODEL || 'gemini-3.5-flash-lite';
    return { name: `${id} on Google Gemini`, language: google(id), embedding: google.embedding(env.EMBEDDING_MODEL || 'gemini-embedding-2'), free: env.GEMINI_PAID !== 'true' };
  }
  if (env.GROQ_API_KEY) {
    const id = env.ANSWER_MODEL || 'openai/gpt-oss-120b';
    return { name: `${id} on Groq`, language: createGroq({ apiKey: env.GROQ_API_KEY })(id), embedding: null };
  }
  if (env.AI_GATEWAY_API_KEY || env.VERCEL_OIDC_TOKEN) {
    const id = env.ANSWER_MODEL || 'openai/gpt-oss-120b';
    return { name: `${id} on Vercel AI Gateway`, language: id, embedding: env.EMBEDDING_MODEL || 'openai/text-embedding-3-small' };
  }
  return null;
}
