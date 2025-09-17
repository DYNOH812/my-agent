import { stepCountIs, streamText } from "ai";
import { google } from "@ai-sdk/google";
import { SYSTEM_PROMPT } from "./prompts";
import {
  getFileChangesInDirectoryTool,
  generateCommitMessageTool,
  writeMarkdownFileTool,
  getFileChangesInDirectory,
  generateCommitMessage,
  writeMarkdownFile,
} from "./tools";

const codeReviewAgent = async (prompt: string) => {
  const result = streamText({
    model: google("models/gemini-2.5-flash"),
    prompt,
    system: SYSTEM_PROMPT,
    tools: {
      getFileChangesInDirectoryTool: getFileChangesInDirectoryTool,
      generateCommitMessageTool: generateCommitMessageTool,
      writeMarkdownFileTool: writeMarkdownFileTool,
    },
    stopWhen: stepCountIs(10),
  });

  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
  }
};

type CliArgs = {
  command: string | undefined;
  rootDir: string;
  fileName?: string;
  style?: "conventional" | "short";
  content?: string;
  prompt?: string;
};

function parseArgs(argv: string[]): CliArgs {
  const [command, ...rest] = argv;
  const args: Record<string, string> = {};
  for (let i = 0; i < rest.length; i++) {
    const key = rest[i];
    const val = rest[i + 1];
    if (key?.startsWith("--")) {
      args[key.slice(2)] = val ?? "";
      i++;
    }
  }
  return {
    command,
    rootDir: args.rootDir ?? process.cwd(),
    fileName: args.fileName,
    style: (args.style as CliArgs["style"]) ?? undefined,
    content: args.content,
    prompt: args.prompt,
  };
}

async function main() {
  const { command, rootDir, fileName, style, content, prompt } = parseArgs(process.argv.slice(2));

  switch (command) {
    case "review": {
      const reviewPrompt =
        prompt ?? `Review the code changes in '${rootDir}' directory, make your reviews and suggestions file by file`;
      await codeReviewAgent(reviewPrompt);
      break;
    }
    case "commit-message": {
      const result = await generateCommitMessage({ rootDir, style });
      process.stdout.write(result.title + "\n\n" + result.body + "\n");
      break;
    }
    case "write-review": {
      if (!fileName) {
        console.error("--fileName is required for write-review");
        process.exitCode = 1;
        return;
      }
      const contentToWrite = content ?? "# Code Review\n\n- No notes provided.";
      const res = await writeMarkdownFile({ rootDir, fileName, content: contentToWrite });
      process.stdout.write(`Wrote ${res.path}\n`);
      break;
    }
    default: {
      // Back-compat default behavior
      await codeReviewAgent(
        "Review the code changes in '../my-agent' directory, make your reviews and suggestions file by file",
      );
    }
  }
}

await main();