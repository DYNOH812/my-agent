import { tool } from "ai";
import { simpleGit } from "simple-git";
import { z } from "zod";
import { writeFile } from "fs/promises";
import { join } from "path";

const excludeFiles = ["dist", "bun.lock"];

const fileChange = z.object({
  rootDir: z.string().min(1).describe("The root directory"),
});

type FileChange = z.infer<typeof fileChange>;

export async function getFileChangesInDirectory({ rootDir }: FileChange) {
  const git = simpleGit(rootDir);
  const summary = await git.diffSummary();
  const diffs: { file: string; diff: string }[] = [];

  for (const file of summary.files) {
    if (excludeFiles.includes(file.file)) continue;
    const diff = await git.diff(["--", file.file]);
    diffs.push({ file: file.file, diff });
  }

  return diffs;
}

export const getFileChangesInDirectoryTool = tool({
  description: "Gets the code changes made in given directory",
  inputSchema: fileChange,
  execute: getFileChangesInDirectory,
});

// Commit message generation tool
const commitMessageInput = z.object({
	rootDir: z.string().min(1).describe("The git repository root directory"),
	style: z
		.enum(["conventional", "short"]).optional()
		.describe("Commit message style; defaults to 'conventional'")
});

type CommitMessageInput = z.infer<typeof commitMessageInput>;

export async function generateCommitMessage({ rootDir, style }: CommitMessageInput) {
	const git = simpleGit(rootDir);
	const summary = await git.diffSummary();
  const files = summary.files
    .filter((f) => !excludeFiles.includes(f.file))
    .map((f) => {
      const anyFile = f as unknown as { insertions?: number; deletions?: number; file: string };
      return {
        file: f.file,
        insertions: Number(anyFile.insertions ?? 0),
        deletions: Number(anyFile.deletions ?? 0),
      };
    });

	const totalInsertions = files.reduce((acc, f) => acc + (f.insertions || 0), 0);
	const totalDeletions = files.reduce((acc, f) => acc + (f.deletions || 0), 0);

	const changedFilesCount = files.length;

	const changedPathsPreview = files
		.slice(0, 10)
		.map((f) => `- ${f.file} (+${f.insertions} / -${f.deletions})`)
		.join("\n");

	const isConventional = (style ?? "conventional") === "conventional";
	const type = "chore";
	const scope = "repo";
	const title = isConventional
		? `${type}(${scope}): update ${changedFilesCount} file${changedFilesCount === 1 ? "" : "s"} (+${totalInsertions}, -${totalDeletions})`
		: `update ${changedFilesCount} files (+${totalInsertions}, -${totalDeletions})`;

	const body = files.length
		? `Summary:\n\n${changedPathsPreview}${files.length > 10 ? "\n- ..." : ""}`
		: "No tracked file changes detected.";

	return { title, body };
}

export const generateCommitMessageTool = tool({
	description: "Generates a suggested commit message based on current git diff",
	inputSchema: commitMessageInput,
	execute: generateCommitMessage,
});

// Write review content to a markdown file
const writeMarkdownInput = z.object({
	rootDir: z.string().min(1).describe("Directory where file will be written"),
	fileName: z
		.string()
		.min(1)
		.describe("Markdown file name, e.g. CODE_REVIEW.md or reviews/session-1.md"),
	content: z.string().describe("Markdown content to write"),
});

type WriteMarkdownInput = z.infer<typeof writeMarkdownInput>;

export async function writeMarkdownFile({ rootDir, fileName, content }: WriteMarkdownInput) {
	const targetPath = join(rootDir, fileName);
	await writeFile(targetPath, content, { encoding: "utf8" });
	return { path: targetPath };
}

export const writeMarkdownFileTool = tool({
	description: "Writes provided content to a markdown file on disk",
	inputSchema: writeMarkdownInput,
	execute: writeMarkdownFile,
});