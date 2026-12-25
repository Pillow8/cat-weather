import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildLocationCacheKey,
  clearMemoryCacheForTests,
  OFFLINE_MAX_TTL_MS,
  saveLastCity,
  saveWeatherCache,
} from '../../storage/cache';
import {
  buildPet3DPosterKey,
  clearPet3DPosterMemoryForTests,
  loadPet3DPoster,
  PET_3D_POSTER_KEY,
  savePet3DPoster,
} from '../../storage/pet3dPoster';
import { peekCachedWeatherState } from '../locationMachine';
import { resolvePetSceneState } from '../petSceneState';
import { normalizeOpenMeteoResponse } from '../weatherNormalize';
import { shanghai, shanghaiForecast } from './testData';

const noon = Date.parse('2026-11-27T04:00:00Z');

describe('cold-start fast path & 3D poster handoff', () => {
  let records: Map<string, string>;

  beforeEach(() => {
    clearMemoryCacheForTests();
    clearPet3DPosterMemoryForTests();
    records = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => records.get(key) ?? null,
      setItem: (key: string, value: string) => {
        records.set(key, value);
      },
      removeItem: (key: string) => {
        records.delete(key);
      },
      clear: () => {
        records.clear();
      },
    });
  });

  afterEach(() => {
    clearMemoryCacheForTests();
    clearPet3DPosterMemoryForTests();
    vi.unstubAllGlobals();
  });

  it('hydrates cached weather synchronously on cold launch without flashing onboarding', () => {
    expect(peekCachedWeatherState(noon)).toBeNull();

    saveLastCity(shanghai);
    const key = buildLocationCacheKey(shanghai);
    saveWeatherCache(normalizeOpenMeteoResponse(shanghaiForecast, key, noon));

    const ready = peekCachedWeatherState(noon + 60_000);
    expect(ready).toMatchObject({
      phase: 'ready',
      activeLocation: { id: shanghai.id, name: shanghai.name },
    });
    expect(ready?.snapshot).not.toBeNull();
    expect(ready?.presentation).not.toBeNull();

    // When cache expires past 24h, hydrates straight into loading with the saved city (not onboarding)
    const expired = peekCachedWeatherState(noon + OFFLINE_MAX_TTL_MS + 10);
    expect(expired).toMatchObject({
      phase: 'loading',
      activeLocation: { id: shanghai.id },
      snapshot: null,
    });
  });

  it('saves, reloads, and key-matches 3D poster snapshots safely', () => {
    const snapshot = normalizeOpenMeteoResponse(shanghaiForecast, buildLocationCacheKey(shanghai), noon);
    const sceneA = resolvePetSceneState({ breedId: 'cat-orange', mood: 'sunny_day', snapshot, location: shanghai, nowMs: noon });
    const sceneB = resolvePetSceneState({ breedId: 'dog-bichon', mood: 'sunny_day', snapshot, location: shanghai, nowMs: noon });
    const keyA = buildPet3DPosterKey(sceneA);
    const keyB = buildPet3DPosterKey(sceneB);
    expect(keyA).not.toBe(keyB);

    const drawImage = vi.fn();
    const clearRect = vi.fn();
    const visiblePixels = new Uint8ClampedArray(140 * 100 * 4).fill(255);
    const transparentPixels = new Uint8ClampedArray(140 * 100 * 4);
    let currentPixels = transparentPixels;
    vi.stubGlobal('document', {
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: () => ({ clearRect, drawImage, getImageData: () => ({ data: currentPixels }) }),
        toDataURL: (type: string) => (type === 'image/webp' ? 'data:image/webp;base64,AAAA' : 'data:image/png;base64,BBBB'),
      }),
    });

    const mockWebglCanvas = { width: 560, height: 400 } as unknown as HTMLCanvasElement;
    // Completely transparent frame is rejected
    expect(savePet3DPoster(keyA, mockWebglCanvas)).toBe(false);
    expect(loadPet3DPoster(keyA)).toBeNull();

    // Non-empty rendered frame persists cleanly
    currentPixels = visiblePixels;
    expect(savePet3DPoster(keyA, mockWebglCanvas)).toBe(true);
    expect(drawImage).toHaveBeenCalledTimes(2);
    expect(loadPet3DPoster(keyA)).toBe('data:image/webp;base64,AAAA');
    expect(loadPet3DPoster(keyB)).toBeNull();

    // Survives cold reload from localStorage
    clearPet3DPosterMemoryForTests();
    expect(records.has(PET_3D_POSTER_KEY)).toBe(true);
    expect(loadPet3DPoster(keyA)).toBe('data:image/webp;base64,AAAA');
  });
});
