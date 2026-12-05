import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CityLocation } from '../types';
import {
  clearFavoriteMemoryForTests,
  FAVORITE_CITIES_KEY,
  formatFavoritePillLabel,
  isFavoriteCity,
  loadFavoriteCities,
  MAX_FAVORITE_CITIES,
  removeFavoriteCity,
  toggleFavoriteCity,
} from '../../storage/favoriteCities';

function makeCity(id: string, name: string, lat: number, lon: number, region?: string): CityLocation {
  return {
    id,
    name,
    region,
    country: '中国',
    latitude: lat,
    longitude: lon,
    source: 'manual',
  };
}

describe('favorite cities local persistence', () => {
  let records: Map<string, string>;

  beforeEach(() => {
    clearFavoriteMemoryForTests();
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
    clearFavoriteMemoryForTests();
    vi.unstubAllGlobals();
  });

  it('adds, persists, reloads, deduplicates, and removes favorite cities', () => {
    const beijing = makeCity('local:beijing', '北京', 39.9042, 116.4074, '北京');
    const kunshan = makeCity('cn:101190404', '昆山', 31.3856, 120.9807, '苏州 · 江苏');

    const added1 = toggleFavoriteCity([], beijing);
    expect(added1.added).toBe(true);
    expect(added1.limitReached).toBe(false);
    expect(added1.items).toHaveLength(1);

    const added2 = toggleFavoriteCity(added1.items, kunshan);
    expect(added2.added).toBe(true);
    expect(added2.items.map((c) => c.id)).toEqual(['local:beijing', 'cn:101190404']);
    expect(isFavoriteCity(added2.items, beijing)).toBe(true);

    // Reload from localStorage fresh
    clearFavoriteMemoryForTests();
    const reloaded = loadFavoriteCities();
    expect(reloaded.map((c) => c.name)).toEqual(['北京', '昆山']);

    // Toggle existing city removes it
    const removed = toggleFavoriteCity(reloaded, beijing);
    expect(removed.added).toBe(false);
    expect(removed.items.map((c) => c.id)).toEqual(['cn:101190404']);

    // Direct remove by id
    const empty = removeFavoriteCity(removed.items, 'cn:101190404');
    expect(empty).toEqual([]);
  });

  it('enforces MAX_FAVORITE_CITIES without evicting existing entries', () => {
    let list: CityLocation[] = [];
    for (let i = 0; i < MAX_FAVORITE_CITIES; i += 1) {
      const res = toggleFavoriteCity(list, makeCity(`city:${i}`, `城市${i}`, 30 + i * 0.5, 110 + i * 0.5));
      expect(res.added).toBe(true);
      list = res.items;
    }
    expect(list).toHaveLength(MAX_FAVORITE_CITIES);

    const overflow = toggleFavoriteCity(list, makeCity('city:extra', '第13城', 22.5, 114.0));
    expect(overflow.added).toBe(false);
    expect(overflow.limitReached).toBe(true);
    expect(overflow.items).toHaveLength(MAX_FAVORITE_CITIES);
    expect(overflow.items.some((c) => c.id === 'city:extra')).toBe(false);
  });

  it('filters corrupted storage entries and keeps in-memory state when localStorage writes throw', () => {
    records.set(
      FAVORITE_CITIES_KEY,
      JSON.stringify([
        { id: 'bad:coords', name: '坏坐标', source: 'manual', latitude: 999, longitude: 0 },
        { id: 'local:tokyo', name: '东京', source: 'manual', latitude: 35.6762, longitude: 139.6503, country: '日本' },
      ]),
    );
    expect(loadFavoriteCities().map((c) => c.id)).toEqual(['local:tokyo']);

    // Simulate quota error on write while stale data remains readable
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => records.get(key) ?? null,
      setItem: vi.fn(() => {
        throw new DOMException('Storage full', 'QuotaExceededError');
      }),
    });
    const res = toggleFavoriteCity([], makeCity('local:paris', '巴黎', 48.8566, 2.3522, '法兰西岛'));
    expect(res.added).toBe(true);
    expect(res.persisted).toBe(false);
    expect(res.items).toHaveLength(1);
    expect(loadFavoriteCities().map((c) => c.id)).toEqual(['local:paris']);
  });

  it('deduplicates GPS fix with missing region against manual catalog city and syncs cross-tab writes', () => {
    const manualBeijing = makeCity('local:beijing', '北京', 39.9042, 116.4074, '北京');
    const gpsBeijing: CityLocation = {
      id: 'gps:39.90,116.41',
      name: '北京',
      latitude: 39.9042,
      longitude: 116.4074,
      source: 'gps',
    };

    const first = toggleFavoriteCity([], manualBeijing);
    expect(first.persisted).toBe(true);
    expect(isFavoriteCity(first.items, gpsBeijing)).toBe(true);

    // Toggling GPS Beijing removes the existing manual Beijing instead of adding a duplicate
    const unstarred = toggleFavoriteCity(first.items, gpsBeijing);
    expect(unstarred.added).toBe(false);
    expect(unstarred.items).toEqual([]);

    // Simulate another tab writing Shanghai directly to localStorage
    const shanghai = makeCity('local:shanghai', '上海', 31.2304, 121.4737, '上海');
    records.set(FAVORITE_CITIES_KEY, JSON.stringify([shanghai]));
    const merged = toggleFavoriteCity(loadFavoriteCities(), manualBeijing);
    expect(merged.items.map((c) => c.id)).toEqual(['local:shanghai', 'local:beijing']);
  });

  it('disambiguates favorite pill labels including same-name same-region collisions', () => {
    const bjChaoyang = makeCity('cn:101010300', '朝阳', 39.9215, 116.4864, '北京 · 北京');
    const lnChaoyang = makeCity('cn:101071201', '朝阳', 41.5735, 120.4508, '朝阳 · 辽宁');
    const panjin1 = makeCity('cn:101071301', '盘锦', 41.1243, 122.0707, '盘锦 · 辽宁');
    const panjin2 = makeCity('cn:101071302', '盘锦', 41.1900, 122.0600, '辽宁');
    const shanghai = makeCity('local:shanghai', '上海', 31.2304, 121.4737, '上海');
    const list = [bjChaoyang, lnChaoyang, panjin1, panjin2, shanghai];

    expect(formatFavoritePillLabel(bjChaoyang, list)).toBe('朝阳·北京');
    expect(formatFavoritePillLabel(lnChaoyang, list)).toBe('朝阳·辽宁');
    expect(formatFavoritePillLabel(panjin1, list)).toBe('盘锦·辽宁 1');
    expect(formatFavoritePillLabel(panjin2, list)).toBe('盘锦·辽宁 2');
    expect(formatFavoritePillLabel(shanghai, list)).toBe('上海');
  });
});
