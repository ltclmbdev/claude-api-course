# 5. RAG and Agentic Search

Retrieval Augmented Generation: instead of sending a whole document with every question, cut it into chunks once, find the chunks relevant to the question, and send only those. The code lives in [`src/lib/rag`](../../src/lib/rag).

From lesson 3 on, the lessons need a Voyage AI key (`VOYAGE_API_KEY` in `.env`) for embeddings: Anthropic doesn't offer an embedding model.

The lessons share one document, [`data/report.md`](./data/report.md): the course's `report.md` (from `report.zip` in the downloads of the Text chunking strategies lesson). Ten sections on unrelated topics, full of exact identifiers like `INC-2023-Q4-011`, so there's something to test search on.

| #   | Lesson                                                                                                                                                   | Exercise                                                                 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | [Introducing Retrieval Augmented Generation](https://academy.claude.com/courses/building-with-the-claude-api/introducing-retrieval-augmented-generation) |                                                                          |
| 2   | [Text chunking strategies](https://academy.claude.com/courses/building-with-the-claude-api/text-chunking-strategies)                                     | [`02-text-chunking-strategies.ts`](./02-text-chunking-strategies.ts)     |
| 3   | [Text embeddings](https://academy.claude.com/courses/building-with-the-claude-api/text-embeddings)                                                       | [`03-text-embeddings.ts`](./03-text-embeddings.ts)                       |
| 4   | [The full RAG flow](https://academy.claude.com/courses/building-with-the-claude-api/the-full-rag-flow)                                                   |                                                                          |
| 5   | [Implementing the RAG flow](https://academy.claude.com/courses/building-with-the-claude-api/implementing-the-rag-flow)                                   | [`05-implementing-the-rag-flow.ts`](./05-implementing-the-rag-flow.ts)   |
| 6   | [BM25 lexical search](https://academy.claude.com/courses/building-with-the-claude-api/bm25-lexical-search)                                               | [`06-bm25-lexical-search.ts`](./06-bm25-lexical-search.ts)               |
| 7   | [A Multi-Index RAG pipeline](https://academy.claude.com/courses/building-with-the-claude-api/a-multi-index-rag-pipeline)                                 | [`07-a-multi-index-rag-pipeline.ts`](./07-a-multi-index-rag-pipeline.ts) |
