// Section 5, lesson 6 — BM25 lexical search
//
// Search by words, not meaning. The course uses a ready-made BM25Index
// without showing it; this is the standard Okapi BM25 formula.
//
// For each query term, a chunk scores more when:
//   - the term is rare across all chunks (IDF): "INC-2023-Q4-011" in
//     2 of 15 chunks weighs far more than "the" in all 15;
//   - the term appears often in this chunk — with diminishing returns (k1);
//   - the chunk is short — a hit in a short chunk says more (b).

// Lowercase words; hyphens and underscores stay inside a token, so IDs
// like INC-2023-Q4-011 or ERR_MEM_ALLOC_FAIL_0x8007000E are one term.
export const tokenize = (text: string) =>
  text.toLowerCase().match(/[a-z0-9_]+(?:-[a-z0-9_]+)*/g) ?? []

export const createBm25Index = <Metadata extends { content: string }>({
  k1 = 1.5, // how fast repeated hits stop adding score
  b = 0.75, // how much chunk length matters (0 = not at all)
} = {}) => {
  const documents: {
    metadata: Metadata
    termCounts: Map<string, number>
    length: number
  }[] = []
  // In how many documents each term appears
  const documentFrequency = new Map<string, number>()

  return {
    // Python: add_document({"content": chunk})
    add: (metadata: Metadata) => {
      const tokens = tokenize(metadata.content)
      const termCounts = new Map<string, number>()
      for (const token of tokens) {
        termCounts.set(token, (termCounts.get(token) ?? 0) + 1)
      }
      for (const term of termCounts.keys()) {
        documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1)
      }
      documents.push({ metadata, termCounts, length: tokens.length })
    },

    // Higher score = more relevant (the course prints it as "distance").
    search: (query: string, k = 3) => {
      const total = documents.length
      const averageLength =
        documents.reduce((sum, { length }) => sum + length, 0) / total
      const terms = [...new Set(tokenize(query))]

      return documents
        .map(({ metadata, termCounts, length }) => {
          let score = 0
          for (const term of terms) {
            const frequency = termCounts.get(term) ?? 0
            if (frequency === 0) continue

            const containing = documentFrequency.get(term) ?? 0
            const idf = Math.log(
              (total - containing + 0.5) / (containing + 0.5) + 1
            )
            score +=
              (idf * frequency * (k1 + 1)) /
              (frequency + k1 * (1 - b + (b * length) / averageLength))
          }
          return { metadata, score }
        })
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, k)
    },
  }
}
