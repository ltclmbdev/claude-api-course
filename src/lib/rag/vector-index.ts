// Section 5, lesson 5 — Implementing the RAG flow
//
// A minimal in-memory vector database: keeps vectors with their metadata
// (here, the chunk text) and returns the k closest to a query vector.
// Real ones (pgvector, Pinecone, Chroma…) do the same, plus persistence and
// indexes that avoid comparing against every vector.
//
// Python: VectorIndex() with add_vector(embedding, metadata) and
// search(query, k).

const dot = (a: number[], b: number[]) =>
  a.reduce((sum, value, i) => sum + value * b[i]!, 0)

const norm = (vector: number[]) => Math.sqrt(dot(vector, vector))

// 1 - cosine similarity: 0 = same direction, 1 = unrelated, 2 = opposite.
// Voyage vectors are already normalized (length 1), so the division
// changes nothing for them — it keeps the function right for any vectors.
export const cosineDistance = (a: number[], b: number[]) =>
  1 - dot(a, b) / (norm(a) * norm(b))

export const createVectorIndex = <Metadata>() => {
  const entries: { vector: number[]; metadata: Metadata }[] = []

  return {
    add: (vector: number[], metadata: Metadata) => {
      if (entries[0] && entries[0].vector.length !== vector.length) {
        throw new Error(
          `Vector has ${vector.length} dimensions, the index has ${entries[0].vector.length}`
        )
      }
      entries.push({ vector, metadata })
    },

    // Compares the query with every stored vector — fine for a few hundred
    // chunks, too slow for millions (that's what real vector DBs solve).
    search: (query: number[], k = 3) =>
      entries
        .map(({ vector, metadata }) => ({
          metadata,
          distance: cosineDistance(query, vector),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, k),

    get size() {
      return entries.length
    },
  }
}
