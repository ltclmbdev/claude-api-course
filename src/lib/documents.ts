import type Anthropic from '@anthropic-ai/sdk'
import { readFile } from 'node:fs/promises'

export type DocumentOptions = {
  // A readable name, returned in citations as document_title.
  title?: string
  // Let Claude cite exact passages of this document.
  citations?: boolean
}

const documentBlock = (
  source: Anthropic.DocumentBlockParam['source'],
  { title, citations }: DocumentOptions
): Anthropic.DocumentBlockParam => ({
  type: 'document',
  source,
  title,
  citations: citations ? { enabled: true } : undefined,
})

// A PDF file as a document block. Citations point at pages.
export const pdfBlock = async (path: string, options: DocumentOptions = {}) =>
  documentBlock(
    {
      type: 'base64',
      media_type: 'application/pdf',
      data: (await readFile(path)).toString('base64'),
    },
    options
  )

// Plain text as a document block. Citations point at character ranges.
export const textDocumentBlock = (
  text: string,
  options: DocumentOptions = {}
) =>
  documentBlock({ type: 'text', media_type: 'text/plain', data: text }, options)
