import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setChinaRegionsForTests, type ChinaRegionsPayload } from '../../api/chinaRegions';
import { BUILTIN_CITIES, POPULAR_CITIES, searchLocalCities } from '../../api/fallbackCities';
import { fetchOpenMeteoAirQuality, fetchOpenMeteoForecast, searchCities, WeatherApiError } from '../../api/openMeteo';
import { reverseGeocodeGps } from '../../api/reverseGeocode';
import { deferred, shanghai, shanghaiForecast } from './testData';

afterEach(() => {
  vi.useRealTimers();
  setChinaRegionsForTests(null);
});

describe('city search', () => {
  it('covers simplified, traditional, pinyin and city-suffix aliases', () => {
    expect(POPULAR_CITIES).toHaveLength(14);
    expect(BUILTIN_CITIES.length).toBeGreaterThanOrEqual(30);
    for (const query of ['廣州市', '广州', 'guǎng zhōu', 'guangzhou']) {
      expect(searchLocalCities(query, 1)[0]?.id).toBe('local:guangzhou');
    }
    expect(searchLocalCities('')).toEqual([]);
  });

  it('routes a one-character Chinese query to local results without calling fetch', async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const result = await searchCities(' 上 ', { fetchImpl });
    expect(result.status).toBe('local_only');
    expect(result.items[0]).toEqual(shanghai);
    expect(await searchCities('囧', { fetchImpl })).toEqual({ status: 'local_only', items: [] });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('merges remote and local cities by stable identity and preserves distant namesakes', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      results: [
        { id: 1796236, name: '上海市', latitude: 31.22222, longitude: 121.45806 },
        { id: 1796236, name: 'Shanghai', latitude: 31.22222, longitude: 121.45806 },
        { id: 10000, name: '上海', latitude: 31.50, longitude: -77.50, country: '美国' },
        { id: 10000, name: '上海', latitude: 31.50, longitude: -77.50 },
        { id: 20000, name: '无效', latitude: null, longitude: 0 },
      ],
    }));
    const result = await searchCities('上海', { fetchImpl });
    const url = new URL(String(fetchImpl.mock.calls[0][0]));
    expect(url.hostname).toBe('geocoding-api.open-meteo.com');
    expect(Object.fromEntries(url.searchParams)).toEqual({ name: '上海', count: '10', language: 'zh' });
    expect(result.status).toBe('results');
    expect(result.items.map(({ id }) => id)).toEqual(['local:shanghai', 'om:10000']);
  });

  it('covers Chinese prefecture cities, major counties and province lookup locally', () => {
    expect(BUILTIN_CITIES.length).toBeGreaterThanOrEqual(350);
    for (const [query, expectedRegion] of [
      ['泉州', '福建'],
      ['揭阳', '广东'],
      ['宿迁', '江苏'],
      ['昆山', '江苏'],
      ['绵阳', '四川'],
      ['大理', '云南'],
      ['保定', '河北'],
      ['保定市', '河北'],
    ]) {
      const top = searchLocalCities(query, 1)[0];
      expect(top?.region).toBe(expectedRegion);
    }
    const fujianCities = searchLocalCities('福建', 10);
    expect(fujianCities.length).toBeGreaterThanOrEqual(5);
    expect(fujianCities.some((city) => city.name === '泉州')).toBe(true);
  });

  it('prevents province/village noise (黑龙江!=云南, 长春!=重庆村) and supports county-level China search', async () => {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'public/data/cn-regions.json'), 'utf8');
    setChinaRegionsForTests(JSON.parse(raw) as ChinaRegionsPayload);

    const remoteSpies = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      results: [
        { id: 10143102, name: '黑龙江', feature_code: 'PPL', admin1: '云南', country_code: 'CN', latitude: 27.3, longitude: 103.7 },
        { id: 8399218, name: '长春', feature_code: 'PPL', admin1: '重庆市', country_code: 'CN', latitude: 29.6, longitude: 106.5 },
      ],
    }));

    // 1. Searching a province lists cities in that province only and never touches remote Yunnan village or out-of-province namesakes.
    const hlj = await searchCities('黑龙江', { fetchImpl: remoteSpies });
    expect(hlj.status).toBe('results');
    expect(hlj.items.length).toBeGreaterThanOrEqual(10);
    expect(hlj.items.every((c) => c.region === '黑龙江')).toBe(true);
    expect(hlj.items.some((c) => c.name === '哈尔滨')).toBe(true);
    expect(remoteSpies).not.toHaveBeenCalled();

    const hainan = await searchCities('海南省', { fetchImpl: remoteSpies });
    expect(hainan.items.length).toBeGreaterThan(0);
    expect(hainan.items.every((c) => c.region === '海南' || c.region?.endsWith('· 海南'))).toBe(true);
    expect(hainan.items.some((c) => c.region === '青海')).toBe(false);

    // 2. Searching 长春 returns Jilin Changchun + its real counties/districts, zero Chongqing/Shaanxi villages.
    const cc = await searchCities('长春', { fetchImpl: remoteSpies });
    expect(cc.status).toBe('results');
    expect(cc.items[0]).toMatchObject({ name: '长春', region: '吉林' });
    expect(cc.items.some((c) => c.name === '农安' && c.region === '长春 · 吉林')).toBe(true);
    expect(cc.items.some((c) => c.region?.includes('重庆'))).toBe(false);
    expect(remoteSpies).not.toHaveBeenCalled();

    // 3. County & district level search across China
    const tonglu = await searchCities('桐庐', { fetchImpl: remoteSpies });
    expect(tonglu.items[0]).toMatchObject({ name: '桐庐', region: '杭州 · 浙江' });

    const cangnan = await searchCities('苍南', { fetchImpl: remoteSpies });
    expect(cangnan.items[0]).toMatchObject({ name: '苍南', region: '温州 · 浙江' });

    const combo = await searchCities('吉林 农安', { fetchImpl: remoteSpies });
    expect(combo.items[0]).toMatchObject({ name: '农安', region: '长春 · 吉林' });

    // 4. Even when cn-regions is unavailable, remote low-level PPL villages without population are filtered out.
    setChinaRegionsForTests(null);
    const filtered = await searchCities('长春', { fetchImpl: remoteSpies });
    expect(filtered.items.some((c) => c.region?.includes('重庆'))).toBe(false);
  });

  it('distinguishes a successful empty result from an unavailable service', async () => {
    const empty = vi.fn<typeof fetch>().mockResolvedValue(Response.json({}));
    const offline = vi.fn<typeof fetch>().mockRejectedValue(new Error('offline'));
    expect(await searchCities('没人认识的地名', { fetchImpl: empty })).toEqual({ status: 'empty', items: [] });
    expect((await searchCities('没人认识的地名', { fetchImpl: offline })).status).toBe('error');
    expect(await searchCities('上海', { fetchImpl: offline })).toMatchObject({
      status: 'local_only', items: [shanghai],
    });
  });

  it('resolves major world capitals locally without foreign small-town namesake confusion', () => {
    for (const [q, expectedId, expectedCountry] of [
      ['罗马', 'local:rome', '意大利'],
      ['柏林', 'local:berlin', '德国'],
      ['华盛顿', 'local:washington-dc', '美国'],
      ['莫斯科', 'local:moscow', '俄罗斯'],
      ['开罗', 'local:cairo', '埃及'],
      ['堪培拉', 'local:canberra', '澳大利亚'],
      ['雷克雅未克', 'local:reykjavik', '冰岛'],
    ] as const) {
      const results = searchLocalCities(q, 5);
      expect(results[0]?.id).toBe(expectedId);
      expect(results[0]?.country).toBe(expectedCountry);
    }
  });
});

describe('forecast client', () => {
  it('requests six current and five daily variables (including uv_index_max) with the required time range and units', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(Response.json(shanghaiForecast));
    expect(await fetchOpenMeteoForecast(31, 121, { fetchImpl })).toEqual(shanghaiForecast);
    const url = new URL(String(fetchImpl.mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      latitude: '31', longitude: '121',
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max',
      past_days: '1', forecast_days: '6', timezone: 'auto', wind_speed_unit: 'kmh',
    });
  });

  it('times out an open JSON body and aborts the underlying fetch', async () => {
    vi.useFakeTimers();
    const body = deferred<unknown>();
    const response = Response.json({});
    vi.spyOn(response, 'json').mockReturnValue(body.promise);
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(response);
    const request = fetchOpenMeteoForecast(31, 121, { fetchImpl, timeoutMs: 100 });
    const assertion = expect(request).rejects.toMatchObject({
      name: 'WeatherApiError', cause: expect.objectContaining({ name: 'TimeoutError' }),
    });
    await vi.advanceTimersByTimeAsync(99);
    expect(response.json).toHaveBeenCalledTimes(1);
    expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await assertion;
    expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('waits for a short Retry-After and surfaces a longer wait without retrying early', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '2' } }))
      .mockResolvedValueOnce(Response.json(shanghaiForecast));
    const request = fetchOpenMeteoForecast(31, 121, { fetchImpl });
    await vi.advanceTimersByTimeAsync(1_999);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await expect(request).resolves.toEqual(shanghaiForecast);

    const date = new Date(Date.now() + 30_000).toUTCString();
    fetchImpl.mockClear().mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': date } }));
    await expect(fetchOpenMeteoForecast(31, 121, { fetchImpl })).rejects.toMatchObject({
      status: 429, retryAfterMs: expect.any(Number),
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('stops after two backoffs on 5xx and cancels immediately during a retry delay', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn<typeof fetch>().mockImplementation(async () => new Response(null, { status: 503 }));
    const request = fetchOpenMeteoForecast(31, 121, { fetchImpl });
    const assertion = expect(request).rejects.toBeInstanceOf(WeatherApiError);
    await vi.advanceTimersByTimeAsync(249);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(500);
    await assertion;
    expect(fetchImpl).toHaveBeenCalledTimes(3);

    fetchImpl.mockClear();
    const controller = new AbortController();
    const cancelled = fetchOpenMeteoForecast(31, 121, { fetchImpl, signal: controller.signal });
    const aborted = expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
    await vi.advanceTimersByTimeAsync(1);
    controller.abort();
    await aborted;
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('rejects empty shell responses with no usable weather values', async () => {
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ current: {} }))
      .mockResolvedValueOnce(Response.json({ daily: { time: ['2026-11-26'], temperature_2m_max: [null] } }));
    await expect(fetchOpenMeteoForecast(31, 121, { fetchImpl })).rejects.toBeInstanceOf(WeatherApiError);
    await expect(fetchOpenMeteoForecast(31, 121, { fetchImpl })).rejects.toBeInstanceOf(WeatherApiError);
  });

  it('fetches Open-Meteo foreign CAMS air quality metrics and degrades safely to null on failure', async () => {
    const sample = {
      current: { time: '2026-11-27T00:00', us_aqi: 82, pm2_5: 24.5, pm10: 38.2, ozone: 41, nitrogen_dioxide: 19, uv_index: 3.2 },
    };
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(sample))
      .mockRejectedValueOnce(new Error('offline'));

    expect(await fetchOpenMeteoAirQuality(31, 121, { fetchImpl })).toEqual(sample);
    const url = new URL(String(fetchImpl.mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe('https://air-quality-api.open-meteo.com/v1/air-quality');
    expect(url.searchParams.get('current')).toBe('us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,uv_index');
    expect(await fetchOpenMeteoAirQuality(31, 121, { fetchImpl })).toBeNull();
  });
});

describe('GPS reverse geocoding', () => {
  it('requires explicit coordinates and falls back through city, locality and subdivision', async () => {
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ city: '上海', locality: '浦东', principalSubdivision: '上海市' }))
      .mockResolvedValueOnce(Response.json({ city: '  ', locality: '浦东', principalSubdivision: '上海市' }))
      .mockResolvedValueOnce(Response.json({ city: null, locality: '', principalSubdivision: '上海市' }))
      .mockResolvedValueOnce(Response.json({}));
    for (const [lat, lon] of [[NaN, 120], [90.1, 120], [30, -181], [30, Infinity]]) {
      expect(await reverseGeocodeGps(lat, lon, { fetchImpl })).toBeNull();
    }
    expect(fetchImpl).not.toHaveBeenCalled();

    for (const expected of ['上海', '浦东', '上海市', null]) {
      expect(await reverseGeocodeGps(0, 0, { fetchImpl })).toBe(expected);
    }
    const url = new URL(String(fetchImpl.mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe('https://api.bigdatacloud.net/data/reverse-geocode-client');
    expect(Object.fromEntries(url.searchParams)).toEqual({ latitude: '0', longitude: '0', localityLanguage: 'zh' });
  });

  it('bounds reverse geocoding at five seconds', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn<typeof fetch>().mockReturnValue(deferred<Response>().promise);
    const request = reverseGeocodeGps(31, 121, { fetchImpl });
    await vi.advanceTimersByTimeAsync(4_999);
    expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await expect(request).resolves.toBeNull();
    expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
});
