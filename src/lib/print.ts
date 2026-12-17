import type Anthropic from '@anthropic-ai/sdk'

export const heading = (title: string) => {
  console.log(`\n=== ${title} ===\n`)
}

// Section 6: where the input tokens of a request went.
//   write    — cache_creation_input_tokens: processed and stored in the cache
//   read     — cache_read_input_tokens: taken from the cache
//   uncached — input_tokens: after the last breakpoint, processed as usual
export const cacheUsage = ({
  cache_creation_input_tokens,
  cache_read_input_tokens,
  input_tokens,
}: Anthropic.Usage) =>
  `write ${cache_creation_input_tokens ?? 0} · read ${cache_read_input_tokens ?? 0} · uncached ${input_tokens}`
