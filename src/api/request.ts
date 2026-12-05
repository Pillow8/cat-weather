export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export function assertNotAborted(signal?: AbortSignal): void {
  if (!signal?.aborted) return;
  throw signal.reason ?? new DOMException('Aborted', 'AbortError');
}

export function raceWithAbort<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });
    if (signal.aborted) onAbort();
    work.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });
}

export async function requestJson(
  url: URL, options: RequestOptions, defaultTimeoutMs: number,
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; retryAfter: string | null }> {
  assertNotAborted(options.signal);
  const controller = new AbortController();
  const forwardAbort = () => controller.abort(options.signal?.reason);
  options.signal?.addEventListener('abort', forwardAbort, { once: true });
  const timer = setTimeout(
    () => controller.abort(new DOMException('请求超时', 'TimeoutError')),
    options.timeoutMs ?? defaultTimeoutMs,
  );

  try {
    return await raceWithAbort((async () => {
      const response = await (options.fetchImpl ?? fetch)(url, { signal: controller.signal });
      if (!response.ok) {
        const retryAfter = response.headers.get('Retry-After');
        void response.body?.cancel().catch(() => {});
        return { ok: false, status: response.status, retryAfter } as const;
      }
      return { ok: true, data: await response.json() } as const;
    })(), controller.signal);
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}
