import { searchLocalCities } from '../../api/fallbackCities';

export const shanghai = searchLocalCities('上海')[0];
export const newYork = searchLocalCities('纽约')[0];
export const hangzhou = searchLocalCities('杭州')[0];

export const beforeNewYorkMidnight = Date.parse('2026-11-27T04:58:00Z');
export const afterNewYorkMidnight = Date.parse('2026-11-27T05:05:00Z');

export const newYorkForecast = {
  timezone: 'America/New_York',
  current: {
    time: '2026-11-26T23:45', temperature_2m: 11, apparent_temperature: 10,
    relative_humidity_2m: 55, wind_speed_10m: 10, weather_code: 0, is_day: 0,
  },
  daily: {
    // A deliberately unordered response to detect positional date assumptions.
    time: ['2026-11-28', '2026-11-25', '2026-11-27', '2026-11-26', '2026-11-30', '2026-11-29', '2026-12-01'],
    temperature_2m_max: [12, 17, 11, 16, 13, 12, 14],
    temperature_2m_min: [6, 10, 7, 10, 7, 8, 9],
    weather_code: [45, 2, 63, 0, 0, 1, 3],
    precipitation_probability_max: [0, 25, 80, 0, 0, 0, 10],
  },
};

export const shanghaiForecast = {
  timezone: 'Asia/Shanghai',
  current: {
    time: '2026-11-27T13:00', temperature_2m: 18, apparent_temperature: 17,
    relative_humidity_2m: 65, wind_speed_10m: 15, weather_code: 3, is_day: 1,
  },
  daily: {
    time: ['2026-11-26', '2026-11-27', '2026-11-28'],
    weather_code: [1, 3, 0],
    temperature_2m_max: [21, 19, 19],
    temperature_2m_min: [10, 11, 12],
    precipitation_probability_max: [5, 10, 0],
  },
};

export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
