# my-agent (Code Review Agent)

An AI-powered Code Review Agent that streams review feedback and can:
- Analyze `git` diffs within a directory
- Generate a suggested commit message from staged/working changes
- Write the review to a Markdown file

The agent uses `@ai-sdk/google` with Gemini models and the `ai` tool calling interface.

## Requirements
- Bun v1.2+ installed
- Git repository with changes to review
- Google Generative AI API key

## Environment Variables
Set one of the following (the agent prefers `GOOGLE_GENERATIVE_AI_API_KEY` and falls back to `GOOGLE_API_KEY`):

PowerShell (current session):
```powershell
$env:GOOGLE_GENERATIVE_AI_API_KEY = "YOUR_API_KEY"
# or
$env:GOOGLE_API_KEY = "YOUR_API_KEY"
```

Persist for future sessions:
```powershell
setx GOOGLE_GENERATIVE_AI_API_KEY "YOUR_API_KEY"
# or
setx GOOGLE_API_KEY "YOUR_API_KEY"
```

## Install
```bash
bun install
```

## Run
```bash
bun run index.ts
```

By default, the agent will review changes in `../my-agent` (relative to `index.ts`). Edit the prompt in `index.ts` to target a different path.

## Features & Tools

Implemented in `tools.ts` and exposed to the agent in `index.ts`.

- `getFileChangesInDirectoryTool`
  - **Description**: Gets code changes made in a given directory using `git diff`.
  - **Input**: `{ rootDir: string }`
  - **Output**: Array of `{ file, diff }`.

- `generateCommitMessageTool`
  - **Description**: Generates a suggested commit message based on current git diff.
  - **Input**: `{ rootDir: string, style?: "conventional" | "short" }`
  - **Output**: `{ title, body }` where `title` is a one-line commit title and `body` contains a brief summary.

- `writeMarkdownFileTool`
  - **Description**: Writes provided content to a Markdown file on disk.
  - **Input**: `{ rootDir: string, fileName: string, content: string }`
  - **Output**: `{ path }` full path to the file written.

## How It Works
- `index.ts` configures the system prompt, registers tools, and streams the model output.
- The model can call tools to fetch diffs, propose commit messages, and save the review as Markdown.
- API key resolution: `process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GOOGLE_API_KEY`.

## Example Workflow
1. Ensure you have local changes in your repo.
2. Run the agent: `bun run index.ts`.
3. The agent will:
   - Call `getFileChangesInDirectoryTool` for your target directory
   - Provide a structured review
   - Optionally call `generateCommitMessageTool` to suggest a commit message
   - Optionally call `writeMarkdownFileTool` to save the review (e.g., `CODE_REVIEW.md`)

## What We Changed in This Update
- Added `generateCommitMessageTool` in `tools.ts` to summarize diffs and produce a Conventional Commit-style message.
- Added `writeMarkdownFileTool` in `tools.ts` to save review content to Markdown.
- Wired both tools into `index.ts` so the model can invoke them.
- Updated `index.ts` to use `GOOGLE_GENERATIVE_AI_API_KEY` with fallback to `GOOGLE_API_KEY`.

## Notes
- If you want the agent to review a different directory, edit the prompt at the bottom of `index.ts`.
- For Conventional Commits, the tool currently uses a `chore(repo): ...` default; adjust logic as desired.

---

This project was created using `bun init` in bun v1.2.22. See [Bun](https://bun.com).
