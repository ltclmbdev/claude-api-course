/**
 * Lesson 4 — Citations
 * https://academy.claude.com/courses/building-with-the-claude-api/citations
 *
 * Code: `title` and `citations` options in src/lib/documents.ts
 *
 * With citations enabled on a document, the answer comes back as several
 * text blocks, and blocks backed by the document carry `citations`: the
 * exact quoted text and where it is. This script renders that the way a
 * UI would: [n] markers in the answer, a list of sources under it.
 *
 * PDF (default):  citations by page — earth.pdf from lesson 3.
 * --text:         citations by character range — report.md from section 5,
 *                 sent as plain text.
 * --raw:          also print the raw content blocks.
 *
 * Run: npm run lesson lessons/06-features/04-citations.ts
 *      npm run lesson -- lessons/06-features/04-citations.ts --text --raw
 */
import type Anthropic from '@anthropic-ai/sdk'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { pdfBlock, textDocumentBlock } from '@/lib/documents.ts'
import { type Messages, addUserMessage, sendMessage } from '@/lib/messages.ts'
import { heading } from '@/lib/print.ts'

const asText = process.argv.includes('--text')

const [document, question] = asText
  ? [
      textDocumentBlock(
        await readFile(
          join(import.meta.dirname, '../05-rag/data/report.md'),
          'utf8'
        ),
        { title: 'report.md', citations: true }
      ),
      'What happened in incident INC-2023-Q4-011?',
    ]
  : [
      await pdfBlock(join(import.meta.dirname, 'data/earth.pdf'), {
        title: 'earth.pdf',
        citations: true,
      }),
      "How were Earth's atmosphere and oceans formed?",
    ]

const messages: Messages = []
addUserMessage(messages, [document, { type: 'text', text: question }])

const message = await sendMessage(messages, { maxTokens: 2000 })

// Where a citation points. end_page_number and end_char_index are
// exclusive: a quote from page 4 alone has start 4, end 5.
const source = (citation: Anthropic.TextCitation) => {
  switch (citation.type) {
    case 'page_location': {
      const last = citation.end_page_number - 1
      const pages =
        citation.start_page_number === last
          ? `p. ${last}`
          : `pp. ${citation.start_page_number}–${last}`
      return `${citation.document_title}, ${pages}`
    }
    case 'char_location':
      return `${citation.document_title}, chars ${citation.start_char_index}–${citation.end_char_index}`
    default:
      return citation.type
  }
}

// The answer with a [n] marker after each cited block.
const sources: Anthropic.TextCitation[] = []
let answer = ''
for (const block of message.content) {
  if (block.type !== 'text') continue
  answer += block.text
  for (const citation of block.citations ?? []) {
    sources.push(citation)
    answer += `[${sources.length}]`
  }
}

heading(question)
console.log(answer)

heading('Sources')
for (const [i, citation] of sources.entries()) {
  console.log(
    `[${i + 1}] ${source(citation)}:\n    "${citation.cited_text.trim()}"\n`
  )
}

if (process.argv.includes('--raw')) {
  heading(`Raw content: ${message.content.length} blocks`)
  console.log(JSON.stringify(message.content, null, 2))
}
