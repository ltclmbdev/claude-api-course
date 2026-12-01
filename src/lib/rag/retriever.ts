// Section 5, lesson 7 — A Multi-Index RAG pipeline
//
// Semantic search finds meaning, BM25 finds exact words; each misses what
// the other catches. The Retriever runs both and merges their rankings
// with Reciprocal Rank Fusion.
import { createBm25Index } from './bm25.ts'
import { generateEmbedding, generateEmbeddings } from './embeddings.ts'
import { createVectorIndex } from './vector-index.ts'

export type Document = { content: string }

// The shared interface (the course's SearchIndex): anything that can take
// documents and return them best-first can join the Retriever.
// The scores of different indexes aren't comparable — only the order is used.
export type SearchIndex = {
  name: string
  addDocuments: (documents: Document[]) => Promise<void>
  search: (query: string, k: number) => Promise<Document[]>
}

export const createSemanticIndex = (): SearchIndex => {
  const store = createVectorIndex<Document>()
  return {
    name: 'semantic',
    // One Voyage request for all documents, not one per document.
    addDocuments: async (documents) => {
      const embeddings = await generateEmbeddings(
        documents.map(({ content }) => content),
        { inputType: 'document' }
      )
      embeddings.forEach((embedding, i) => store.add(embedding, documents[i]!))
    },
    search: async (query, k) =>
      store
        .search(await generateEmbedding(query), k)
        .map(({ metadata }) => metadata),
  }
}

export const createLexicalIndex = (): SearchIndex => {
  const store = createBm25Index<Document>()
  return {
    name: 'lexical',
    addDocuments: async (documents) => documents.forEach(store.add),
    search: async (query, k) =>
      store.search(query, k).map(({ metadata }) => metadata),
  }
}

// RRF_score(d) = Σ 1 / (kRrf + rank_i(d)), rank starting at 1.
// A document ranked high by several indexes beats one ranked first by a
// single index. kRrf (usually 60) softens the gap between rank 1 and 2;
// the course uses 1 in its worked example to make the numbers readable.
// Documents are matched across lists by their content.
export const reciprocalRankFusion = (
  rankings: Record<string, Document[]>,
  kRrf = 60
) => {
  const fused = new Map<
    string,
    { document: Document; score: number; ranks: Record<string, number> }
  >()

  for (const [indexName, documents] of Object.entries(rankings)) {
    documents.forEach((document, i) => {
      const rank = i + 1
      const entry = fused.get(document.content) ?? {
        document,
        score: 0,
        ranks: {},
      }
      entry.score += 1 / (kRrf + rank)
      entry.ranks[indexName] = rank
      fused.set(document.content, entry)
    })
  }

  return [...fused.values()].sort((a, b) => b.score - a.score)
}

// Python: Retriever(*indexes) with add_document and search(query, k, k_rrf)
export const createRetriever = (...indexes: SearchIndex[]) => {
  if (indexes.length === 0) {
    throw new Error('At least one index must be provided')
  }

  return {
    addDocuments: async (documents: Document[]) => {
      await Promise.all(indexes.map((index) => index.addDocuments(documents)))
    },

    // Each index returns more than k candidates (depth), so a document
    // ranked, say, 5th by one index still gets its share of the score.
    search: async (query: string, k = 3, { kRrf = 60, depth = 10 } = {}) => {
      const lists = await Promise.all(
        indexes.map((index) => index.search(query, depth))
      )
      const rankings = Object.fromEntries(
        indexes.map((index, i) => [index.name, lists[i]!])
      )
      return reciprocalRankFusion(rankings, kRrf).slice(0, k)
    },
  }
}
