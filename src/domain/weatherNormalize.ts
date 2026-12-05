import type { AirQualitySnapshot, DailyForecastItem, WeatherSnapshot } from './types';
import {
  computeChinaAqi,
  usAqiToNo2Ugm3,
  usAqiToOzoneUgm3,
  usAqiToPm10Ugm3,
  usAqiToPm25Ugm3,
} from './airQualityScale';
import { describeWmoCode } from './weatherMapper';
import { asRecord, finiteNumber } from './weatherValues';

type DailyByDate = NonNullable<WeatherSnapshot['dailyByDate']>;

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const UTC_CALENDAR = new Intl.DateTimeFormat('en', { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' });

function calendarFormatter(timeZone: string): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat('en', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch {
    return UTC_CALENDAR;
  }
}

export function getTargetCalendarDate(timezone: string, nowMs: number): string {
  const parts = calendarFormatter(timezone).formatToParts(nowMs);
  const year = parts.find((part) => part.type === 'year')?.value.padStart(4, '0');
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}

function asCalendarDate(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value ? value : null;
}

function shiftCalendarDate(date: string, days: number): string {
  const utc = new Date(`${date}T00:00:00Z`);
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

function recoverDailySeries(snapshot: WeatherSnapshot): DailyByDate {
  const dailyByDate: DailyByDate = {};
  for (const item of snapshot.forecast5Days) {
    const date = asCalendarDate(item?.date);
    if (date) dailyByDate[date] = item;
  }
  const previousViewDate = asCalendarDate(snapshot.targetDate);
  if (previousViewDate) {
    dailyByDate[previousViewDate] ??= {
      weatherCode: null, tempMin: snapshot.todayMin, tempMax: snapshot.todayMax, precipProbMax: null,
    };
    dailyByDate[shiftCalendarDate(previousViewDate, -1)] ??= {
      weatherCode: null, tempMin: null, tempMax: snapshot.cooling.yesterdayMaxC, precipProbMax: null,
    };
  }
  return dailyByDate;
}

export function projectSnapshotForDate(snapshot: WeatherSnapshot, nowMs = Date.now()): WeatherSnapshot {
  const targetDate = getTargetCalendarDate(snapshot.timezone, nowMs);
  const dailyByDate = snapshot.dailyByDate ?? recoverDailySeries(snapshot);
  const today = dailyByDate[targetDate];
  const yesterday = dailyByDate[shiftCalendarDate(targetDate, -1)];
  const todayMin = finiteNumber(today?.tempMin);
  const todayMax = finiteNumber(today?.tempMax);
  const todayUvMax = nonNegativeFinite(today?.uvIndexMax);
  const yesterdayMax = finiteNumber(yesterday?.tempMax);
  const deltaMax = todayMax !== null && yesterdayMax !== null
    ? finiteNumber(todayMax - yesterdayMax)
    : null;

  const forecast5Days: DailyForecastItem[] = [];
  for (let offset = 0; offset < 5; offset++) {
    const date = shiftCalendarDate(targetDate, offset);
    const daily = dailyByDate[date];
    if (!daily) continue;
    const calendar = new Date(`${date}T00:00:00Z`);
    const weatherCode = finiteNumber(daily.weatherCode);
    const { label, icon } = describeWmoCode(weatherCode);
    forecast5Days.push({
      date,
      isToday: offset === 0,
      weekdayLabel: offset === 0 ? '今天' : WEEKDAYS[calendar.getUTCDay()],
      shortDateLabel: `${calendar.getUTCMonth() + 1}/${calendar.getUTCDate()}`,
      weatherCode,
      weatherLabel: label,
      icon,
      tempMin: finiteNumber(daily.tempMin),
      tempMax: finiteNumber(daily.tempMax),
      precipProbMax: finiteNumber(daily.precipProbMax),
      uvIndexMax: nonNegativeFinite(daily.uvIndexMax),
    });
  }
  return {
    ...snapshot, targetDate, todayMin, todayMax, todayUvMax, forecast5Days, dailyByDate,
    cooling: {
      isCooling: deltaMax !== null && deltaMax <= -5,
      deltaMaxC: deltaMax,
      yesterdayMaxC: yesterdayMax,
      todayMaxC: todayMax,
    },
  };
}

function valueAt(values: unknown, index: number): number | null {
  return Array.isArray(values) ? finiteNumber(values[index]) : null;
}

export function hasUsableWeatherData(snapshot: WeatherSnapshot): boolean {
  const { current, forecast5Days } = snapshot;
  const hasCurrent =
    current.temperature !== null ||
    current.apparentTemperature !== null ||
    current.humidity !== null ||
    current.windSpeedKmh !== null ||
    current.weatherCode !== null;
  if (hasCurrent) return true;
  return forecast5Days.some(
    (day) =>
      day.weatherCode !== null ||
      day.tempMin !== null ||
      day.tempMax !== null ||
      day.precipProbMax !== null,
  );
}

function nonNegativeFinite(value: unknown): number | null {
  const num = finiteNumber(value);
  return num !== null && num >= 0 ? num : null;
}

export function normalizeAirQualityResponse(raw: unknown): AirQualitySnapshot | null {
  const data = asRecord(raw);
  if (!data) return null;

  // Format 1: Ground monitoring station payload from /api/air-quality (WAQI)
  if (data.source === 'waqi' || data.ok === true) {
    const alreadyConcentration = data.valueMode === 'concentration';
    const rawPm25 = nonNegativeFinite(data.pm25);
    const rawPm10 = nonNegativeFinite(data.pm10);
    const rawO3 = nonNegativeFinite(data.ozone);
    const rawNo2 = nonNegativeFinite(data.nitrogenDioxide);
    const pm25 = alreadyConcentration ? rawPm25 : usAqiToPm25Ugm3(rawPm25);
    const pm10 = alreadyConcentration ? rawPm10 : usAqiToPm10Ugm3(rawPm10);
    const ozone = alreadyConcentration ? rawO3 : usAqiToOzoneUgm3(rawO3);
    const nitrogenDioxide = alreadyConcentration ? rawNo2 : usAqiToNo2Ugm3(rawNo2);
    const usAqi = alreadyConcentration
      ? (nonNegativeFinite(data.usAqi) ?? computeChinaAqi({ pm25, pm10, ozone, nitrogenDioxide }))
      : (computeChinaAqi({ pm25, pm10, ozone, nitrogenDioxide }) ?? nonNegativeFinite(data.usAqi));

    const attributions = Array.isArray(data.attributions)
      ? data.attributions.filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0).map((entry) => entry.trim())
      : undefined;

    const normalized: AirQualitySnapshot = {
      observedAt: typeof data.observedAt === 'string' ? data.observedAt : null,
      source: 'waqi',
      valueMode: 'concentration',
      stationName: typeof data.stationName === 'string' && data.stationName.trim() ? data.stationName.trim() : null,
      usAqi,
      pm25,
      pm10,
      ozone,
      nitrogenDioxide,
      uvIndex: nonNegativeFinite(data.uvIndex),
      attributions: attributions && attributions.length > 0 ? attributions : undefined,
    };
    const hasAny =
      normalized.usAqi !== null ||
      normalized.pm25 !== null ||
      normalized.pm10 !== null ||
      normalized.ozone !== null ||
      normalized.nitrogenDioxide !== null ||
      normalized.uvIndex !== null;
    return hasAny ? normalized : null;
  }

  // Format 2: Open-Meteo CAMS global model fallback (already μg/m³; align total AQI to China GB)
  const current = asRecord(data.current);
  if (!current) return null;

  const pm25 = nonNegativeFinite(current.pm2_5);
  const pm10 = nonNegativeFinite(current.pm10);
  const ozone = nonNegativeFinite(current.ozone);
  const nitrogenDioxide = nonNegativeFinite(current.nitrogen_dioxide);
  const chinaAqi = computeChinaAqi({ pm25, pm10, ozone, nitrogenDioxide });

  const normalized: AirQualitySnapshot = {
    observedAt: typeof current.time === 'string' ? current.time : null,
    source: 'cams',
    valueMode: 'concentration',
    stationName: null,
    usAqi: chinaAqi ?? nonNegativeFinite(current.us_aqi),
    pm25,
    pm10,
    ozone,
    nitrogenDioxide,
    uvIndex: nonNegativeFinite(current.uv_index),
  };

  const hasAny =
    normalized.usAqi !== null ||
    normalized.pm25 !== null ||
    normalized.pm10 !== null ||
    normalized.ozone !== null ||
    normalized.nitrogenDioxide !== null ||
    normalized.uvIndex !== null;

  return hasAny ? normalized : null;
}

export function normalizeOpenMeteoResponse(raw: unknown, locationKey: string, nowMs = Date.now()): WeatherSnapshot {
  const data = asRecord(raw);
  const current = asRecord(data?.current);
  const daily = asRecord(data?.daily);
  const times = daily?.time;
  const timezone = typeof data?.timezone === 'string' ? data.timezone : 'UTC';
  const dailyByDate: DailyByDate = {};
  if (daily && Array.isArray(times)) {
    times.forEach((value, index) => {
      const date = asCalendarDate(value);
      if (!date) return;
      dailyByDate[date] = {
        weatherCode: valueAt(daily.weather_code, index),
        tempMax: valueAt(daily.temperature_2m_max, index),
        tempMin: valueAt(daily.temperature_2m_min, index),
        precipProbMax: valueAt(daily.precipitation_probability_max, index),
        uvIndexMax: nonNegativeFinite(valueAt(daily.uv_index_max, index)),
      };
    });
  }

  return projectSnapshotForDate({
    locationKey,
    timezone: calendarFormatter(timezone) === UTC_CALENDAR ? 'UTC' : timezone,
    fetchedAtMs: nowMs,
    targetDate: '',
    current: {
      observedAt: typeof current?.time === 'string' ? current.time : null,
      temperature: finiteNumber(current?.temperature_2m),
      apparentTemperature: finiteNumber(current?.apparent_temperature),
      humidity: finiteNumber(current?.relative_humidity_2m),
      windSpeedKmh: finiteNumber(current?.wind_speed_10m),
      isDay: current?.is_day === 1 ? true : current?.is_day === 0 ? false : null,
      weatherCode: finiteNumber(current?.weather_code),
    },
    todayMin: null,
    todayMax: null,
    cooling: { isCooling: false, deltaMaxC: null, yesterdayMaxC: null, todayMaxC: null },
    forecast5Days: [],
    dailyByDate,
  }, nowMs);
}
