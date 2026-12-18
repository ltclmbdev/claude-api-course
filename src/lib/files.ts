import type Anthropic from '@anthropic-ai/sdk'
import { createReadStream } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { client } from './client.ts'

// Files API: upload once, then refer to the file by its id in any number
// of requests instead of sending base64 every time.
export const upload = (path: string): Promise<Anthropic.FileMetadata> =>
  client.files.upload({ file: createReadStream(path) })

// Saves a file from the Files API (e.g. a plot Claude made in the code
// execution container) under its own filename. Returns the local path.
export const downloadFile = async (fileId: string, dir: string) => {
  const { filename } = await client.files.retrieveMetadata(fileId)
  const response = await client.files.download(fileId)
  const path = join(dir, filename)
  await mkdir(dir, { recursive: true })
  await writeFile(path, Buffer.from(await response.arrayBuffer()))
  return path
}
