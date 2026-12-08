import type Anthropic from '@anthropic-ai/sdk'
import { readFile } from 'node:fs/promises'

// A PDF file as a document block: base64 data, media type application/pdf.
export const pdfBlock = async (
  path: string
): Promise<Anthropic.DocumentBlockParam> => ({
  type: 'document',
  source: {
    type: 'base64',
    media_type: 'application/pdf',
    data: (await readFile(path)).toString('base64'),
  },
})
