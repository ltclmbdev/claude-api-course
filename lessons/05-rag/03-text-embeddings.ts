/**
 * Lesson 3 — Text embeddings
 * https://academy.claude.com/courses/building-with-the-claude-api/text-embeddings
 *
 * Code: src/lib/rag/embeddings.ts
 * Needs VOYAGE_API_KEY in .env (free to start at voyageai.com).
 *
 * An embedding is a list of numbers that represents the meaning of a text.
 * Texts with similar meaning get similar lists — that's what semantic
 * search compares in the next lessons. No single number is readable on
 * its own.
 *
 * Run: npm run lesson lessons/05-rag/03-text-embeddings.ts
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { chunkBySection } from '@/lib/rag/chunking.ts'
import { embeddingModel, generateEmbedding } from '@/lib/rag/embeddings.ts'

const report = await readFile(
  join(import.meta.dirname, 'data/report.md'),
  'utf8'
)

// One section of the report, as it will be indexed in a RAG pipeline.
const chunk = chunkBySection(report).find((section) =>
  section.startsWith('## Section 1:')
)!

const embedding = await generateEmbedding(chunk, { inputType: 'document' })

console.log(`Text:       ${chunk.slice(0, 80)}…`)
console.log(`Model:      ${embeddingModel}`)
console.log(`Dimensions: ${embedding.length}`)
console.log(
  `First 5:    ${embedding
    .slice(0, 5)
    .map((n) => n.toFixed(4))
    .join(', ')}`
)
console.log(
  `Range:      ${Math.min(...embedding).toFixed(4)} … ${Math.max(...embedding).toFixed(4)}`
)
