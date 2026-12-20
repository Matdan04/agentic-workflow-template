// Local smoke checks for a change to the Project agent helpers. No app or database required.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  readFileSync,
  symlinkSync,
  unlinkSync,
  rmSync,
} from "node:fs";
import { resolve, join } from "node:path";

function summary(input, ...args) {
  return JSON.parse(
    execFileSync(process.execPath, ["scripts/project-context.mjs", ...args], {
      input,
      encoding: "utf8",
      stdio: "pipe",
    }),
  );
}
const text = "one\r\n🚀\n" + "x".repeat(13000);
const { inputBytes, payloadBytes, ...excerpt } = summary(
  text,
  "lines",
  "2",
  "3",
);
assert.equal(inputBytes, Buffer.byteLength(text));
assert.equal(payloadBytes, Buffer.byteLength(JSON.stringify(excerpt)));
assert.equal(excerpt.selected[0], "2 🚀");
assert.equal(excerpt.clipped, 1);
assert.throws(() => summary(text, "lines", "4", "5"));

const log =
  "error\n".repeat(100) +
  "0 errors\n".repeat(16) +
  "1 failed\n3 skipped\nincomplete\n1 failed, 2 skipped";
const result = summary(log, "log");
assert.deepEqual(result.signalLines, {
  error: 100,
  failure: 2,
  skipped: 2,
  incomplete: 1,
});
assert.ok(result.selected.includes("119 incomplete"));
assert.equal(result.selected.length, 16);
assert.equal(result.omitted, 104);
assert.ok(!("verdict" in result));

const run = {
  databaseId: 9,
  attempt: 2,
  headSha: "a".repeat(40),
  status: "in_progress",
  conclusion: "",
};
const jobs = [
  ...Array(13).fill({ status: "completed", conclusion: "skipped" }),
  { status: "queued" },
  {
    status: "completed",
    conclusion: "failure",
    steps: [{ name: "Build", conclusion: "failure" }],
  },
];
const ci = summary(JSON.stringify({ ...run, jobs }), "ci");
assert.equal(ci.headSha, run.headSha);
assert.equal(ci.reportedConclusion, null);
assert.deepEqual(ci.counts, { skipped: 13, queued: 1, failure: 1 });
assert.deepEqual(ci.attention[1].steps, ["Build"]);
assert.equal(ci.omittedJobs, 3);
assert.equal(
  summary(JSON.stringify({ ...run, jobs: [] }), "ci").missingJobs,
  true,
);
for (const invalid of ["{}", "{", ""])
  assert.throws(() => summary(invalid, "ci"));
const row = {
  input_tokens: 100,
  input_tokens_details: { cached_tokens: 40 },
  output_tokens: 20,
};
const usage = summary(JSON.stringify([row, row]), "usage");
assert.deepEqual(
  [usage.inputTokens, usage.cachedInputTokens, usage.outputTokens],
  [200, 80, 40],
);
assert.throws(() =>
  summary(JSON.stringify([{ ...row, input_tokens: 10 }]), "usage"),
);
assert.throws(() => summary("[{}]", "usage"));

mkdirSync(".diagnostics", { recursive: true });
const cwd = mkdtempSync(resolve(".diagnostics/project-probe-"));
try {
  // Neither Git nor the session subprocess may inherit a caller's repository,
  // alternate index, hooks or credential configuration.
  const env = {
    PATH: process.env.PATH,
    HOME: cwd,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: "/dev/null",
  };
  const options = { cwd, env, encoding: "utf8", stdio: "pipe" };
  const git = (...args) =>
    execFileSync(
      "git",
      [
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=fixture@example.invalid",
        "-c",
        "commit.gpgSign=false",
        ...args,
      ],
      options,
    );
  const inCheckout = (root, ...args) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        [resolve("scripts/project-session.mjs"), ...args],
        { ...options, cwd: root },
      ),
    );
  const session = (...args) => inCheckout(cwd, ...args);
  git("init", "-b", "fixture");
  git("commit", "--allow-empty", "-m", "base");
  const save = (...paths) =>
    session("save", "task", "new", "review", "Inspect", ...paths);
  assert.throws(() => save());
  writeFileSync(join(cwd, ".gitignore"), readFileSync(".gitignore"));
  const file = "guide.md",
    location = join(cwd, file);
  writeFileSync(location, "Example body");
  assert.throws(() => save(file));
  git("add", file);
  for (const bad of [
    "../guide.md",
    ".diagnostics/project-sessions/task.json",
    ".env",
  ])
    assert.throws(() => save(bad));
  assert.throws(() => save(...Array(13).fill(file)));
  const saved = save(file);
  const record = readFileSync(
    join(cwd, ".diagnostics/project-sessions/task.json"),
    "utf8",
  );
  assert.ok(
    !record.includes("Example body") && Buffer.byteLength(record) <= 8192,
  );
  assert.equal(git("status", "--porcelain", "--", ".diagnostics"), "");
  const changes = () => session("read", "task").changes;
  assert.deepEqual(changes().unchanged, [file]);
  writeFileSync(location, "Edited");
  assert.deepEqual(changes().changed, [file]);
  git("add", file);
  assert.deepEqual(changes().changed, [file]);
  unlinkSync(location);
  assert.deepEqual(changes().unavailable, [file]);
  symlinkSync(".gitignore", location);
  assert.deepEqual(changes().unavailable, [file]);
  assert.throws(() => session("clear", "task", "new"));
  session("clear", "task", saved.rev);
  assert.deepEqual(session("read", "task"), { rev: "new" });
  // Navigation is local-only. Use a linked fixture with different working bytes.
  const component = "widget.tsx",
    test = "widget.test.tsx";
  writeFileSync(
    join(cwd, component),
    "type Props = {};\nexport function Widget() {\n return <div>PRIVATE_BODY</div>;\n}",
  );
  writeFileSync(
    join(cwd, test),
    'import { Widget as View } from "./widget";\nView();\nconst view = <View/>;',
  );
  git("add", component, test, ".gitignore");
  git("commit", "-m", "fixture");
  const linked = join(cwd, "linked");
  git("worktree", "add", "--detach", linked, "HEAD");
  const locationCache = join(cwd, ".diagnostics/project-sessions/task.json");
  let rev = save(component).rev;
  function nav(symbol, paths = [], checkout = cwd) {
    const out = inCheckout(checkout, "nav", "task", rev, symbol, ...paths);
    rev = out.rev;
    return out;
  }
  const original = rev;
  const initial = nav("Widget", [component, test]);
  assert.deepEqual(initial.results[0].hits, [["def", "Widget", 2, 4]]);
  assert.deepEqual(
    initial.results[1].hits.map((h) => h[0]),
    ["import", "call", "jsx"],
  );
  assert.throws(() => session("nav", "task", original, "Widget"));
  assert.throws(() => nav("Widget", Array(13).fill(test)));
  assert.throws(() => nav("bad symbol"));
  assert.ok(!readFileSync(locationCache, "utf8").includes("PRIVATE_BODY"));
  assert.equal(session("read", "task").hasNavigation, true);
  assert.ok(!JSON.stringify(session("read", "task")).includes("Widget"));
  rev = session("save", "task", rev, "verify", "Check", component).rev;
  assert.ok(nav("Widget", [], linked).results.every((r) => r.reused));
  writeFileSync(join(linked, component), "export const Widget = () => null;");
  const update = nav("Widget", [], linked);
  assert.deepEqual(
    update.results.map((r) => r.reused),
    [false, true],
  );
  assert.equal(update.results[0].hits[0][2], 1);
  assert.equal(nav("-", [component]).results[0].hits[0][1], "Props");
  unlinkSync(join(cwd, component));
  assert.ok(nav("-").results[0].unavailable);
  symlinkSync(test, join(cwd, component));
  assert.ok(nav("-").results[0].unavailable);
  unlinkSync(join(cwd, component));
  writeFileSync(join(cwd, component), "const broken =");
  assert.ok(nav("-").results[0].incomplete);
  writeFileSync(join(cwd, component), "Widget();".repeat(23));
  git("add", component);
  assert.equal(nav("Widget").results[0].omitted, 11);
  assert.ok(nav("Widget", ["../outside.ts"]).results[0].unavailable);
  assert.equal(session("read", "task").hasNavigation, undefined);
  const large = Array.from({ length: 9 }, (_, n) => "long" + n + ".ts");
  for (const path of large)
    writeFileSync(
      join(cwd, path),
      Array.from(
        { length: 12 },
        (_, n) => "const " + "x".repeat(72) + n + "=1;",
      ).join("\n"),
    );
  git("add", ...large);
  assert.equal(nav("-", large).cached, false);
  assert.ok(readFileSync(locationCache).length <= 8192);
  assert.equal(session("read", "task").phase, "verify");
  nav("Widget", [test]);
  session("clear", "task", rev);
  assert.deepEqual(inCheckout(linked, "read", "task"), { rev: "new" });
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
console.log("Project context checks passed");
