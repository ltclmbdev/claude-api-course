/**
 * Lesson 7 — A Multi-Index RAG pipeline
 * https://academy.claude.com/courses/building-with-the-claude-api/a-multi-index-rag-pipeline
 *
 * Code: src/lib/rag/retriever.ts
 * Needs VOYAGE_API_KEY in .env (the semantic index).
 *
 * Hybrid search: the same question goes to the semantic and the lexical
 * (BM25) index, and Reciprocal Rank Fusion merges the two rankings.
 * The table shows each section's rank in every index next to the fused
 * score — sections both indexes like end up on top.
 *
 * Run: npm run lesson lessons/05-rag/07-a-multi-index-rag-pipeline.ts
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { chunkBySection } from '@/lib/rag/chunking.ts'
import {
  createLexicalIndex,
  createRetriever,
  createSemanticIndex,
} from '@/lib/rag/retriever.ts'

const report = await readFile(
  join(import.meta.dirname, 'data/report.md'),
  'utf8'
)

const retriever = createRetriever(createSemanticIndex(), createLexicalIndex())
await retriever.addDocuments(
  chunkBySection(report).map((content) => ({ content }))
)

const question = 'What happened with INC-2023-Q4-011?'
console.log(`Question: ${question}\n`)

const results = await retriever.search(question, 3)
for (const { document, score, ranks } of results) {
  const title = document.content.split('\n')[0]
  const byIndex = Object.entries(ranks)
    .map(([index, rank]) => `${index} #${rank}`)
    .join(', ')
  console.log(`${score.toFixed(4)}  ${title}\n        (${byIndex})`)
}
