// Section 5, lesson 3 — Text embeddings
//
// Anthropic has no embedding model, so the course uses Voyage AI (separate
// account, VOYAGE_API_KEY in .env — the client reads it from there).
import { VoyageAIClient } from 'voyageai'

const voyage = new VoyageAIClient()

// The course uses voyage-3-large; voyage-4-large is its successor
// (better retrieval, same 1024 dimensions by default).
export const embeddingModel = 'voyage-4-large'

// Python: generate_embedding(text, model="voyage-3-large", input_type="query")
// input_type: 'query' for a search question, 'document' for a chunk being
// indexed — Voyage adds a different hidden prompt for each.
export const generateEmbedding = async (
  text: string,
  { inputType = 'query' }: { inputType?: 'query' | 'document' } = {}
) => {
  const result = await voyage.embed({
    input: [text],
    model: embeddingModel,
    inputType,
  })

  const embedding = result.data?.[0]?.embedding
  if (!embedding) {
    throw new Error('Voyage returned no embedding')
  }
  return embedding
}
