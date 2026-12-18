import type Anthropic from '@anthropic-ai/sdk'

import { client, model } from './client.ts'

// The course's add_user_message / add_assistant_message / chat helpers,
// ported to TypeScript. Kept small on purpose: later lessons extend them.

export type Messages = Anthropic.MessageParam[]

// Section 4: also takes content blocks — a tool result is sent back as a
// user message with a tool_result block.
export const addUserMessage = (
  messages: Messages,
  content: string | Anthropic.ContentBlockParam[]
) => {
  messages.push({ role: 'user', content })
}

// Section 4: also takes a whole response, so tool_use blocks stay in the
// history next to the text. Python: content=message.content
export const addAssistantMessage = (
  messages: Messages,
  message: string | Anthropic.Message
) => {
  messages.push({
    role: 'assistant',
    content: typeof message === 'string' ? message : message.content,
  })
}

// Python: message.content[0].text
// In TS `content` is a union of block types, so narrow to text blocks first.
export const getText = (message: Anthropic.Message) =>
  message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')

// Section 6: the longhand form of a text block. Unlike a plain string it
// has room for cache_control: cache: true puts a cache breakpoint on it.
export const textBlock = (
  text: string,
  { cache = false } = {}
): Anthropic.TextBlockParam => ({
  type: 'text',
  text,
  cache_control: cache ? { type: 'ephemeral' } : undefined,
})

export type ChatOptions = {
  // Section 6: blocks too, so the system prompt can carry a breakpoint.
  system?: string | Anthropic.TextBlockParam[]
  stopSequences?: string[]
  maxTokens?: number
  tools?: Anthropic.ToolUnion[]
  // Section 6: thinking. Current models think adaptively (Claude decides
  // whether and how much); effort steers how readily and how deeply.
  thinking?: boolean
  effort?: Anthropic.OutputConfig['effort']
  // Section 6: cache breakpoints on the last tool and on the system prompt.
  cache?: boolean
  // Section 6: id of a code execution container to keep working in.
  container?: string
}

// A copy of the tools with a breakpoint on the last one: the whole tools
// list is cached. Copies, so the caller's schemas stay untouched.
const withCachedLastTool = (tools: Anthropic.ToolUnion[]) =>
  tools.map((tool, i) =>
    i === tools.length - 1
      ? { ...tool, cache_control: { type: 'ephemeral' as const } }
      : tool
  )

// Section 4: returns the whole response — with tools, it can hold tool_use
// blocks, not just text.
export const sendMessage = (
  messages: Messages,
  {
    system,
    stopSequences,
    maxTokens = 1000,
    tools,
    thinking,
    effort,
    cache,
    container,
  }: ChatOptions = {}
) =>
  // Python builds a params dict and skips `system` when it's None.
  // In TS an undefined property is simply left out of the JSON body.
  client.messages.create({
    model,
    max_tokens: maxTokens,
    messages,
    // A string has no room for cache_control: wrap it in a text block.
    system:
      cache && typeof system === 'string'
        ? [textBlock(system, { cache: true })]
        : system,
    stop_sequences: stopSequences,
    tools: cache && tools ? withCachedLastTool(tools) : tools,
    // display: 'summarized' to see a summary of the thinking — on current
    // models the default is 'omitted' (empty text, only the signature).
    thinking: thinking
      ? { type: 'adaptive', display: 'summarized' }
      : undefined,
    output_config: effort ? { effort } : undefined,
    container,
  })

// Text-only shortcut used by the earlier lessons.
export const chat = async (messages: Messages, options?: ChatOptions) =>
  getText(await sendMessage(messages, options))
