// UserPromptSubmit hook: when a /check or /test run starts, inject the pointer
// to the repo's verification recipe so the efficiency rules land at the point
// of use, not in a session-start memory the model may under-weight later.
// Silent on every other prompt. Harness wiring lives in .claude/settings.json;
// the recipe itself is harness-agnostic (docs/verify-recipe.md).
import { readFileSync } from "node:fs";

let prompt = "";
try {
  prompt = JSON.parse(readFileSync(0, "utf8")).prompt ?? "";
} catch {
  process.exit(0); // no/bad stdin: stay silent, never block the prompt
}

if (/(^|\s)\/(check|test)\b/i.test(prompt)) {
  console.log("Read docs/verify-recipe.md before verification. Identify the candidate, affected paths, test fixtures and required checks.");
}
