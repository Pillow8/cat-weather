import type { CityLocation, SearchResultState } from '../domain/types';
import { asRecord, finiteNumber, nonEmptyString, normalizeCityName, validCoordinates } from '../domain/weatherValues';
import { isChinaProvinceName, searchChinaRegions } from './chinaRegions';
import { BUILTIN_CITIES, searchLocalCities } from './fallbackCities';
import { assertNotAborted, raceWithAbort, requestJson, type RequestOptions } from './request';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const MAX_RETRY_AFTER_MS = 5_000;
const MAX_ATTEMPTS = 3;

export class WeatherApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly retryAfterMs?: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'WeatherApiError';
  }
}

function parseRetryAfter(header: string | null): number | undefined {
  const value = header?.trim();
  if (!value) return undefined;
  if (/^\d+$/.test(value)) return Number(value) * 1_000;
  const date = Date.parse(value);
  return Number.isFinite(date) ? Math.max(0, date - Date.now()) : undefined;
}

async function waitForRetry(delayMs: number, signal?: AbortSignal): Promise<void> {
  assertNotAborted(signal);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const delay = new Promise<void>((resolve) => { timer = setTimeout(resolve, delayMs); });
  try {
    await (signal ? raceWithAbort(delay, signal) : delay);
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOpenMeteoForecast(
  lat: number, lon: number, opts: RequestOptions = {},
): Promise<unknown> {
  if (!validCoordinates(lat, lon)) throw new WeatherApiError('天气查询坐标无效');
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max',
    past_days: '1',
    forecast_days: '6',
    timezone: 'auto',
    wind_speed_unit: 'kmh',
  }).toString();

  let retriedRateLimit = false;
  for (let attempt = 1; ; attempt++) {
    let response: Awaited<ReturnType<typeof requestJson>>;
    try {
      response = await requestJson(url, opts, 8_000);
    } catch (error) {
      assertNotAborted(opts.signal);
      const timedOut = error instanceof Error && error.name === 'TimeoutError';
      throw new WeatherApiError(timedOut ? '天气请求超时' : '无法读取天气数据', undefined, undefined, { cause: error });
    }
    if (response.ok) {
      const data = asRecord(response.data);
      const current = asRecord(data?.current);
      const daily = asRecord(data?.daily);
      const hasCurrentValue = Boolean(
        current && (
          finiteNumber(current.temperature_2m) !== null ||
          finiteNumber(current.apparent_temperature) !== null ||
          finiteNumber(current.relative_humidity_2m) !== null ||
          finiteNumber(current.wind_speed_10m) !== null ||
          finiteNumber(current.weather_code) !== null
        ),
      );
      const hasDailyValue = Boolean(
        daily && Array.isArray(daily.time) && daily.time.length > 0 && (
          (Array.isArray(daily.weather_code) && daily.weather_code.some((v) => finiteNumber(v) !== null)) ||
          (Array.isArray(daily.temperature_2m_max) && daily.temperature_2m_max.some((v) => finiteNumber(v) !== null)) ||
          (Array.isArray(daily.temperature_2m_min) && daily.temperature_2m_min.some((v) => finiteNumber(v) !== null)) ||
          (Array.isArray(daily.precipitation_probability_max) && daily.precipitation_probability_max.some((v) => finiteNumber(v) !== null))
        ),
      );
      if (!data || data.error === true || (!hasCurrentValue && !hasDailyValue)) {
        throw new WeatherApiError('天气服务返回的数据格式无效');
      }
      return data;
    }

    const { status } = response;
    const canRetry = attempt < MAX_ATTEMPTS;
    if (status === 429) {
      const retryAfterMs = parseRetryAfter(response.retryAfter);
      const delay = retryAfterMs ?? 1_000;
      if (!canRetry || retriedRateLimit || delay > MAX_RETRY_AFTER_MS) {
        throw new WeatherApiError('天气请求过于频繁，请稍后再试', status, retryAfterMs);
      }
      retriedRateLimit = true;
      await waitForRetry(delay, opts.signal);
    } else if (canRetry && status >= 500 && status < 600) {
      await waitForRetry(250 * 2 ** (attempt - 1), opts.signal);
    } else {
      throw new WeatherApiError('天气服务暂时不可用', status);
    }
  }
}

export async function fetchGroundAirQuality(
  lat: number, lon: number, opts: RequestOptions = {},
): Promise<unknown | null> {
  if (!validCoordinates(lat, lon)) return null;
  const hasHttpOrigin =
    typeof globalThis.location !== 'undefined' &&
    typeof globalThis.location.origin === 'string' &&
    /^https?:\/\//.test(globalThis.location.origin);
  if (!hasHttpOrigin) return null;

  const url = new URL('/api/air-quality', globalThis.location.origin);
  url.search = new URLSearchParams({
    lat: lat.toFixed(4),
    lon: lon.toFixed(4),
  }).toString();

  try {
    const response = await requestJson(url, opts, 5_000);
    if (!response.ok) return null;
    const data = asRecord(response.data);
    if (!data || data.ok !== true) return null;
    return data;
  } catch {
    assertNotAborted(opts.signal);
    return null;
  }
}

export async function fetchOpenMeteoAirQuality(
  lat: number, lon: number, opts: RequestOptions = {},
): Promise<unknown | null> {
  if (!validCoordinates(lat, lon)) return null;
  const url = new URL(AIR_QUALITY_URL);
  url.search = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,uv_index',
    timezone: 'auto',
  }).toString();

  try {
    const response = await requestJson(url, opts, 5_000);
    if (!response.ok) return null;
    const data = asRecord(response.data);
    if (!data || data.error === true || !asRecord(data.current)) return null;
    return data;
  } catch {
    assertNotAborted(opts.signal);
    return null;
  }
}

export async function fetchBestAirQuality(
  lat: number, lon: number, opts: RequestOptions = {},
): Promise<unknown | null> {
  if (!validCoordinates(lat, lon)) return null;
  // Query WAQI ground station (via same-origin Cloudflare Pages Function) + Open-Meteo (for UV & fallback) in parallel.
  const [ground, openMeteo] = await Promise.all([
    fetchGroundAirQuality(lat, lon, opts).catch(() => null),
    fetchOpenMeteoAirQuality(lat, lon, opts).catch(() => null),
  ]);
  assertNotAborted(opts.signal);

  const groundRec = asRecord(ground);
  if (groundRec && groundRec.ok === true) {
    const omCurrent = asRecord(asRecord(openMeteo)?.current);
    return {
      ...groundRec,
      uvIndex: omCurrent?.uv_index ?? null,
    };
  }
  return openMeteo;
}

interface RemoteCityCandidate {
  city: CityLocation;
  population: number;
  isChina: boolean;
  featureCode?: string;
}

const ADMIN_FEATURE_CODES = new Set(['PPLC', 'PPLA', 'PPLA2', 'PPLA3']);

function readGeocodingCity(value: unknown): RemoteCityCandidate | null {
  const result = asRecord(value);
  const id = finiteNumber(result?.id);
  const latitude = finiteNumber(result?.latitude);
  const longitude = finiteNumber(result?.longitude);
  const name = nonEmptyString(result?.name);
  if (id === null || !Number.isSafeInteger(id) || !name || latitude === null
    || longitude === null || !validCoordinates(latitude, longitude)) return null;
  const population = finiteNumber(result?.population) ?? 0;
  const countryCode = nonEmptyString(result?.country_code)?.toUpperCase();
  const country = nonEmptyString(result?.country);
  const featureCode = nonEmptyString(result?.feature_code)?.toUpperCase();
  const admin1 = nonEmptyString(result?.admin1);
  const admin2 = nonEmptyString(result?.admin2);
  let region = admin1;
  if (admin2 && admin1 && normalizeCityName(admin2) !== normalizeCityName(admin1) && normalizeCityName(admin2) !== normalizeCityName(name)) {
    region = `${admin2} · ${admin1}`;
  }
  const isChina =
    countryCode === 'CN' || countryCode === 'HK' || countryCode === 'MO' || countryCode === 'TW' || country === '中国';
  return {
    city: {
      id: `om:${id}`,
      name,
      latitude,
      longitude,
      source: 'manual',
      region,
      country,
    },
    population,
    isChina,
    featureCode,
  };
}

function isLowLevelChinaVillageNoise(candidate: RemoteCityCandidate): boolean {
  if (!candidate.isChina) return false;
  // Filter out unpopulated GeoNames villages/hamlets (e.g. 4 "长春村" in Chongqing or "黑龙江村" in Yunnan).
  if (candidate.featureCode && ADMIN_FEATURE_CODES.has(candidate.featureCode)) {
    return false;
  }
  if (candidate.population >= 20_000) {
    return false;
  }
  // When feature_code is explicitly a minor village/town (PPL / PPLA4 / PPLX) with no meaningful population, drop it.
  if (candidate.featureCode && (candidate.featureCode === 'PPL' || candidate.featureCode === 'PPLA4' || candidate.featureCode === 'PPLX')) {
    return true;
  }
  return false;
}

function canonicalCity(city: CityLocation): CityLocation {
  // Require matching normalized names and nearby coordinates to keep namesakes distinct.
  const name = normalizeCityName(city.name);
  return BUILTIN_CITIES.find((local) => (
    Math.abs(local.latitude - city.latitude) <= 0.35
    && Math.abs(local.longitude - city.longitude) <= 0.35
    && [local.name, ...(local.aliases ?? [])].some((alias) => normalizeCityName(alias) === name)
  )) ?? city;
}

function mergeLocalCities(primary: CityLocation[], secondary: CityLocation[], limit: number): CityLocation[] {
  const merged = new Map<string, CityLocation>();
  const coordSeen: CityLocation[] = [];

  for (const city of [...primary, ...secondary]) {
    if (merged.has(city.id)) continue;
    const existing = coordSeen.find(
      (item) =>
        item.name.replace(/(?:市|区)$/, '') === city.name.replace(/(?:市|区)$/, '') &&
        Math.abs(item.latitude - city.latitude) <= 0.35 &&
        Math.abs(item.longitude - city.longitude) <= 0.35,
    );
    if (existing) {
      // Keep the stable ID from primary while upgrading to a richer "市 · 省" region label when available.
      if (city.region && (!existing.region || (city.region.includes('·') && !existing.region.includes('·')))) {
        const upgraded = { ...existing, region: city.region };
        merged.set(existing.id, upgraded);
        const idx = coordSeen.indexOf(existing);
        if (idx >= 0) coordSeen[idx] = upgraded;
      }
      continue;
    }
    merged.set(city.id, city);
    coordSeen.push(city);
    if (merged.size >= limit) break;
  }
  return [...merged.values()];
}

function buildRemoteQueryVariants(name: string): string[] {
  const variants = [name];
  // Open-Meteo Geocoding often indexes Chinese prefecture/county names with "市" or without suffixes.
  const isCjk = /^[\u4e00-\u9fff]+$/.test(name);
  if (!isCjk) return variants;

  const hasAdminSuffix = /(?:市|县|区|州|盟|旗|省|镇)$/.test(name);
  if (!hasAdminSuffix && name.length >= 2 && name.length <= 4) {
    variants.push(`${name}市`);
  } else if (hasAdminSuffix && name.length >= 3) {
    const stripped = name.replace(/(?:市|县|区|省)$/, '');
    if (stripped.length >= 2 && stripped !== name) {
      variants.push(stripped);
    }
  }
  return variants;
}

async function fetchGeocodingVariant(name: string, opts: RequestOptions): Promise<RemoteCityCandidate[]> {
  const url = new URL(GEOCODING_URL);
  url.search = new URLSearchParams({ name, count: '10', language: 'zh' }).toString();
  const response = await requestJson(url, opts, 5_000);
  if (!response.ok) throw new Error('Geocoding request failed');
  const data = asRecord(response.data);
  if (!data || data.error === true || (data.results !== undefined && !Array.isArray(data.results))) {
    throw new Error('Invalid geocoding response');
  }
  const out: RemoteCityCandidate[] = [];
  for (const result of (data.results ?? []) as unknown[]) {
    const candidate = readGeocodingCity(result);
    if (candidate) out.push(candidate);
  }
  return out;
}

export async function searchCities(query: string, opts: RequestOptions = {}): Promise<SearchResultState> {
  const name = query.trim();
  if (!name) return { status: 'idle', items: [] };
  assertNotAborted(opts.signal);

  const localBuiltin = searchLocalCities(name, 16);
  const regionResult = await searchChinaRegions(name, { limit: 16, signal: opts.signal });
  const local = mergeLocalCities(localBuiltin, regionResult.items, 16);

  // Province queries (e.g. "黑龙江", "云南", "海南省") should list cities strictly inside that province
  // and never pull unrelated remote villages or outside-province namesakes (e.g. 青海海南州).
  const targetProvince = isChinaProvinceName(name);
  if (regionResult.isProvinceQuery || targetProvince) {
    const provItems = targetProvince
      ? local.filter(
          (city) =>
            city.region === targetProvince ||
            city.region?.endsWith(`· ${targetProvince}`),
        )
      : local;
    return {
      status: provItems.length > 0 ? 'results' : 'empty',
      items: provItems,
    };
  }

  if (Array.from(name).length === 1) {
    return { status: 'local_only', items: local };
  }

  // If the 3,577-entry China county/district index already found an exact Chinese match
  // (e.g. 长春 + its districts, 昆山, 桐庐, 苍南), return immediately with zero remote village noise.
  const isPureCjk = /^[\u4e00-\u9fff\s]+$/.test(name);
  if (isPureCjk && regionResult.hasExactNameMatch && local.length > 0) {
    return { status: 'results', items: local };
  }

  const variants = buildRemoteQueryVariants(name);
  try {
    const settled = await Promise.allSettled(
      variants.map((variant) => fetchGeocodingVariant(variant, opts)),
    );
    assertNotAborted(opts.signal);

    const fulfilled = settled.filter(
      (entry): entry is PromiseFulfilledResult<RemoteCityCandidate[]> => entry.status === 'fulfilled',
    );
    if (fulfilled.length === 0) {
      throw new Error('All geocoding requests failed');
    }

    const remoteCandidates = fulfilled
      .flatMap((entry) => entry.value)
      .filter((candidate) => !isLowLevelChinaVillageNoise(candidate))
      .sort((a, b) => {
        const capA = a.featureCode === 'PPLC' ? 2 : a.featureCode === 'PPLA' ? 1 : 0;
        const capB = b.featureCode === 'PPLC' ? 2 : b.featureCode === 'PPLA' ? 1 : 0;
        if (capB !== capA) return capB - capA;
        if (b.population !== a.population && (a.population >= 100_000 || b.population >= 100_000)) {
          return b.population - a.population;
        }
        return Number(b.isChina) - Number(a.isChina) || b.population - a.population;
      });

    const cities = new Map(local.map((city) => [city.id, city]));
    const remoteIds = new Set<string>();
    const seenNameRegion = new Set(
      local.map((c) => `${normalizeCityName(c.name)}|${normalizeCityName(c.region ?? '')}|${normalizeCityName(c.country ?? '')}`),
    );

    for (const candidate of remoteCandidates) {
      if (remoteIds.has(candidate.city.id)) continue;
      remoteIds.add(candidate.city.id);
      const city = canonicalCity(candidate.city);
      const nameRegionKey = `${normalizeCityName(city.name)}|${normalizeCityName(city.region ?? '')}|${normalizeCityName(city.country ?? '')}`;
      if (!cities.has(city.id) && !seenNameRegion.has(nameRegionKey)) {
        cities.set(city.id, city);
        seenNameRegion.add(nameRegionKey);
      }
    }
    const items = [...cities.values()].slice(0, 16);
    return { status: items.length > 0 ? 'results' : 'empty', items };
  } catch {
    assertNotAborted(opts.signal);
    return local.length > 0
      ? { status: 'local_only', items: local, message: '在线搜索暂时不可用，已显示本地城市。' }
      : { status: 'error', items: [], message: '城市搜索暂时不可用，请稍后再试。' };
  }
}
