// Generate an offline, dependency-free browser regression page. Open the output
// in a WebGL2 browser to see real renderer.info counts and the contact sheet.
import { writeFileSync } from 'node:fs';
import { build } from 'vite';

const result = await build({
  configFile: false, logLevel: 'error', define: { 'import.meta.env.DEV': 'true' },
  build: { write: false, lib: { name: 'WebGLTest', entry: 'scripts/diorama.browser.ts', formats: ['iife'] } },
});
const page = process.argv[2] ?? 'dist/check-diorama.html';
writeFileSync(page, `<!doctype html><meta charset="utf-8"><title>Diorama WebGL check</title>
<style>body{margin:0;font:14px system-ui}canvas{display:block;width:min(100%,1600px);height:auto}</style>
<body><div id="result">Rendering…</div>
<script>window.onerror = message => document.getElementById('result').textContent = message</script>
<script>${result[0].output[0].code}</script>`);
console.log(page);
