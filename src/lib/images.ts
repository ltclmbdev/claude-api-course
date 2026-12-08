import type Anthropic from '@anthropic-ai/sdk'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const mediaTypes: Record<string, Anthropic.Base64ImageSource['media_type']> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
}

// An image file as a content block: base64 data + media type.
export const imageBlock = async (
  path: string
): Promise<Anthropic.ImageBlockParam> => {
  const mediaType = mediaTypes[extname(path).toLowerCase()]
  if (!mediaType) throw new Error(`Unsupported image type: ${path}`)

  return {
    type: 'image',
    source: {
      type: 'base64',
      media_type: mediaType,
      data: (await readFile(path)).toString('base64'),
    },
  }
}
