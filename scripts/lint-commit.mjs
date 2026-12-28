// Validates a commit message file against Conventional Commits.
// Invoked by lefthook (commit-msg); also importable for tests.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const TYPES = [
  "feat",
  "fix",
  "docs",
  "style",
  "refactor",
  "perf",
  "test",
  "chore",
  "ci",
  "build",
];
const COMMIT_PATTERN = new RegExp(
  `^(${TYPES.join("|")})(\\([a-z0-9-]+\\))?!?: \\S.*$`,
);
const GENERATED_PATTERN = /^(fixup|squash|amend)! |^Merge |^(Revert|Reapply) "/;
const ATTRIBUTION_PATTERN =
  /^co-authored-by:|\bgenerated (with|by) \W*((github|openai|google|anthropic) )?(claude|chatgpt|codex|copilot|cursor|gemini|opencode)\b|🤖/im;
// `git commit -v` puts the diff below this line
const SCISSORS_PATTERN = /^# -+ >8 -+$/m;
const MAX_FIRST_LINE = 72;

/** @param {string} message @returns {string[]} human-readable errors, empty when valid */
export function lintCommitMessage(message) {
  const lines = message
    .split(SCISSORS_PATTERN)[0]
    .split("\n")
    .filter((line) => !line.startsWith("#"));
  const firstLine = (lines.find((line) => line.trim() !== "") ?? "").trimEnd();

  if (firstLine === "") return ["The commit message is empty."];

  const errors = [];

  if (ATTRIBUTION_PATTERN.test(lines.join("\n"))) {
    errors.push(
      "Remove AI attribution and Co-Authored-By trailers; commits carry no attribution.",
    );
  }

  if (GENERATED_PATTERN.test(firstLine)) return errors;

  if (!COMMIT_PATTERN.test(firstLine)) {
    errors.push(
      `The first line must follow Conventional Commits: <type>(<scope>): <description>, with type in ${TYPES.join(", ")}.`,
    );
  }
  if (firstLine.length > MAX_FIRST_LINE) {
    errors.push(
      `The first line has ${firstLine.length} characters; the limit is ${MAX_FIRST_LINE}.`,
    );
  }
  return errors;
}

function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node scripts/lint-commit.mjs <commit-message-file>");
    process.exit(1);
  }
  const errors = lintCommitMessage(readFileSync(file, "utf8"));
  if (errors.length > 0) {
    console.error("Commit message rejected:");
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main();
