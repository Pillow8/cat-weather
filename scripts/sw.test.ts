import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

function worker(optionalAssets: string[] = []) {
  const handlers: Record<string, (event: unknown) => void> = {};
  const shell = { put: vi.fn(async () => {}) };
  const runtimeEntries = [
    { url: 'https://example.test/assets/three-OLD.js' },
    { url: 'https://example.test/assets/pet3d-CUR.js' },
  ];
  const runtime = {
    match: vi.fn(async () => undefined),
    put: vi.fn(async () => {}),
    keys: vi.fn(async () => runtimeEntries),
    delete: vi.fn(async () => true),
  };
  const names = ['cat-weather-shell-old', 'cat-weather-shell-v1', 'cat-weather-3d-v1', 'another-app'];
  const caches = {
    open: vi.fn(async (key: string) => key === names[2] ? runtime : shell),
    keys: async () => names,
    delete: vi.fn(async () => true),
    match: vi.fn(async () => new Response('SVG shell')),
  };
  const self = {
    addEventListener: (type: string, fn: typeof handlers[string]) => { handlers[type] = fn; },
    skipWaiting: vi.fn(), clients: { claim: vi.fn() }, location: { origin: 'https://example.test' },
  };
  const fetch = vi.fn(async () => new Response('module', { status: 200, headers: { 'content-type': 'text/javascript' } }));
  class MockRequest {
    url: string;
    cache?: string;
    constructor(url: string, init?: { cache?: string }) {
      this.url = url;
      this.cache = init?.cache;
    }
  }
  const source = readFileSync('public/sw.js', 'utf8').replace(
    '/* __VITE_OPTIONAL_3D_ASSETS__ */',
    optionalAssets.map((u) => `'${u}',`).join('\n  '),
  );
  runInNewContext(source, { self, caches, fetch, URL, Request: MockRequest });
  const dispatch = (type: string, path = '', mode = 'cors') => new Promise<Response>((resolve) => {
    handlers[type]({ waitUntil: resolve, respondWith: resolve, request: { method: 'GET', mode, url: self.location.origin + path } });
  });
  return { dispatch, caches, shell, runtime, fetch };
}

it('installs unhashed assets with cache reload, skips 3D cache, and prunes superseded shell & 3D assets', async () => {
  const { dispatch, caches, shell, runtime, fetch } = worker(['/assets/pet3d-CUR.js', '/assets/three-CUR.js']);
  await dispatch('install');
  expect(shell.put).toHaveBeenCalled();
  expect(fetch.mock.calls.some(([arg]) => typeof arg === 'object' && arg?.url === '/index.html' && arg?.cache === 'reload')).toBe(true);
  expect(caches.open.mock.calls).toEqual([['cat-weather-shell-v1']]);
  await dispatch('activate');
  expect(caches.delete.mock.calls).toEqual([['cat-weather-shell-old']]);
  expect(runtime.delete).toHaveBeenCalledTimes(1);
  expect(runtime.delete).toHaveBeenCalledWith({ url: 'https://example.test/assets/three-OLD.js' });
});

it('isolates runtime modules and serves cached shell instantaneously on navigation with network fallback', async () => {
  const { dispatch, caches, runtime, fetch } = worker();
  await dispatch('fetch', '/assets/pet3d-X_2.js');
  expect(caches.open).toHaveBeenCalledWith('cat-weather-3d-v1');
  expect(runtime.put).toHaveBeenCalledOnce();
  fetch.mockRejectedValue(new Error('offline'));
  await expect(dispatch('fetch', '/assets/three-2-B.js')).rejects.toThrow('offline');
  const response = await dispatch('fetch', '/?preview=3d-gate', 'navigate');
  expect(await response.text()).toBe('SVG shell');
  expect(caches.match).toHaveBeenCalledWith('/index.html', { cacheName: 'cat-weather-shell-v1' });
  // When cache misses on a cold uncached install, falls back to network fetch.
  caches.match.mockResolvedValueOnce(undefined as unknown as Response);
  fetch.mockResolvedValueOnce(new Response('fresh html'));
  const live = await dispatch('fetch', '/', 'navigate');
  expect(await live.text()).toBe('fresh html');
});
