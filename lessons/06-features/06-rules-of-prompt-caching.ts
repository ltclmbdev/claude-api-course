/**
 * Lesson 6 — Rules of prompt caching
 * https://academy.claude.com/courses/building-with-the-claude-api/rules-of-prompt-caching
 *
 * Code: textBlock() and system as blocks in src/lib/messages.ts
 * Document: report.md from section 5, a prompt long enough to cache.
 *
 * Each request prints its usage, split three ways:
 *   write    — cache_creation_input_tokens: processed and stored in the cache
 *   read     — cache_read_input_tokens: taken from the cache
 *   uncached — input_tokens: after the last breakpoint, processed as usual
 *
 * Steps:
 *   1. Short prompt with a breakpoint: below the minimum, nothing cached.
 *   2. Long prompt with a breakpoint, then a question: write.
 *   3. Same prefix, different question after the breakpoint: read.
 *   4. One word added before the breakpoint: the prefix differs, write again.
 *   5. A follow-up turn with a breakpoint on its last message: the report
 *      part is read, the rest of the conversation is written.
 *   6. One more follow-up: the whole conversation from step 5 is read.
 *
 * Differences from the course: the minimum cacheable length is 512 tokens
 * on Haiku 5.5 (the course: 4,096 on Haiku 4.5). The API can also cache
 * automatically with one top-level cache_control field; the course and
 * this script place breakpoints by hand.
 *
 * Run within 5 minutes of a previous run and step 2 reads too: the cache
 * is still alive.
 *
 * Run: npm run lesson lessons/06-features/06-rules-of-prompt-caching.ts
 */
import type Anthropic from '@anthropic-ai/sdk'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import {
  type Messages,
  addAssistantMessage,
  addUserMessage,
  sendMessage,
  textBlock,
} from '@/lib/messages.ts'
import { heading } from '@/lib/print.ts'

const report = await readFile(
  join(import.meta.dirname, '../05-rag/data/report.md'),
  'utf8'
)

// Answers don't matter here, only usage, so keep them short.
const send = async (step: string, messages: Messages) => {
  const message = await sendMessage(messages, { maxTokens: 300 })
  const { cache_creation_input_tokens, cache_read_input_tokens, input_tokens } =
    message.usage
  heading(step)
  console.log(
    `write ${cache_creation_input_tokens ?? 0} · read ${cache_read_input_tokens ?? 0} · uncached ${input_tokens}`
  )
  return message
}

// The long prompt: the report, with a breakpoint at its end.
const reportBlock = (prefix = '') =>
  textBlock(`${prefix}<report>\n${report}\n</report>`, { cache: true })

const ask = (
  question: string,
  document: Anthropic.TextBlockParam = reportBlock()
): Messages => [{ role: 'user', content: [document, textBlock(question)] }]

// 1. "Hi there!" is far below the minimum: no error, just no caching.
await send('1. Short prompt with a breakpoint', [
  { role: 'user', content: [textBlock('Hi there!', { cache: true })] },
])

// 2. First request with the report: the work on it goes to the cache.
const summary = await send(
  '2. Long prompt, first time',
  ask('Summarize this report in three sentences.')
)

// 3. Everything up to the breakpoint is identical, so it is read. Only
// the new question after the breakpoint is processed.
await send(
  '3. Same prefix, another question',
  ask('Which section is about cybersecurity?')
)

// 4. "Please" at the start changes the prefix: a different cache entry.
await send(
  '4. One word added before the breakpoint',
  ask('Summarize this report in three sentences.', reportBlock('Please read. '))
)

// 5. A conversation. Breakpoints: the report (as before) and the last user
// message. The prefix up to the report matches step 2, so it is read; the
// summary and the follow-up are new, so they are written.
const conversation = ask('Summarize this report in three sentences.')
addAssistantMessage(conversation, summary)
addUserMessage(conversation, [
  textBlock('Focus the summary on the cybersecurity incident.', {
    cache: true,
  }),
])
const followUp = await send('5. Follow-up turn', conversation)

// 6. The conversation goes on: all of step 5 comes from the cache. The
// breakpoint moves to the newest message so this turn is cached too.
addAssistantMessage(conversation, followUp)
addUserMessage(conversation, [
  textBlock('Now list the incident timeline as bullet points.', {
    cache: true,
  }),
])
await send('6. Another follow-up', conversation)
