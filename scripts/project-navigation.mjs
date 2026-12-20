// Syntactic hints within a caller-selected working set, never an impact graph.
async function scan(path, bytes, symbol) {
  const { default: ts } = await import("typescript");
  const source = ts.createSourceFile(
    path,
    bytes.toString("utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  if (source.parseDiagnostics.length) return { incomplete: true, hits: [] };
  const outline = symbol === "-";
  const names = new Set([symbol]);
  const hits = [];
  let omitted = 0;
  const line = (pos) => source.getLineAndCharacterOfPosition(pos).line + 1;
  function add(kind, node, name) {
    if (hits.length >= 12 || name.length > 80) {
      omitted++;
      return;
    }
    hits.push([kind, name, line(node.getStart(source)), line(node.end)]);
  }
  // Collect import aliases before traversing calls, regardless of statement order.
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    const clause = statement.importClause;
    const bindings = clause?.namedBindings;
    const entries =
      bindings && ts.isNamedImports(bindings) ? bindings.elements : [bindings];
    for (const entry of [clause, ...entries]) {
      const local = entry?.name?.text;
      if (local && (local === symbol || entry.propertyName?.text === symbol)) {
        names.add(local);
        add("import", statement, local);
      }
    }
  }
  function visit(node) {
    if (
      node.name &&
      ts.isIdentifier(node.name) &&
      (ts.isFunctionDeclaration(node) ||
        ts.isClassDeclaration(node) ||
        ts.isVariableDeclaration(node) ||
        ts.isMethodDeclaration(node) ||
        ts.isInterfaceDeclaration(node) ||
        ts.isTypeAliasDeclaration(node) ||
        ts.isEnumDeclaration(node))
    ) {
      const name = node.name.text;
      if (outline || name === symbol) add("def", node, name);
    }
    if (!outline && ts.isIdentifier(node) && names.has(node.text)) {
      const parent = node.parent;
      const target =
        ts.isPropertyAccessExpression(parent) && parent.name === node
          ? parent
          : node;
      const owner = target.parent;
      if (
        (ts.isCallExpression(owner) || ts.isNewExpression(owner)) &&
        owner.expression === target
      )
        add("call", target, node.text);
      else if (
        ts.isJsxOpeningElement(owner) ||
        ts.isJsxSelfClosingElement(owner)
      )
        add("jsx", target, node.text);
      else if (parent.name !== node && !ts.isImportSpecifier(parent))
        add("ref", node, node.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return omitted ? { hits, omitted } : { hits };
}

export async function navigate(symbol, paths, prior, snapshot) {
  if (!/^(?:-|[A-Za-z_$][\w$]{0,79})$/.test(symbol))
    throw new Error("Use one identifier or - for declarations");
  const previous = prior?.version === 1 ? prior.files : {};
  const selected = paths.length ? [...new Set(paths)] : Object.keys(previous);
  if (!selected.length || selected.length > 12)
    throw new Error("Select 1–12 tracked JS/TS paths");
  const files = {};
  const results = [];
  for (const path of selected) {
    if (!/\.[cm]?[jt]sx?$/.test(path)) throw new Error("Expected JS/TS source");
    const input = snapshot(path);
    if (!input) {
      // Retain only previously validated path names so a restored file is retried.
      if (Object.hasOwn(previous, path)) files[path] = null;
      results.push({ path, unavailable: true });
      continue;
    }
    const old = previous[path];
    const reused = prior?.symbol === symbol && old?.hash === input.hash;
    const data = reused ? old.data : await scan(path, input.bytes, symbol);
    files[path] = { hash: input.hash, data };
    results.push({ path, reused, ...data });
  }
  return {
    cache: { version: 1, symbol, files },
    result: { symbol, cached: Object.keys(files).length > 0, results },
  };
}
