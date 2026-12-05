import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildLocationCacheKey, CACHE_REFRESH_TTL_MS, clearMemoryCacheForTests, LIVE_ADVICE_TTL_MS,
  loadLastCity, loadWeatherCache, OFFLINE_MAX_TTL_MS, saveLastCity, saveWeatherCache,
} from '../../storage/cache';
import { createWeatherController } from '../locationMachine';
import { normalizeOpenMeteoResponse } from '../weatherNormalize';
import { deferred, newYork, shanghai, shanghaiForecast } from './testData';

const noon = Date.parse('2026-11-27T04:00:00Z');
const key = buildLocationCacheKey(shanghai);

describe('weather cache', () => {
  beforeEach(() => clearMemoryCacheForTests());
  afterEach(() => {
    clearMemoryCacheForTests();
    vi.unstubAllGlobals();
  });

  it('falls back when storage reads and writes throw and keeps cities isolated', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new DOMException('Access denied', 'SecurityError'); },
      setItem: () => { throw new DOMException('Storage full', 'QuotaExceededError'); },
    });
    const snapshot = normalizeOpenMeteoResponse(shanghaiForecast, key, noon);
    saveLastCity(shanghai);
    saveWeatherCache(snapshot);
    expect(loadLastCity()).toStrictEqual(shanghai);
    expect(loadWeatherCache(key, noon)).toEqual(snapshot);
    expect(loadWeatherCache(buildLocationCacheKey(newYork), noon)).toBeNull();
    expect(loadWeatherCache(key, noon + OFFLINE_MAX_TTL_MS)).toEqual(snapshot);
    expect(loadWeatherCache(key, noon + OFFLINE_MAX_TTL_MS + 1)).toBeNull();

    clearMemoryCacheForTests();
    expect(loadLastCity()).toBeNull();
    expect(loadWeatherCache(key, noon)).toBeNull();
  });

  it('keeps the latest in-memory city if a write fails but stale persistent storage is readable', () => {
    const records = new Map<string, string>();
    const setItem = vi.fn((key: string, value: string) => { records.set(key, value); });
    vi.stubGlobal('localStorage', { setItem, getItem: (key: string) => records.get(key) ?? null });
    saveLastCity(newYork);
    setItem.mockImplementation(() => { throw new DOMException('Storage full', 'QuotaExceededError'); });
    saveLastCity(shanghai);
    expect(loadLastCity()).toEqual(shanghai);
    clearMemoryCacheForTests();
    expect(loadLastCity()).toEqual(newYork);
  });

  it('rejects corrupted stored weather and accepts older snapshots without the optional daily map', () => {
    const snapshot = normalizeOpenMeteoResponse(shanghaiForecast, key, noon);
    const legacy = { ...snapshot, dailyByDate: undefined };
    const getItem = vi.fn().mockReturnValueOnce(JSON.stringify({
      ...legacy, current: { ...legacy.current, observedAt: 123 },
    })).mockReturnValueOnce(JSON.stringify(legacy));
    vi.stubGlobal('localStorage', { getItem });

    expect(loadWeatherCache(key, noon)).toBeNull();
    expect(loadWeatherCache(key, noon)).toEqual(legacy);
  });

  it('uses fresh cache, refreshes at fifteen minutes and falls back if the network fails', async () => {
    const snapshot = normalizeOpenMeteoResponse(shanghaiForecast, key, noon);
    saveLastCity(shanghai);
    saveWeatherCache(snapshot);
    let now = noon + CACHE_REFRESH_TTL_MS - 1;
    const failingFetch = deferred<unknown>();
    const fetchForecast = vi.fn().mockReturnValue(failingFetch.promise);
    const controller = createWeatherController({ now: () => now, isOnline: () => true, fetchForecast });

    await controller.bootstrap();
    expect(controller.getState()).toMatchObject({ phase: 'ready', isOfflineCache: false, isRefreshing: false });
    expect(fetchForecast).not.toHaveBeenCalled();

    now += 1;
    const refreshing = controller.handleVisibilityResume();
    expect(controller.getState().isRefreshing).toBe(true);
    failingFetch.reject(new Error('network error'));
    await refreshing;
    expect(fetchForecast).toHaveBeenCalledTimes(1);
    expect(controller.getState()).toMatchObject({
      phase: 'ready', isOfflineCache: true, isRefreshing: false,
      snapshot: { fetchedAtMs: noon }, presentation: { adviceStale: false },
    });
    controller.dispose();
  });

  it('disables live advice after two hours and removes offline data after twenty-four hours', async () => {
    saveLastCity(shanghai);
    saveWeatherCache(normalizeOpenMeteoResponse(shanghaiForecast, key, noon));
    let now = noon + LIVE_ADVICE_TTL_MS;
    const fetchForecast = vi.fn();
    const controller = createWeatherController({ now: () => now, isOnline: () => false, fetchForecast });

    await controller.bootstrap();
    expect(controller.getState()).toMatchObject({
      phase: 'ready', isOfflineCache: true, presentation: { adviceStale: false },
    });
    now += 1;
    await controller.handleVisibilityResume();
    expect(controller.getState().presentation?.adviceStale).toBe(true);

    now = noon + OFFLINE_MAX_TTL_MS;
    await controller.handleVisibilityResume();
    expect(controller.getState()).toMatchObject({ phase: 'ready', isOfflineCache: true });
    now += 1;
    await controller.handleVisibilityResume();
    expect(controller.getState()).toMatchObject({
      phase: 'error', activeLocation: null, snapshot: null, presentation: null, isOfflineCache: false,
    });
    expect(fetchForecast).not.toHaveBeenCalled();
    controller.dispose();
  });
});
