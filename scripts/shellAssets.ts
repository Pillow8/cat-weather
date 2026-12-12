import type { OutputBundle } from 'rollup';

// Only traverse synchronous dependencies. A dynamic entry can itself have CSS
// and a large shared vendor graph, all optional for the offline shell.
export function shellAssets(bundle: OutputBundle) {
  const assets = new Set<string>();
  function visit(file: string) {
    const chunk = bundle[file];
    if (chunk?.type !== 'chunk' || assets.has(file)) return;
    if (/^(three|pet3d)(-|$)/.test(chunk.name)) {
      throw new Error(`Optional renderer entered the static app graph: ${file}`);
    }
    assets.add(file);
    chunk.viteMetadata?.importedCss.forEach((css) => assets.add(css));
    chunk.imports.forEach(visit);
  }
  for (const output of Object.values(bundle)) {
    if (output.type === 'chunk' && output.isEntry) visit(output.fileName);
  }
  return [...assets].sort().map((file) => '/' + file);
}
