import { getOpenAI } from "./openai";
import { createAdminClient } from "./supabase";
import { logger } from "./logger";

export const generateEmbedding = async (text: string): Promise<number[]> => {
  const openai = getOpenAI();
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text.replace(/\n/g, " "),
    });
    return response.data[0].embedding;
  } catch (error) {
    logger.error("embeddings", "generate failed", {
      error: (error as Error).message,
    });
    throw error;
  }
};

export const storeKnowledge = async (content: string, metadata: unknown) => {
  const supabase = createAdminClient();
  const embedding = await generateEmbedding(content);

  const { error } = await supabase.from("knowledge_vectors").insert({
    content,
    metadata,
    embedding,
  });

  if (error) {
    logger.error("embeddings", "storeKnowledge failed", {
      error: error.message,
    });
    throw error;
  }
};

export const searchKnowledge = async (query: string, limit: number = 3) => {
  const supabase = createAdminClient();
  if (!supabase) return [];

  const queryEmbedding = await generateEmbedding(query);
  if (!queryEmbedding) return [];

  const { data, error } = await supabase.rpc("match_knowledge", {
    query_embedding: queryEmbedding,
    match_threshold: 0.25,
    match_count: limit,
  });

  if (error) {
    logger.error("embeddings", "searchKnowledge failed", {
      error: error.message,
    });
    return [];
  }

  return data;
};
