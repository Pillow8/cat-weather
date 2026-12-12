import type { WeatherSnapshot } from '../domain/types';

export const DAY_MS = Date.parse('2026-11-27T06:00:00Z');   // 14:00 Asia/Shanghai (awake)
export const SLEEP_MS = Date.parse('2026-11-26T15:30:00Z'); // 23:30 Asia/Shanghai (sleeping)

export function makeMockSnapshot(opts: {
  temp: number;
  wind?: number;
  isDay?: boolean;
  aqi?: number;
  pm25?: number;
  uv?: number;
  cooling?: boolean;
}): WeatherSnapshot {
  return {
    locationKey: 'preview',
    timezone: 'Asia/Shanghai',
    fetchedAtMs: DAY_MS,
    targetDate: '2026-11-27',
    current: {
      observedAt: opts.isDay === false ? '2026-11-26T23:30' : '2026-11-27T14:00',
      temperature: opts.temp,
      apparentTemperature: opts.temp,
      humidity: 55,
      windSpeedKmh: opts.wind ?? 10,
      isDay: opts.isDay ?? true,
      weatherCode: 0,
    },
    todayMin: opts.temp - 4,
    todayMax: opts.temp + 3,
    cooling: {
      isCooling: Boolean(opts.cooling),
      deltaMaxC: opts.cooling ? -6 : 0,
      yesterdayMaxC: opts.temp + 9,
      todayMaxC: opts.temp + 3,
    },
    forecast5Days: [],
    airQuality: {
      observedAt: '2026-11-27T14:00',
      source: 'waqi',
      valueMode: 'concentration',
      stationName: '实测站',
      usAqi: opts.aqi ?? 42,
      pm25: opts.pm25 ?? 22,
      pm10: 36,
      ozone: 45,
      nitrogenDioxide: 20,
      uvIndex: opts.uv ?? 2,
    },
  };
}

export const gateLooks = [
  ['下雪·羽绒背心', 'snowy', { temp: -3 }],
  ['下雨·奶油雨披', 'rainy', { temp: 16, wind: 36 }],
  ['刮风·鼠尾草防风衣', 'windy', { temp: 13, wind: 38 }],
  ['晴晒·草帽墨镜', 'sunny_day', { temp: 26, uv: 8 }],
  ['污染·医用蓝 / N95', 'foggy', { temp: 12, aqi: 120 }],
  ['23:30 夜间趴睡', 'sunny_night', { temp: 17, isDay: false }],
] as const;
export const gateCities = [
  ['beijing', '北京'], ['shanghai', '上海'], ['guangzhou', '广州'], ['shenzhen', '深圳'], ['chengdu', '成都'],
  ['paris', '巴黎'], ['tokyo', '东京'], ['london', '伦敦'], ['new-york', '纽约'],
] as const;

