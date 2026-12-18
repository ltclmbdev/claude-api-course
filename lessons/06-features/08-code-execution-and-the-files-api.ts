/**
 * Lesson 8 — Code execution and the Files API
 * https://academy.claude.com/courses/building-with-the-claude-api/code-execution-and-the-files-api
 *
 * Code: upload / downloadFile in src/lib/files.ts, `container` option in
 * src/lib/messages.ts
 * Data: lessons/06-features/data/streaming.csv — the course's
 * streaming.csv (from streaming.zip in the lesson's downloads).
 *
 * 1. Upload the CSV with the Files API, get a file id.
 * 2. Send it as a container_upload block, with the code execution tool.
 * 3. Claude writes and runs code in a sandbox on Anthropic's side, as
 *    many times as it needs. We print each step: code, output, text.
 * 4. Files Claude saved (plots) come back as file ids: download them to
 *    lessons/06-features/output/ (git-ignored).
 *
 * The container has no network: files in and out go only through the
 * Files API. At the end the uploaded CSV is deleted from the Files API.
 *
 * Run: npm run lesson lessons/06-features/08-code-execution-and-the-files-api.ts
 */
import type Anthropic from '@anthropic-ai/sdk'
import { join } from 'node:path'

import { client } from '@/lib/client.ts'
import { downloadFile, upload } from '@/lib/files.ts'
import {
  type Messages,
  addAssistantMessage,
  addUserMessage,
  sendMessage,
} from '@/lib/messages.ts'
import { heading } from '@/lib/print.ts'

const file = await upload(join(import.meta.dirname, 'data/streaming.csv'))
console.log(`Uploaded ${file.filename}: ${file.id} (${file.size_bytes} bytes)`)

const messages: Messages = []
addUserMessage(messages, [
  {
    type: 'text',
    text: `Run a detailed analysis to determine major drivers of churn.
Your final output should include at least one detailed plot summarizing your findings.`,
  },
  { type: 'container_upload', file_id: file.id },
])

const tools: Anthropic.ToolUnion[] = [
  { type: 'code_execution_20250825', name: 'code_execution' },
]

// Shows one block of the response; returns ids of files Claude created.
const show = (block: Anthropic.ContentBlock): string[] => {
  switch (block.type) {
    case 'text':
      console.log(block.text)
      return []
    case 'server_tool_use': {
      // bash_code_execution: { command }, text_editor_code_execution:
      // { command, path, file_text, ... } — the code Claude decided to run.
      heading(`server_tool_use: ${block.name}`)
      console.log(JSON.stringify(block.input, null, 2))
      return []
    }
    case 'bash_code_execution_tool_result': {
      const result = block.content
      if (result.type !== 'bash_code_execution_result') {
        console.log(`[error] ${result.error_code}`)
        return []
      }
      heading(`result: exit code ${result.return_code}`)
      console.log((result.stdout || result.stderr).trim())
      return result.content.map((output) => output.file_id)
    }
    case 'text_editor_code_execution_tool_result':
      heading(`result: ${block.content.type}`)
      return []
    default:
      return []
  }
}

const fileIds: string[] = []
let container: string | undefined

// A long run on Anthropic's side can come back as pause_turn: send the
// history again, in the same container, to let Claude continue.
for (let turn = 1; turn <= 5; turn++) {
  const message = await sendMessage(messages, {
    tools,
    container,
    maxTokens: 8000,
  })
  addAssistantMessage(messages, message)
  container = message.container?.id
  for (const block of message.content) fileIds.push(...show(block))
  if (message.stop_reason !== 'pause_turn') break
}

heading('Files Claude created')
for (const fileId of fileIds) {
  console.log(await downloadFile(fileId, join(import.meta.dirname, 'output')))
}

await client.files.delete(file.id)
