/**
 * Lesson 2 — Text chunking strategies
 * https://academy.claude.com/courses/building-with-the-claude-api/text-chunking-strategies
 *
 * Code: src/lib/rag/chunking.ts
 * Document: lessons/05-rag/data/report.md — the course's report.md (from
 * report.zip in the lesson's downloads), used through the whole section.
 *
 * The same document cut three ways. Look at where each strategy puts the
 * borders: mid-word, between sentences, or between sections.
 *
 * Run: npm run lesson lessons/05-rag/02-text-chunking-strategies.ts
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { heading } from '@/lib/print.ts'
import {
  chunkByChar,
  chunkBySection,
  chunkBySentence,
} from '@/lib/rag/chunking.ts'

const report = await readFile(
  join(import.meta.dirname, 'data/report.md'),
  'utf8'
)

const show = (name: string, chunks: string[]) => {
  heading(`${name}: ${chunks.length} chunks`)
  // The first three are enough to see where the borders fall.
  for (const [i, chunk] of chunks.slice(0, 3).entries()) {
    console.log(`--- chunk ${i + 1} (${chunk.length} chars)\n${chunk}\n`)
  }
}

show('By character (150, overlap 20)', chunkByChar(report))
show('By sentence (5, overlap 1)', chunkBySentence(report))
show('By section', chunkBySection(report))
