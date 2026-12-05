import type { CityLocation } from '../domain/types';
import { asRecord, nonEmptyString, validCoordinates } from '../domain/weatherValues';

export const FAVORITE_CITIES_KEY = 'cat-weather:v1:favorites';
export const MAX_FAVORITE_CITIES = 12;

let memoryFallback: CityLocation[] | null = null;
let storageWriteFailed = false;
let persistenceRequested = false;

function sanitizeCityLocation(raw: unknown): CityLocation | null {
  const city = asRecord(raw);
  const id = nonEmptyString(city?.id);
  const name = nonEmptyString(city?.name);
  if (
    !city ||
    !id ||
    !name ||
    (city.source !== 'manual' && city.source !== 'gps') ||
    typeof city.latitude !== 'number' ||
    typeof city.longitude !== 'number' ||
    !validCoordinates(city.latitude, city.longitude)
  ) {
    return null;
  }

  const region = nonEmptyString(city.region);
  const country = nonEmptyString(city.country);
  return {
    id,
    name,
    source: 'manual',
    latitude: city.latitude,
    longitude: city.longitude,
    ...(region && { region }),
    ...(country && { country }),
    ...(Array.isArray(city.aliases) && {
      aliases: city.aliases.filter((alias): alias is string => typeof alias === 'string'),
    }),
  };
}

function isSameCity(
  a: Pick<CityLocation, 'id' | 'name' | 'region' | 'latitude' | 'longitude'>,
  b: Pick<CityLocation, 'id' | 'name' | 'region' | 'latitude' | 'longitude'>,
): boolean {
  if (a.id === b.id) return true;
  const sameCoords =
    Math.abs(a.latitude - b.latitude) <= 0.02 &&
    Math.abs(a.longitude - b.longitude) <= 0.02;
  if (!sameCoords || a.name !== b.name) return false;
  const regionA = a.region?.trim() ?? '';
  const regionB = b.region?.trim() ?? '';
  // Treat missing region on either side (e.g. GPS fix) as matching when name + coordinates match.
  return !regionA || !regionB || regionA === regionB;
}

function dedupeAndCap(items: readonly CityLocation[]): CityLocation[] {
  const out: CityLocation[] = [];
  for (const item of items) {
    if (out.some((existing) => isSameCity(existing, item))) continue;
    out.push(item);
    if (out.length >= MAX_FAVORITE_CITIES) break;
  }
  return out;
}

function requestPersistentStorageOnce(): void {
  if (persistenceRequested) return;
  persistenceRequested = true;
  try {
    const storage = globalThis.navigator?.storage;
    if (storage && typeof storage.persist === 'function') {
      void storage.persist().catch(() => {});
    }
  } catch {
    // Ignore unsupported environments
  }
}

export function loadFavoriteCities(): CityLocation[] {
  if (storageWriteFailed && memoryFallback !== null) {
    return [...memoryFallback];
  }
  try {
    const raw = globalThis.localStorage.getItem(FAVORITE_CITIES_KEY);
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleaned = dedupeAndCap(
          parsed
            .map(sanitizeCityLocation)
            .filter((item): item is CityLocation => item !== null),
        );
        memoryFallback = cleaned;
        return [...cleaned];
      }
      memoryFallback = [];
      return [];
    }
  } catch {
    if (memoryFallback !== null) return [...memoryFallback];
  }
  return memoryFallback ? [...memoryFallback] : [];
}

export function saveFavoriteCities(cities: readonly CityLocation[]): CityLocation[] {
  const cleaned = dedupeAndCap(
    cities
      .map(sanitizeCityLocation)
      .filter((item): item is CityLocation => item !== null),
  );
  memoryFallback = cleaned;
  try {
    globalThis.localStorage.setItem(FAVORITE_CITIES_KEY, JSON.stringify(cleaned));
    storageWriteFailed = false;
    if (cleaned.length > 0) {
      requestPersistentStorageOnce();
    }
  } catch {
    storageWriteFailed = true;
    // Keep session memory fallback when storage is unavailable or full.
  }
  return [...cleaned];
}

export function isFavoriteCity(
  favorites: readonly CityLocation[],
  city: Pick<CityLocation, 'id' | 'name' | 'region' | 'latitude' | 'longitude'> | null | undefined,
): boolean {
  if (!city) return false;
  return favorites.some((item) => isSameCity(item, city));
}

export function isFavoriteStoragePersisted(): boolean {
  return !storageWriteFailed;
}

export interface ToggleFavoriteResult {
  items: CityLocation[];
  added: boolean;
  limitReached: boolean;
  persisted: boolean;
}

export function toggleFavoriteCity(
  favorites: readonly CityLocation[],
  city: CityLocation,
): ToggleFavoriteResult {
  const sanitized = sanitizeCityLocation(city);
  if (!sanitized) {
    return { items: [...favorites], added: false, limitReached: false, persisted: !storageWriteFailed };
  }

  const existingIndex = favorites.findIndex((item) => isSameCity(item, sanitized));
  if (existingIndex >= 0) {
    const next = saveFavoriteCities(favorites.filter((_, idx) => idx !== existingIndex));
    return { items: next, added: false, limitReached: false, persisted: !storageWriteFailed };
  }

  if (favorites.length >= MAX_FAVORITE_CITIES) {
    return { items: [...favorites], added: false, limitReached: true, persisted: !storageWriteFailed };
  }

  const next = saveFavoriteCities([...favorites, sanitized]);
  return { items: next, added: true, limitReached: false, persisted: !storageWriteFailed };
}

export function removeFavoriteCity(
  favorites: readonly CityLocation[],
  cityId: string,
): CityLocation[] {
  return saveFavoriteCities(favorites.filter((item) => item.id !== cityId));
}

function buildBaseFavoriteLabel(
  city: CityLocation,
  allFavorites: readonly CityLocation[],
): string {
  const hasSameName = allFavorites.some((other) => other.id !== city.id && other.name === city.name);
  if (!hasSameName) return city.name;
  const regionPart = city.region
    ?.split(/[·,，/\s]+/)
    .map((part) => part.trim())
    .find((part) => Boolean(part) && part !== city.name);
  const qualifier = regionPart || city.country?.trim();
  return qualifier && qualifier !== city.name ? `${city.name}·${qualifier}` : city.name;
}

/**
 * Format compact label for favorite pills: shows short parent region only when
 * two saved cities share the exact same name (e.g. 朝阳·北京 vs 朝阳·辽宁),
 * and appends a subtle index if two entries still collide on region.
 */
export function formatFavoritePillLabel(
  city: CityLocation,
  allFavorites: readonly CityLocation[],
): string {
  const base = buildBaseFavoriteLabel(city, allFavorites);
  const colliding = allFavorites.filter((item) => buildBaseFavoriteLabel(item, allFavorites) === base);
  if (colliding.length <= 1) return base;
  const idx = colliding.findIndex((item) => item.id === city.id);
  return idx >= 0 ? `${base} ${idx + 1}` : base;
}

export function clearFavoriteMemoryForTests(): void {
  memoryFallback = null;
  storageWriteFailed = false;
  persistenceRequested = false;
}
