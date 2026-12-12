import { expect, it } from 'vitest';
import type { OutputBundle } from 'rollup';
import { shellAssets } from './shellAssets';

function chunk(name: string, imports: string[] = [], isEntry = false) {
  return { type: 'chunk', name, fileName: name + '.js', imports, isEntry,
    dynamicImports: isEntry ? ['pet3d.js'] : [],
    viteMetadata: { importedCss: new Set([name + '.css']) } };
}

it('follows static imports and CSS from every entry once, excluding all lazy dependencies', () => {
  const chunks = [
    chunk('index', ['ui.js'], true), chunk('extra', ['ui.js'], true),
    chunk('ui', ['shared.js']), chunk('shared', ['ui.js']),
    chunk('pet3d', ['three.js', 'shared.js']), chunk('three', ['three-core.js']), chunk('three-core'), chunk('orphan'),
  ];
  const bundle = Object.fromEntries(chunks.map(c => [c.fileName, c])) as unknown as OutputBundle;
  expect(shellAssets(bundle)).toEqual([
    '/extra.css', '/extra.js', '/index.css', '/index.js', '/shared.css', '/shared.js', '/ui.css', '/ui.js',
  ]);
  chunks[0].imports.push('three.js');
  expect(() => shellAssets(bundle)).toThrow('three.js');
  chunks[0].imports = ['three-core.js'];
  expect(() => shellAssets(bundle)).toThrow('three-core.js');
});
