import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8" }).trimEnd();

const maxBytes = 8192;
const maxPaths = 12;

// Hash actual working bytes, including staged and unstaged edits. Never follow
// paths from a checkpoint without rechecking them in the calling checkout.
function snapshot(path) {
  if (
    path.length > 240 ||
    !/^[\w./ -]+\.(?:md|[cm]?[jt]sx?|sql|css|html|ya?ml)$/.test(path) ||
    path
      .split("/")
      .some(
        (part) =>
          !part ||
          part === "." ||
          part === ".." ||
          part === ".git" ||
          part === ".diagnostics",
      )
  )
    return null;
  const entry = git(
    "--literal-pathspecs",
    "ls-files",
    "--stage",
    "-z",
    "--",
    path,
  );
  if (
    !/^100(?:644|755) [a-f0-9]+ 0\t/.test(entry) ||
    entry.split("\t")[1] !== path + "\0"
  )
    return null;
  const file = join(process.cwd(), path);
  try {
    if (realpathSync(file) !== file) return null;
    const info = lstatSync(file);
    if (!info.isFile() || info.size > 2 * 1024 * 1024) return null;
    const bytes = readFileSync(file);
    if (bytes.length > 2 * 1024 * 1024) return null;
    return { bytes, hash: createHash("sha256").update(bytes).digest("hex") };
  } catch {
    return null;
  }
}

function fingerprint(path) {
  return snapshot(path)?.hash;
}

function compare(record) {
  if (!record) return { rev: "new" };
  const { fingerprints, navigation, ...summary } = record;
  if (navigation) summary.hasNavigation = true;
  if (!fingerprints) return summary;
  const entries = Object.entries(fingerprints);
  if (entries.length > maxPaths) throw new Error("Invalid checkpoint");
  const changes = { unchanged: [], changed: [], unavailable: [] };
  for (const [path, previous] of entries) {
    const current = fingerprint(path);
    if (!current) changes.unavailable.push(path);
    else if (current === previous) changes.unchanged.push(path);
    else changes.changed.push(path);
  }
  return { ...summary, changes };
}

async function session(args) {
  const [action, input, rev, phase, next] = args;
  const paths = args.slice(action === "nav" ? 4 : 5);
  const key = input?.toLowerCase();
  if (
    !key ||
    !/^[a-z0-9][a-z0-9-]{0,63}$/.test(key) ||
    args.length !==
      { read: 2, save: 5 + paths.length, nav: 4 + paths.length, clear: 3 }[
        action
      ] ||
    paths.length > maxPaths ||
    (action === "save" &&
      (!/^[a-z0-9-]{1,32}$/.test(phase) ||
        !next.trim() ||
        next.length > 200 ||
        /[\x00-\x1f]/.test(next)))
  ) {
    throw new Error(
      'Use read KEY | save KEY REV phase "next action (max 200 chars)" [paths...] | nav KEY REV SYMBOL [paths...] | clear KEY REV',
    );
  }

  // Git lists the primary worktree first. NUL delimiters preserve paths with spaces.
  const first = git("worktree", "list", "--porcelain", "-z").split("\0\0")[0];
  if (!first.startsWith("worktree ") || first.includes("\0bare"))
    throw new Error("Primary checkout required");
  const root = first.split("\0")[0].slice(9);
  const relative = `.diagnostics/project-sessions/${key}.json`;
  git("-C", root, "check-ignore", "-q", "--", relative);
  const file = join(root, relative);
  const dir = join(root, ".diagnostics", "project-sessions");
  for (const path of [join(root, ".diagnostics"), dir, file]) {
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink())
      throw new Error("Unsafe checkpoint path");
  }
  const read = () => {
    if (!existsSync(file)) return null;
    const info = lstatSync(file);
    if (!info.isFile() || info.size > maxBytes)
      throw new Error("Invalid checkpoint");
    return JSON.parse(readFileSync(file, "utf8"));
  };
  if (action === "read") return compare(read());

  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const lock = file + ".lock";
  mkdirSync(lock, { mode: 0o700 });
  const temp = join(lock, "pending");
  try {
    const current = read();
    if ((current?.rev ?? "new") !== rev)
      throw new Error("Checkpoint changed. Recheck before continuing.");
    if (action === "clear") {
      if (current) unlinkSync(file);
      return { rev: "new" };
    }
    let result;
    const record =
      action === "nav"
        ? { ...current, rev: randomUUID() }
        : {
            rev: randomUUID(),
            updated: new Date().toISOString(),
            worktree: git("rev-parse", "--show-toplevel"),
            branch: git("branch", "--show-current") || "detached",
            head: git("rev-parse", "HEAD"),
            phase,
            next,
          };
    if (action === "nav") {
      if (!current) throw new Error("Save a checkpoint first");
      const { navigate } = await import("./project-navigation.mjs");
      const map = await navigate(phase, paths, current.navigation, snapshot);
      if (map.result.cached) record.navigation = map.cache;
      else delete record.navigation;
      result = map.result;
    } else {
      if (current?.navigation) record.navigation = current.navigation;
      if (paths.length) {
        record.fingerprints = Object.fromEntries(
          paths.map((path) => {
            const hash = fingerprint(path);
            if (!hash)
              throw new Error(
                "Fingerprint requires a safe tracked source file",
              );
            return [path, hash];
          }),
        );
      }
    }
    let data = JSON.stringify(record) + "\n";
    // A navigation hint must never crowd out a real handoff.
    if (Buffer.byteLength(data) > maxBytes && record.navigation) {
      delete record.navigation;
      if (result) result.cached = false;
      data = JSON.stringify(record) + "\n";
    }
    if (Buffer.byteLength(data) > maxBytes)
      throw new Error("Checkpoint too large");
    writeFileSync(temp, data, {
      mode: 0o600,
      flag: "wx",
    });
    renameSync(temp, file);
    return { rev: record.rev, ...result };
  } finally {
    if (existsSync(temp)) unlinkSync(temp);
    rmdirSync(lock);
  }
}

try {
  console.log(JSON.stringify(await session(process.argv.slice(2))));
} catch (error) {
  console.error(
    error.code === "EEXIST"
      ? "Checkpoint busy. Check the writer."
      : error.message,
  );
  process.exitCode = 1;
}
