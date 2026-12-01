/**
 * Lesson 5 — Implementing the RAG flow
 * https://academy.claude.com/courses/building-with-the-claude-api/implementing-the-rag-flow
 *
 * Code: createVectorIndex in src/lib/rag/vector-index.ts,
 *       generateEmbeddings in src/lib/rag/embeddings.ts
 * Needs VOYAGE_API_KEY in .env.
 *
 * The full flow from lesson 4, up to retrieval:
 *   chunk → embed all chunks (one request) → store with their text →
 *   embed the question → k closest chunks by cosine distance.
 * Lower distance = more similar. The course gets Section 2 (Software
 * Engineering) first; distances differ here (newer embedding model).
 *
 * Run: npm run lesson lessons/05-rag/05-implementing-the-rag-flow.ts
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { chunkBySection } from '@/lib/rag/chunking.ts'
import { generateEmbedding, generateEmbeddings } from '@/lib/rag/embeddings.ts'
import { createVectorIndex } from '@/lib/rag/vector-index.ts'

const report = await readFile(
  join(import.meta.dirname, 'data/report.md'),
  'utf8'
)

// 1-2. Chunk and embed every chunk
const chunks = chunkBySection(report)
const embeddings = await generateEmbeddings(chunks, { inputType: 'document' })

// 3. Store each vector with its text, so a search result is readable
const store = createVectorIndex<{ content: string }>()
embeddings.forEach((embedding, i) =>
  store.add(embedding, { content: chunks[i]! })
)
console.log(`Indexed ${store.size} chunks\n`)

// 4-5. Embed the question and find the closest chunks
const question = 'What did the software engineering dept do last year?'
const results = store.search(await generateEmbedding(question), 2)

console.log(`Question: ${question}\n`)
for (const { metadata, distance } of results) {
  console.log(`distance ${distance.toFixed(3)}`)
  console.log(`${metadata.content.slice(0, 200)}…\n`)
}
