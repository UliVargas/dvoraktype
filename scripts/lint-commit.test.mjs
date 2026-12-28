import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { lintCommitMessage } from "./lint-commit.mjs";

const ok = (message) => assert.deepEqual(lintCommitMessage(message), []);
const bad = (message, fragment) => {
  const errors = lintCommitMessage(message);
  assert.ok(errors.length > 0, `expected errors for: ${message}`);
  assert.ok(
    errors.some((error) => error.includes(fragment)),
    `expected an error containing "${fragment}", got: ${errors.join(" | ")}`,
  );
};

test("accepts conventional commits with and without scope", () => {
  ok("feat: add world map");
  ok("fix(web): handle worker timeout");
  ok("docs: align product plan");
  ok("chore(api-core): bump dependencies\n\nBody text here.");
});

test("accepts the mark of an incompatible change", () => {
  ok("feat!: drop the old progress format");
  ok("refactor(api)!: rename a route");
  bad("feat!(api): wrong place", "Conventional Commits");
});

test("accepts every allowed type", () => {
  for (const type of [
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
  ]) {
    ok(`${type}: something useful`);
  }
});

test("accepts git-generated and autosquash messages", () => {
  ok("fixup! feat: add world map");
  ok("squash! fix(web): handle worker timeout");
  ok('Merge branch "main" into feature');
  ok('Revert "feat: add world map"');
  ok('Reapply "feat: add world map"');
});

test("ignores git comment lines and leading blank lines", () => {
  ok(
    "# Please enter the commit message\n\nfeat: add world map\n# Changes to be committed:",
  );
});

test("rejects a message without a type", () => {
  bad("add world map", "Conventional Commits");
});

test("rejects an unknown or uppercase type", () => {
  bad("feature: add world map", "Conventional Commits");
  bad("Feat: add world map", "Conventional Commits");
});

test("rejects an invalid scope", () => {
  bad("feat(Web App): add world map", "Conventional Commits");
});

test("rejects an empty description", () => {
  bad("feat: ", "Conventional Commits");
});

test("rejects a first line longer than 72 characters", () => {
  bad(`feat: ${"a".repeat(70)}`, "72");
});

test("rejects an empty message", () => {
  bad("# only comments\n", "empty");
});

test("rejects AI attribution trailers", () => {
  bad("feat: add map\n\nCo-Authored-By: Someone <a@b.c>", "attribution");
  bad("feat: add map\n\nco-authored-by: Someone <a@b.c>", "attribution");
  bad("feat: add map\n\nGenerated with Claude Code", "attribution");
});

test("accepts messages that only talk about generated things", () => {
  ok("docs: add API reference generated with typedoc");
  ok("docs: update types\n\nGenerated with drizzle-kit.");
});

test("ignores the diff that git commit -v adds", () => {
  ok(
    "feat: add map\n# ------------------------ >8 ------------------------\n# Do not modify or remove the line above.\n+Generated with Claude Code\n+Co-Authored-By: x",
  );
});

test("the command line exits 0 for a valid message and 1 with an explanation otherwise", () => {
  const dir = mkdtempSync(join(tmpdir(), "lint-commit-"));
  try {
    const run = (message) => {
      const file = join(dir, "COMMIT_EDITMSG");
      writeFileSync(file, message);
      return spawnSync(process.execPath, ["scripts/lint-commit.mjs", file], {
        encoding: "utf8",
      });
    };
    assert.equal(run("feat: add world map\n").status, 0);
    const rejected = run("not a conventional message\n");
    assert.equal(rejected.status, 1);
    assert.match(rejected.stderr, /Commit message rejected/);
    assert.match(rejected.stderr, /Conventional Commits/);
    assert.equal(
      spawnSync(process.execPath, ["scripts/lint-commit.mjs"], {
        encoding: "utf8",
      }).status,
      1,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
