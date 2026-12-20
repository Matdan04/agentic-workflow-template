// PreToolUse(Bash) guard: enforce the Codex invocation guardrail.
// Blocks any `codex exec` (incl. `codex exec resume`) that does not redirect
// stdin from /dev/null — without it, codex blocks forever waiting for a stdin
// EOF (0-byte output, no session file). Everything else passes through.
import { readFileSync } from "node:fs";

let cmd = "";
try {
  cmd = (JSON.parse(readFileSync(0, "utf8")).tool_input ?? {}).command ?? "";
} catch {
  process.exit(0); // unreadable payload → don't interfere
}

const isCodexExec = /codex\s+exec\b/.test(cmd);
const redirectsStdin = /<\s*\/dev\/null/.test(cmd);

if (isCodexExec && !redirectsStdin) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          "Codex guardrail: `codex exec` must redirect stdin from /dev/null, or it hangs forever waiting for a stdin EOF (0-byte output, no session file). Re-issue with `< /dev/null` appended. Recommended full form (run in background so progress is pollable): " +
          'codex exec … --output-last-message "$OUT" "$PROMPT" < /dev/null > "$LOG" 2>&1',
      },
    }),
  );
}
process.exit(0);
