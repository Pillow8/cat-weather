import { describe, expect, it } from 'vitest';
import { LIVE_ADVICE_TTL_MS } from '../../storage/cache';
import { buildCatAdvice } from '../adviceEngine';
import { formatChinaWind } from '../airQualityScale';
import { describeWmoCode, mapWeatherToCat } from '../weatherMapper';
import { getTargetCalendarDate, normalizeAirQualityResponse, normalizeOpenMeteoResponse, projectSnapshotForDate } from '../weatherNormalize';
import { afterNewYorkMidnight, beforeNewYorkMidnight, newYorkForecast } from './testData';

const nowMs = beforeNewYorkMidnight;
const key = 'cat-weather:v1:forecast:local:new-york';

describe('weather normalization', () => {
  it('indexes target-city calendar dates and re-projects midnight independently of Beijing', () => {
    const before = normalizeOpenMeteoResponse(newYorkForecast, key, beforeNewYorkMidnight);
    const after = projectSnapshotForDate(before, afterNewYorkMidnight);

    expect(getTargetCalendarDate('Asia/Shanghai', beforeNewYorkMidnight)).toBe('2026-11-27');
    expect(getTargetCalendarDate('Asia/Shanghai', afterNewYorkMidnight)).toBe('2026-11-27');
    expect(before.targetDate).toBe('2026-11-26');
    expect(before.todayMax).toBe(16);
    expect(before.forecast5Days.map(({ date }) => date)).toEqual([
      '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30',
    ]);
    expect(after.targetDate).toBe('2026-11-27');
    expect(after.forecast5Days).toHaveLength(5);
    expect(after.forecast5Days[0]).toMatchObject({
      date: '2026-11-27', isToday: true, weekdayLabel: '今天', shortDateLabel: '11/27',
      weatherCode: 63, icon: 'rainy', tempMax: 11, precipProbMax: 80,
    });
    expect(after.forecast5Days[1]).toMatchObject({ weekdayLabel: '周六', isToday: false });
    expect(after.forecast5Days[4].date).toBe('2026-12-01');
    expect(after.cooling).toEqual({ isCooling: true, deltaMaxC: -5, yesterdayMaxC: 16, todayMaxC: 11 });
    expect(after.fetchedAtMs).toBe(before.fetchedAtMs);
    expect(after.current).toEqual(before.current);

    const legacy = projectSnapshotForDate({ ...before, dailyByDate: undefined }, afterNewYorkMidnight);
    expect(legacy.cooling).toEqual(after.cooling);
    expect(legacy.forecast5Days).toEqual(after.forecast5Days.slice(0, 4));
  });

  it('keeps nulls, invalid numbers and unaligned series entries missing', () => {
    const snapshot = normalizeOpenMeteoResponse({
      timezone: 'America/New_York',
      current: {
        weather_code: null, temperature_2m: null, apparent_temperature: NaN,
        relative_humidity_2m: '85', wind_speed_10m: Infinity, is_day: null,
      },
      daily: {
        time: ['2026-11-25', 'not-a-date', '2026-11-26', '2026-12-01'],
        weather_code: [0, 0], temperature_2m_max: [15, 2, null],
        temperature_2m_min: [11], precipitation_probability_max: [50, 100],
      },
    }, key, nowMs);

    expect(snapshot.current).toEqual({
      observedAt: null, temperature: null, apparentTemperature: null, humidity: null,
      windSpeedKmh: null, isDay: null, weatherCode: null,
    });
    expect(snapshot.todayMin).toBeNull();
    expect(snapshot.todayMax).toBeNull();
    expect(snapshot.cooling).toEqual({ isCooling: false, deltaMaxC: null, yesterdayMaxC: 15, todayMaxC: null });
    expect(snapshot.forecast5Days).toEqual([expect.objectContaining({
      date: '2026-11-26', weatherCode: null, icon: 'unknown', precipProbMax: null,
    })]);
    expect(mapWeatherToCat(snapshot, { nowMs })).toMatchObject({ mood: 'unknown', risks: [] });

    const missing = normalizeOpenMeteoResponse({}, key, nowMs);
    expect(missing.forecast5Days).toEqual([]);
    expect(mapWeatherToCat(missing, { nowMs })).toMatchObject({ mood: 'unknown', risks: [] });

    const zero = normalizeOpenMeteoResponse({ current: { temperature_2m: 0, weather_code: 0, is_day: 0 } }, key, nowMs);
    expect(zero.current).toMatchObject({ temperature: 0, weatherCode: 0, isDay: false });
    expect(mapWeatherToCat(zero, { nowMs }).risks.map((risk) => risk.code)).toContain('cold');
  });
});

describe('weather moods and independent risks', () => {
  it.each([
    [0, 'sunny_day'], [1, 'sunny_day'], [2, 'cloudy'], [3, 'cloudy'], [45, 'foggy'], [48, 'foggy'],
    [51, 'rainy'], [53, 'rainy'], [55, 'rainy'], [56, 'rainy'], [57, 'rainy'],
    [61, 'rainy'], [63, 'rainy'], [65, 'rainy'], [66, 'rainy'], [67, 'rainy'],
    [71, 'snowy'], [73, 'snowy'], [75, 'snowy'], [77, 'snowy'],
    [80, 'rainy'], [81, 'rainy'], [82, 'rainy'], [85, 'snowy'], [86, 'snowy'],
    [95, 'stormy'], [96, 'stormy'], [97, 'stormy'], [99, 'stormy'],
  ])('maps WMO %s to %s', (code, icon) => {
    expect(describeWmoCode(code).icon).toBe(icon);
    expect(describeWmoCode(code).label).not.toBe('天气状况暂不可用');
  });

  it('handles severe thunderstorms, rime fog, freezing rain and unknown codes', () => {
    expect(describeWmoCode(97)).toEqual({ label: '强雷暴', icon: 'stormy' });
    expect(describeWmoCode(48)).toEqual({ label: '雾凇', icon: 'foggy' });
    for (const code of [56, 57, 66, 67]) {
      expect(describeWmoCode(code).label).toContain('冻雨');
      const snapshot = normalizeOpenMeteoResponse({ current: { weather_code: code } }, key, nowMs);
      expect(mapWeatherToCat(snapshot, { nowMs }).risks.map((risk) => risk.code)).toEqual(['freezing_precip']);
    }
    for (const code of [null, undefined, 100, NaN]) {
      expect(describeWmoCode(code)).toEqual({ label: '天气状况暂不可用', icon: 'unknown' });
    }
  });

  it('keeps reported sky conditions and prioritizes weather risks independently', () => {
    const base = normalizeOpenMeteoResponse(newYorkForecast, key, nowMs);
    const sunny = { ...base, current: { ...base.current, isDay: true } };
    expect(mapWeatherToCat(sunny, { nowMs }).mood).toBe('sunny_day');
    expect(mapWeatherToCat(base, { nowMs }).mood).toBe('sunny_night');

    const wetForecast = mapWeatherToCat(projectSnapshotForDate(base, afterNewYorkMidnight), { nowMs });
    expect(wetForecast.mood).toBe('sunny_night');
    expect(wetForecast.risks.map(({ code }) => code)).toContain('rain');

    const windAndRain = mapWeatherToCat({
      ...base, current: { ...base.current, weatherCode: 63, windSpeedKmh: 55 },
    }, { nowMs });
    expect(windAndRain.mood).toBe('rainy');
    expect(windAndRain.risks.map(({ code }) => code)).toEqual(['strong_wind', 'rain']);
    expect(windAndRain.advice).toContain('雨衣');

    const cloudyHeat = mapWeatherToCat({
      ...base, current: { ...base.current, weatherCode: 3, temperature: 36, humidity: 80 },
    }, { nowMs });
    expect(cloudyHeat.mood).toBe('cloudy');
    expect(cloudyHeat.risks.map(({ code }) => code)).toEqual(['extreme_heat', 'muggy']);
  });

  it('tracks cold, freezing minimums and temperature swings from finite inputs', () => {
    const base = normalizeOpenMeteoResponse(newYorkForecast, key, nowMs);
    const presentation = mapWeatherToCat({
      ...base, current: { ...base.current, apparentTemperature: 3 }, todayMin: -1, todayMax: 12,
    }, { nowMs });
    expect(presentation.risks.map(({ code }) => code)).toEqual(['freezing_night', 'cold', 'temp_swing']);
  });

  it('uses cautious cooling advice and stops live advice beyond two hours', () => {
    const snapshot = projectSnapshotForDate(
      normalizeOpenMeteoResponse(newYorkForecast, key, nowMs), afterNewYorkMidnight,
    );
    const { mood, risks } = mapWeatherToCat(snapshot, { nowMs });
    const coolingAdvice = buildCatAdvice({
      mood, snapshot, risks: risks.filter(({ code }) => code === 'cooling'), adviceStale: false,
    });
    expect(coolingAdvice).toContain('预计今天最高温比昨天低');
    expect(coolingAdvice.length).toBeGreaterThanOrEqual(15);
    expect(coolingAdvice.length).toBeLessThanOrEqual(36);
    expect(mapWeatherToCat(snapshot, { nowMs: nowMs + LIVE_ADVICE_TTL_MS }).adviceStale).toBe(false);
    const stale = mapWeatherToCat(snapshot, { nowMs: nowMs + LIVE_ADVICE_TTL_MS + 1 });
    expect(stale.adviceStale).toBe(true);
    expect(stale.advice).toContain('刷新后再查看出门建议');
    expect(stale.advice).not.toContain('外套');
  });

  it('converts air quality to China GB (μg/m³ & HJ 633-2026 AQI) and surfaces mask/UV advice when elevated', () => {
    const airQuality = normalizeAirQualityResponse({
      current: {
        time: '2026-11-27T00:00',
        us_aqi: 165,
        pm2_5: 85.0,
        pm10: 110.0,
        ozone: 12,
        nitrogen_dioxide: 45,
        uv_index: 7.2,
      },
    });
    expect(airQuality).toEqual({
      observedAt: '2026-11-27T00:00',
      source: 'cams',
      valueMode: 'concentration',
      stationName: null,
      usAqi: 123,
      pm25: 85,
      pm10: 110,
      ozone: 12,
      nitrogenDioxide: 45,
      uvIndex: 7.2,
    });
    expect(normalizeAirQualityResponse({ current: { us_aqi: -5, pm2_5: null } })).toBeNull();

    // Ground station WAQI sub-indices (Tianhe: pm25=91, pm10=49, o3=6.1, no2=29.8) convert cleanly to μg/m³ & China AQI.
    const waqiConverted = normalizeAirQualityResponse({
      ok: true,
      source: 'waqi',
      valueMode: 'aqi',
      stationName: '广州体育西',
      observedAt: '2026-11-26T22:00:00+08:00',
      usAqi: 91,
      pm25: 91,
      pm10: 49,
      ozone: 6.1,
      nitrogenDioxide: 29.8,
      uvIndex: 0,
    });
    expect(waqiConverted).toMatchObject({
      source: 'waqi',
      valueMode: 'concentration',
      stationName: '广州体育西',
      pm25: 30.6,
      pm10: 52.9,
      ozone: 20,
      usAqi: 53,
    });
    // WAQI uses China's 1-hour ozone AQI scale: sub-index 150 -> 300 μg/m³ -> China AQI 150 (polluted)
    const waqiHighOzone = normalizeAirQualityResponse({
      ok: true,
      source: 'waqi',
      valueMode: 'aqi',
      stationName: '深圳洪湖',
      usAqi: 150,
      pm25: 30,
      ozone: 150,
    });
    expect(waqiHighOzone).toMatchObject({
      ozone: 300,
      usAqi: 150,
    });
    // HJ 633-2026 particulate tightening: PM2.5 70 μg/m³ -> AQI 110 (轻度污染), PM10 120 μg/m³ -> AQI 100 (良)
    const hj2026Pm25 = normalizeAirQualityResponse({
      current: { time: '2026-11-26T12:00', pm2_5: 70, pm10: 120 },
    });
    expect(hj2026Pm25?.usAqi).toBe(110);
    const base = normalizeOpenMeteoResponse(newYorkForecast, key, nowMs);
    const tianheView = mapWeatherToCat({
      ...base,
      current: { ...base.current, isDay: false, weatherCode: 0, temperature: 18, apparentTemperature: 18, windSpeedKmh: 8 },
      airQuality: waqiConverted,
    }, { nowMs });
    expect(tianheView.risks.map((r) => r.code)).not.toContain('poor_air');

    expect(formatChinaWind(14.4)).toEqual({ level: '3级', speedMs: '微风 · 4.0 m/s' });
    expect(formatChinaWind(null)).toEqual({ level: '—', speedMs: '' });

    const presentation = mapWeatherToCat({
      ...base,
      current: { ...base.current, isDay: true, weatherCode: 0, temperature: 20, apparentTemperature: 20, windSpeedKmh: 10 },
      airQuality,
    }, { nowMs });
    expect(presentation.risks.map((r) => r.code)).toContain('poor_air');
    expect(presentation.risks.map((r) => r.code)).toContain('high_uv');
    expect(presentation.advice).toContain('口罩');
  });
});
