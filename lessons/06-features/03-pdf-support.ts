/**
 * Lesson 3 — PDF support
 * https://academy.claude.com/courses/building-with-the-claude-api/pdf-support
 *
 * Code: src/lib/documents.ts
 * Document: lessons/06-features/data/earth.pdf — the course's earth.pdf
 * (from earth.zip in the lesson's downloads): four pages from the
 * Wikipedia article Earth, by Wikipedia contributors, CC BY-SA 4.0 —
 * credits in data/earth-credit.txt.
 *
 * Same as an image, with two changes: the block type is 'document' and
 * the media type is 'application/pdf'. Claude reads the text and also
 * sees every page as an image, so charts, tables and photos count too.
 *
 * Run: npm run lesson lessons/06-features/03-pdf-support.ts
 */
import { join } from 'node:path'

import { pdfBlock } from '@/lib/documents.ts'
import {
  type Messages,
  addUserMessage,
  getText,
  sendMessage,
} from '@/lib/messages.ts'

const messages: Messages = []
addUserMessage(messages, [
  await pdfBlock(join(import.meta.dirname, 'data/earth.pdf')),
  { type: 'text', text: 'Summarize the document in one sentence' },
])

const message = await sendMessage(messages)
console.log(getText(message))
// Each page costs its text tokens plus the page as an image.
console.log(`\ninput tokens: ${message.usage.input_tokens}`)
