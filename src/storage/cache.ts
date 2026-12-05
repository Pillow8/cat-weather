import type { CityLocation, WeatherIconKind, WeatherSnapshot } from '../domain/types';
import { asRecord, finiteNumber, nonEmptyString, validCoordinates } from '../domain/weatherValues';

export const CACHE_REFRESH_TTL_MS = 15 * 60 * 1_000;
export const LIVE_ADVICE_TTL_MS = 2 * 60 * 60 * 1_000;
export const OFFLINE_MAX_TTL_MS = 24 * 60 * 60 * 1_000;

const LAST_CITY_KEY = 'cat-weather:v1:last-city';
const memory = new Map<string, string>();
const unpersisted = new Set<string>();
const icons = new Set<unknown>([
  'sunny_day', 'sunny_night', 'cloudy', 'foggy', 'rainy', 'snowy', 'stormy', 'unknown',
] satisfies WeatherIconKind[]);

export function buildLocationCacheKey(location: Pick<CityLocation, 'id'>): string {
  return `cat-weather:v1:forecast:${location.id}`;
}

function write(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  memory.set(key, serialized);
  try {
    globalThis.localStorage.setItem(key, serialized);
    unpersisted.delete(key);
  } catch {
    unpersisted.add(key);
  }
}

function read(key: string): unknown {
  let serialized = memory.get(key);
  if (!unpersisted.has(key)) {
    try {
      const stored = globalThis.localStorage.getItem(key);
      if (stored !== null) memory.set(key, stored);
      else memory.delete(key);
      serialized = stored ?? undefined;
    } catch {
      // A value read or written previously is still available in this session.
    }
  }
  try {
    return serialized === undefined ? null : JSON.parse(serialized);
  } catch {
    return null;
  }
}

export function saveLastCity(city: CityLocation): void {
  write(LAST_CITY_KEY, city);
}

export function loadLastCity(): CityLocation | null {
  const city = asRecord(read(LAST_CITY_KEY));
  const id = nonEmptyString(city?.id);
  const name = nonEmptyString(city?.name);
  if (!city || !id || !name
    || (city.source !== 'manual' && city.source !== 'gps')
    || typeof city.latitude !== 'number' || typeof city.longitude !== 'number'
    || !validCoordinates(city.latitude, city.longitude)) return null;

  const region = nonEmptyString(city.region);
  const country = nonEmptyString(city.country);
  return {
    id,
    name,
    source: city.source,
    latitude: city.latitude,
    longitude: city.longitude,
    ...(region && { region }),
    ...(country && { country }),
    ...(Array.isArray(city.aliases) && {
      aliases: city.aliases.filter((alias): alias is string => typeof alias === 'string'),
    }),
  };
}

export function saveWeatherCache(snapshot: WeatherSnapshot): void {
  write(snapshot.locationKey, snapshot);
}

function nullableNumbers(record: Record<string, unknown>, fields: string[]): boolean {
  return fields.every((field) => record[field] === null || finiteNumber(record[field]) !== null);
}

function hasDailyValues(record: Record<string, unknown>): boolean {
  return nullableNumbers(record, ['weatherCode', 'tempMax', 'tempMin', 'precipProbMax']);
}

function validForecastItem(value: unknown): boolean {
  const item = asRecord(value);
  return !!item && hasDailyValues(item) && icons.has(item.icon)
    && typeof item.date === 'string' && typeof item.isToday === 'boolean'
    && typeof item.weekdayLabel === 'string' && typeof item.shortDateLabel === 'string'
    && typeof item.weatherLabel === 'string';
}

function validAirQuality(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  const air = asRecord(value);
  return !!air
    && (air.observedAt === null || typeof air.observedAt === 'string')
    && (air.source === undefined || air.source === 'waqi' || air.source === 'cams')
    && (air.valueMode === undefined || air.valueMode === 'aqi' || air.valueMode === 'concentration')
    && (air.stationName === undefined || air.stationName === null || typeof air.stationName === 'string')
    && nullableNumbers(air, ['usAqi', 'pm25', 'pm10', 'ozone', 'nitrogenDioxide', 'uvIndex']);
}

export function loadWeatherCache(locationKey: string, nowMs = Date.now()): WeatherSnapshot | null {
  const snapshot = asRecord(read(locationKey));
  const current = asRecord(snapshot?.current);
  const cooling = asRecord(snapshot?.cooling);
  const dailyByDate = asRecord(snapshot?.dailyByDate);
  if (!snapshot || snapshot.locationKey !== locationKey
    || typeof snapshot.fetchedAtMs !== 'number' || !Number.isFinite(snapshot.fetchedAtMs)
    || nowMs - snapshot.fetchedAtMs > OFFLINE_MAX_TTL_MS
    || typeof snapshot.timezone !== 'string' || typeof snapshot.targetDate !== 'string'
    || !nullableNumbers(snapshot, ['todayMin', 'todayMax'])
    || !current || (current.observedAt !== null && typeof current.observedAt !== 'string')
    || (current.isDay !== null && typeof current.isDay !== 'boolean')
    || !nullableNumbers(current, ['temperature', 'apparentTemperature', 'humidity', 'windSpeedKmh', 'weatherCode'])
    || !cooling || typeof cooling.isCooling !== 'boolean'
    || !nullableNumbers(cooling, ['deltaMaxC', 'yesterdayMaxC', 'todayMaxC'])
    || !Array.isArray(snapshot.forecast5Days) || !snapshot.forecast5Days.every(validForecastItem)
    || !validAirQuality(snapshot.airQuality)
    || (snapshot.dailyByDate !== undefined && !dailyByDate)) return null;

  if (dailyByDate) {
    for (const value of Object.values(dailyByDate)) {
      const daily = asRecord(value);
      if (!daily || !hasDailyValues(daily)) return null;
    }
  }

  return snapshot as unknown as WeatherSnapshot;
}

export function clearMemoryCacheForTests(): void {
  memory.clear();
  unpersisted.clear();
}
