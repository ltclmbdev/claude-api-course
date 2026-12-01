/**
 * Lesson 6 — BM25 lexical search
 * https://academy.claude.com/courses/building-with-the-claude-api/bm25-lexical-search
 *
 * Code: src/lib/rag/bm25.ts
 * No API calls — BM25 is plain counting.
 *
 * Semantic search matches meaning, so for "INC-2023-Q4-011" it returns
 * sections that are *about* incidents, even ones without that ID.
 * BM25 matches words and weighs rare ones heavily: both sections that
 * contain the ID (Software Engineering, Cybersecurity) come first.
 *
 * Run: npm run lesson lessons/05-rag/06-bm25-lexical-search.ts
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { createBm25Index, tokenize } from '@/lib/rag/bm25.ts'
import { chunkBySection } from '@/lib/rag/chunking.ts'

const report = await readFile(
  join(import.meta.dirname, 'data/report.md'),
  'utf8'
)

const store = createBm25Index()
for (const chunk of chunkBySection(report)) {
  store.add({ content: chunk })
}

const question = 'What happened with INC-2023-Q4-011?'
console.log(`Question: ${question}`)
console.log(`Terms:    ${JSON.stringify(tokenize(question))}\n`)

for (const { metadata, score } of store.search(question, 3)) {
  console.log(`score ${score.toFixed(2)}`)
  console.log(`${metadata.content.slice(0, 200)}…\n`)
}
