// Summarize sanitized input only. Never launch a producer or decide a test gate.
import { stripVTControlCharacters } from "node:util";

const [mode, start, end, ...rest] = process.argv.slice(2);
const range =
  mode === "lines" &&
  /^\d+$/.test(start) &&
  /^\d+$/.test(end) &&
  Number(start) > 0 &&
  Number(end) >= Number(start) &&
  Number.isSafeInteger(Number(end));
const limit = 12_000;

function excerpt(text) {
  const signals = {
    failure: /\b(fail|failed|failures?)\b/i,
    error: /\berrors?\b/i,
    incomplete:
      /\b(blocked|incomplete|pending|cancelled|canceled|timed out|timeout)\b/i,
    skipped: /\b(skip|skipped)\b/i,
  };
  const counts = { failure: 0, error: 0, incomplete: 0, skipped: 0 };
  const first = new Map();
  const other = [];
  let lines = 0,
    matched = 0,
    remaining = limit;
  for (const [raw] of text.matchAll(/[^\n]+\n?|\n/g)) {
    const n = ++lines;
    if (range && (n < Number(start) || n > Number(end))) continue;
    const line = stripVTControlCharacters(raw.replace(/\r?\n$/, ""));
    const kinds = [];
    if (!range) {
      const diagnostic = line.replace(
        /\b0\s+(errors?|failures?|failed|skipped)\b/gi,
        "",
      );
      for (const [kind, pattern] of Object.entries(signals)) {
        if (pattern.test(diagnostic)) {
          counts[kind]++;
          kinds.push(kind);
        }
      }
      if (!kinds.length && !/\b(tests?|passed|warnings?)\b/i.test(line))
        continue;
    }
    matched++;
    const unseen = kinds.filter((kind) => !first.has(kind));
    if (
      !unseen.length &&
      (remaining <= 0 || other.length >= (range ? 100 : 16))
    )
      continue;
    const sample = line.slice(0, range ? remaining : 300);
    const row = {
      value: n + " " + sample,
      clipped: sample.length < line.length,
    };
    if (unseen.length) {
      for (const kind of unseen) first.set(kind, row);
    } else other.push(row);
    if (range) remaining -= sample.length;
  }
  if (range && Number(start) > lines) throw new Error("Range outside input");
  const examples = Object.keys(signals)
    .map((kind) => first.get(kind))
    .filter(Boolean);
  const shown = range ? other : [...new Set(examples), ...other].slice(0, 16);
  return {
    lines,
    matched,
    signalLines: range ? undefined : counts,
    omitted: lines - shown.length,
    clipped: shown.filter((row) => row.clipped).length,
    selected: shown.map((row) => row.value),
  };
}

// Aggregate only explicit usage objects. Cached input is a subset of input.
function usage(text) {
  let rows;
  try {
    rows = JSON.parse(text);
  } catch {
    throw new Error("Invalid usage JSON");
  }
  if (!Array.isArray(rows) || !rows.length)
    throw new Error("Expected usage rows");
  const totals = {
    responses: rows.length,
    inputTokens: 0,
    cachedInputTokens: 0,
    outputTokens: 0,
  };
  for (const row of rows) {
    const input = row?.input_tokens,
      output = row?.output_tokens;
    const cached = row?.input_tokens_details?.cached_tokens;
    if (
      ![input, output, cached].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) ||
      cached > input
    )
      throw new Error("Missing or inconsistent token counts");
    totals.inputTokens += input;
    totals.outputTokens += output;
    totals.cachedInputTokens += cached;
  }
  if (!Object.values(totals).every(Number.isSafeInteger))
    throw new Error("Usage out of range");
  return totals;
}

function ci(text) {
  let run;
  try {
    run = JSON.parse(text);
  } catch {
    throw new Error("Invalid GitHub run JSON");
  }
  const { databaseId, attempt, headSha, status, conclusion, jobs } = run ?? {};
  if (
    !Number.isSafeInteger(databaseId) ||
    !Number.isSafeInteger(attempt) ||
    !/^[a-f0-9]{40}$/.test(headSha) ||
    !status ||
    !Array.isArray(jobs)
  )
    throw new Error("Missing run metadata or jobs");
  const counts = Object.create(null);
  const attention = [];
  let skippedSteps = 0;
  for (const job of jobs) {
    const result =
      job.status === "completed"
        ? job.conclusion || "unknown"
        : job.status || "unknown";
    counts[result] = (counts[result] ?? 0) + 1;
    skippedSteps += (job.steps ?? []).filter(
      (step) => step.conclusion === "skipped",
    ).length;
    const steps = (job.steps ?? []).filter(
      (step) =>
        step.conclusion && !["success", "skipped"].includes(step.conclusion),
    );
    if (result !== "success" || steps.length) {
      attention.push({
        id: job.databaseId,
        name: job.name?.slice(0, 120),
        result,
        steps: steps.slice(0, 3).map((s) => s.name?.slice(0, 120)),
        moreSteps: Math.max(0, steps.length - 3),
      });
    }
  }
  attention.sort(
    (a, b) => Number(a.result === "skipped") - Number(b.result === "skipped"),
  );
  return {
    databaseId,
    attempt,
    headSha,
    status,
    reportedConclusion: conclusion || null,
    counts,
    skippedSteps,
    missingJobs: jobs.length === 0,
    attention: attention.slice(0, 12),
    omittedJobs: Math.max(0, attention.length - 12),
  };
}

try {
  if (
    rest.length ||
    (!range && (!["log", "ci", "usage"].includes(mode) || start !== undefined))
  )
    throw new Error(
      "Use lines FROM TO | log | ci | usage with sanitized stdin",
    );
  const chunks = [];
  let inputBytes = 0;
  for await (const chunk of process.stdin) {
    inputBytes += chunk.length;
    if (inputBytes <= 16 * 1024 * 1024) chunks.push(chunk);
  }
  if (!inputBytes || inputBytes > 16 * 1024 * 1024)
    throw new Error("Empty or oversized input. Narrow the source.");
  const text = Buffer.concat(chunks).toString("utf8");
  const result =
    mode === "usage" ? usage(text) : mode === "ci" ? ci(text) : excerpt(text);
  const payload = JSON.stringify(result);
  console.log(
    JSON.stringify({
      inputBytes,
      payloadBytes: Buffer.byteLength(payload),
      ...result,
    }),
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
