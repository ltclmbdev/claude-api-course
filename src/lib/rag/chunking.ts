// Section 5, lesson 2 — Text chunking strategies
// Python: chunk_by_char / chunk_by_sentence / chunk_by_section

// Size-based: fixed-length pieces, each overlapping the previous one so a
// word cut at the border appears whole in one of them.
export const chunkByChar = (
  text: string,
  chunkSize = 150,
  chunkOverlap = 20
) => {
  // The course's loop never ends if the overlap isn't smaller than the size.
  if (chunkOverlap >= chunkSize) {
    throw new Error('chunkOverlap must be smaller than chunkSize')
  }

  const chunks: string[] = []
  let start = 0
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length)
    chunks.push(text.slice(start, end))
    start = end === text.length ? text.length : end - chunkOverlap
  }
  return chunks
}

// Sentence-based: groups of whole sentences, overlapping by a few sentences.
// A sentence ends with . ! or ? followed by whitespace (the lookbehind keeps
// the punctuation in the sentence).
export const chunkBySentence = (
  text: string,
  maxSentencesPerChunk = 5,
  overlapSentences = 1
) => {
  if (overlapSentences >= maxSentencesPerChunk) {
    throw new Error(
      'overlapSentences must be smaller than maxSentencesPerChunk'
    )
  }

  const sentences = text.split(/(?<=[.!?])\s+/)
  const chunks: string[] = []
  for (
    let start = 0;
    start < sentences.length;
    start += maxSentencesPerChunk - overlapSentences
  ) {
    chunks.push(sentences.slice(start, start + maxSentencesPerChunk).join(' '))
    // Stop once the last sentence is in: the next window would only repeat
    // the overlap.
    if (start + maxSentencesPerChunk >= sentences.length) break
  }
  return chunks
}

// Structure-based: one chunk per Markdown "## " section. The course splits
// on "\n## " and loses the "## " marker; the lookahead (?=## ) splits
// before it, so every chunk keeps its own heading.
export const chunkBySection = (markdown: string) => markdown.split(/\n(?=## )/)
