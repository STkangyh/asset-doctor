import { GENERATED_MARKER, IDENT_RE, camelCase } from "./util.js";

type Node = { [key: string]: Node | string };

function keyFor(node: Node, fileName: string): string {
  const stem = fileName.replace(/\.[^.]+$/, "");
  let key = camelCase(stem) || stem;
  if (!(key in node)) return key;
  key = camelCase(fileName) || fileName; // disambiguate by extension
  let i = 2;
  let candidate = key;
  while (candidate in node) candidate = key + i++;
  return candidate;
}

function serialize(node: Node, depth: number): string {
  const pad = "  ".repeat(depth);
  const keys = Object.keys(node).sort();
  const lines = keys.map((k) => {
    const v = node[k]!;
    const key = IDENT_RE.test(k) ? k : JSON.stringify(k);
    return typeof v === "string"
      ? `${pad}${key}: ${JSON.stringify(v)},`
      : `${pad}${key}: ${serialize(v, depth + 1)},`;
  });
  return "{\n" + lines.join("\n") + "\n" + "  ".repeat(depth - 1) + "}";
}

/**
 * Generate a typed TypeScript manifest module from a list of public web paths
 * (as produced by {@link collectAssets}). The result is a nested `assets`
 * object mirroring the directory structure, plus a flat `assetList` and an
 * `AssetPath` union type — so a typo in an asset path is a compile error.
 */
export function generateManifest(webPaths: Iterable<string>): string {
  const sorted = [...webPaths].sort();
  const root: Node = {};

  for (const p of sorted) {
    const segs = p.slice(1).split("/");
    const file = segs.pop()!;
    let node = root;
    for (const dir of segs) {
      let key = camelCase(dir) || dir;
      if (typeof node[key] === "string") key += "Dir";
      node = (node[key] ??= {}) as Node;
    }
    node[keyFor(node, file)] = p;
  }

  const list = sorted.map((p) => `  ${JSON.stringify(p)},`).join("\n");

  return [
    `// ${GENERATED_MARKER} — do not edit.`,
    `// Regenerate with: npx asset-doctor manifest`,
    ``,
    `export const assets = ${serialize(root, 1)} as const;`,
    ``,
    `export const assetList = [`,
    list,
    `] as const;`,
    ``,
    `export type AssetPath = (typeof assetList)[number];`,
    ``,
  ].join("\n");
}
