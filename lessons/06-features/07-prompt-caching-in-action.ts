/**
 * Lesson 7 — Prompt caching in action
 * https://academy.claude.com/courses/building-with-the-claude-api/prompt-caching-in-action
 *
 * Code: `cache` option in src/lib/messages.ts — a breakpoint on the last
 * tool and on the system prompt.
 *
 * The parts that repeat in every request of an app are the tools and the
 * system prompt. Here: the four tools from section 4 and a long system
 * prompt (an analyst with report.md from section 5 in it). Four requests:
 *
 *   1. First request: tools and system are written to the cache.
 *   2. Same tools and system, another question: both are read.
 *   3. System prompt changed: tools are read, the new system is written.
 *      Only if the tools alone reach the minimum (512 tokens on Haiku 5.5);
 *      below it the tools breakpoint caches nothing and step 3 writes all.
 *   4. Tools changed (one dropped): everything is written again, since
 *      tools come first and the system prompt is cached on top of them.
 *
 * No tools run: Claude only answers questions about the report. The
 * tools are there because their definitions are part of every request.
 *
 * Run: npm run lesson lessons/06-features/07-prompt-caching-in-action.ts
 */
import type Anthropic from '@anthropic-ai/sdk'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { type Messages, addUserMessage, sendMessage } from '@/lib/messages.ts'
import { cacheUsage, heading } from '@/lib/print.ts'
import {
  addDurationToDatetimeSchema,
  getCurrentDatetimeSchema,
} from '@/lib/tools/datetime.ts'
import { setReminderSchema } from '@/lib/tools/reminders.ts'
import { textEditorSchema } from '@/lib/tools/text-editor.ts'

const report = await readFile(
  join(import.meta.dirname, '../05-rag/data/report.md'),
  'utf8'
)

const tools: Anthropic.ToolUnion[] = [
  getCurrentDatetimeSchema,
  addDurationToDatetimeSchema,
  setReminderSchema,
  textEditorSchema,
]

const system = `You are an analyst. Answer questions about the report below in two sentences at most.

<report>
${report}
</report>`

const send = async (
  step: string,
  question: string,
  options: { system: string; tools: Anthropic.ToolUnion[] }
) => {
  const messages: Messages = []
  addUserMessage(messages, question)
  const message = await sendMessage(messages, {
    ...options,
    cache: true,
    maxTokens: 300,
  })
  heading(step)
  console.log(cacheUsage(message.usage))
}

await send('1. First request', 'What is Project Phoenix?', { system, tools })

await send('2. Same tools and system', 'What is Model Zircon-5?', {
  system,
  tools,
})

await send(
  '3. System prompt changed',
  'What is Project Phoenix?',
  // One sentence more is enough for a different system prompt.
  { system: `${system}\n\nAnswer in plain English.`, tools }
)

await send(
  '4. Tools changed',
  'What is Project Phoenix?',
  // The text editor dropped: the tools prefix differs from the start.
  { system, tools: tools.slice(0, -1) }
)
