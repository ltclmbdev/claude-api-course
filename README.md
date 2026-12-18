# claude-api-course

My TypeScript exercises for [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api) on Claude Academy.

The course examples are in Python. Here every code lesson is a standalone TypeScript script on the official [`@anthropic-ai/sdk`](https://www.npmjs.com/package/@anthropic-ai/sdk), run with `tsx`.

## Sections

One branch per course section. Each branch starts from the previous one, and every lesson with code is one commit titled after the lesson.

| #   | Section                                                          | Branch                             |
| --- | ---------------------------------------------------------------- | ---------------------------------- |
| 1   | [Accessing Claude with the API](./lessons/01-accessing-claude)   | `01-accessing-claude-with-the-api` |
| 2   | [Prompt evaluation](./lessons/02-prompt-evaluation)              | `02-prompt-evaluation`             |
| 3   | [Prompt engineering techniques](./lessons/03-prompt-engineering) | `03-prompt-engineering-techniques` |
| 4   | [Tool use with Claude](./lessons/04-tool-use)                    | `04-tool-use-with-claude`          |
| 5   | [RAG and Agentic Search](./lessons/05-rag)                       | `05-rag-and-agentic-search`        |
| 6   | [Features of Claude](./lessons/06-features)                      | `06-features-of-claude`            |

## Setup

```bash
nvm use            # Node 24
npm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
```

## Run a lesson

```bash
npm run lesson lessons/01-accessing-claude/03-making-a-request.ts
```

`npm run lesson` is `tsx --env-file=.env`, so any file under `lessons/` works the same way.

Flags for the lesson go after `--`, otherwise npm takes them as its own options and the lesson never sees them:

```bash
npm run lesson -- lessons/03-prompt-engineering/01-prompt-engineering.ts --regenerate
```

## Structure

```
lessons/
  01-accessing-claude/      # one folder per course section, README lists its lessons
    03-making-a-request.ts  # NN = lesson number inside the section
  ...
src/lib/
  client.ts                 # Anthropic client + model ids
  messages.ts               # addUserMessage / addAssistantMessage / chat / getText
  print.ts                  # heading() for lesson output
  images.ts                 # imageBlock(): image file → content block
  documents.ts              # pdfBlock() / textDocumentBlock(): document blocks, citations
  files.ts                  # Files API: upload() / downloadFile()
  eval/                     # eval pipeline from section 2
  prompt-evaluator/         # generateDataset / runEvaluation + HTML report for section 3
  tools/                    # tool functions for section 4
  rag/                      # RAG building blocks for section 5
docs/
  python-to-ts.md           # how course Python maps to the TS SDK
```

## Where the course is out of date

SDK 1.x sends API version `2026-10-21`, and the current models (Haiku 5.5, Sonnet 5.5) changed things the course still teaches:

- **Temperature**: `temperature`, `top_p` and `top_k` are removed. Requests with them fail with a 400 error. See [`06-temperature.ts`](./lessons/01-accessing-claude/06-temperature.ts).
- **Assistant prefill**: a `messages` array that ends with an assistant turn returns a 400 error. Use structured outputs instead. See [`08-structured-data.ts`](./lessons/01-accessing-claude/08-structured-data.ts).

The quiz still tests these concepts as the course teaches them.

## Scripts

| Script                  | What it does                            |
| ----------------------- | --------------------------------------- |
| `npm run lesson <file>` | Run a lesson with `.env` loaded         |
| `npm run typecheck`     | `tsc --noEmit` over `src` and `lessons` |
| `npm run format`        | Prettier                                |
