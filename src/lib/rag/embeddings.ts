// Section 5, lesson 3 — Text embeddings
//
// Anthropic has no embedding model, so the course uses Voyage AI (separate
// account, VOYAGE_API_KEY in .env — the client reads it from there).
import { VoyageAIClient } from 'voyageai'

const voyage = new VoyageAIClient()

// The course uses voyage-3-large; voyage-4-large is its successor
// (better retrieval, same 1024 dimensions by default).
export const embeddingModel = 'voyage-4-large'

type EmbeddingOptions = { inputType?: 'query' | 'document' }

// Lesson 5: many texts in one request — the course's generate_embedding
// takes a string or a list; here that's two functions.
// input_type: 'query' for a search question, 'document' for a chunk being
// indexed — Voyage adds a different hidden prompt for each.
export const generateEmbeddings = async (
  texts: string[],
  { inputType = 'query' }: EmbeddingOptions = {}
) => {
  const result = await voyage.embed({
    input: texts,
    model: embeddingModel,
    inputType,
  })

  // Sorted by index, so embeddings[i] always belongs to texts[i].
  const embeddings = [...(result.data ?? [])]
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((item) => item.embedding)

  if (embeddings.length !== texts.length || embeddings.some((e) => !e)) {
    throw new Error('Voyage returned fewer embeddings than texts')
  }
  return embeddings as number[][]
}

// Python: generate_embedding(text, model="voyage-3-large", input_type="query")
export const generateEmbedding = async (
  text: string,
  options: EmbeddingOptions = {}
) => {
  const [embedding] = await generateEmbeddings([text], options)
  return embedding!
}
