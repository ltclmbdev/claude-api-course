/**
 * Lesson 1 — Extended thinking
 * https://academy.claude.com/courses/building-with-the-claude-api/extended-thinking
 *
 * Code: `thinking` and `effort` options in src/lib/messages.ts
 *
 * With thinking on, Claude reasons before answering. The response gets a
 * `thinking` block (a summary of the reasoning + a `signature`) before the
 * usual `text` block. Better on hard tasks; slower, and thinking tokens
 * are billed as output.
 *
 * Differences from the course: the course (on Haiku 4.5) sets
 * thinking: { type: 'enabled', budget_tokens } — Claude 4.7 and later
 * reject that with a 400. Here: thinking: { type: 'adaptive' }, where
 * Claude decides how much to think, steered by output_config.effort.
 *
 * Run: npm run lesson lessons/06-features/01-extended-thinking.ts
 */
import type Anthropic from '@anthropic-ai/sdk'

import { type Messages, addUserMessage, sendMessage } from '@/lib/messages.ts'
import { heading } from '@/lib/print.ts'

const show = (message: Anthropic.Message) => {
  for (const block of message.content) {
    switch (block.type) {
      case 'thinking':
        // signature: encrypted full reasoning. Pass the block back
        // unchanged in multi-turn / tool use — edits are rejected.
        console.log(`[thinking] ${block.thinking}`)
        console.log(`[signature] ${block.signature.length} chars\n`)
        break
      case 'redacted_thinking':
        // Reasoning flagged by safety systems: encrypted, unreadable,
        // but it still has to go back with the rest of the message.
        console.log(`[redacted_thinking] ${block.data.length} chars\n`)
        break
      case 'text':
        console.log(`[text] ${block.text}\n`)
        break
    }
  }
  console.log(`output tokens: ${message.usage.output_tokens}`)
}

const messages: Messages = []
addUserMessage(
  messages,
  'A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost? Answer in one sentence.'
)

heading('Without thinking')
show(await sendMessage(messages))

heading('With thinking (effort: high)')
// max_tokens covers thinking + answer together, so it needs room.
show(
  await sendMessage(messages, {
    thinking: true,
    effort: 'high',
    maxTokens: 8000,
  })
)
