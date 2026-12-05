import { LIVE_ADVICE_TTL_MS } from '../storage/cache';
import { buildCatAdvice } from './adviceEngine';
import type { CatMood, CatPresentation, WeatherIconKind, WeatherRisk, WeatherSnapshot } from './types';
import { finiteNumber } from './weatherValues';

interface WeatherDescription {
  label: string;
  icon: WeatherIconKind;
}

const WEATHER_CODES = new Map<number, [string, WeatherIconKind]>([
  [0, ['晴', 'sunny_day']],
  [1, ['大部晴朗', 'sunny_day']],
  [2, ['局部多云', 'cloudy']],
  [3, ['阴', 'cloudy']],
  [45, ['雾', 'foggy']],
  [48, ['雾凇', 'foggy']],
  [51, ['小毛毛雨', 'rainy']],
  [53, ['毛毛雨', 'rainy']],
  [55, ['密集毛毛雨', 'rainy']],
  [56, ['小冻雨', 'rainy']],
  [57, ['冻雨', 'rainy']],
  [61, ['小雨', 'rainy']],
  [63, ['中雨', 'rainy']],
  [65, ['大雨', 'rainy']],
  [66, ['小冻雨', 'rainy']],
  [67, ['大冻雨', 'rainy']],
  [71, ['小雪', 'snowy']],
  [73, ['中雪', 'snowy']],
  [75, ['大雪', 'snowy']],
  [77, ['雪粒', 'snowy']],
  [80, ['小阵雨', 'rainy']],
  [81, ['中阵雨', 'rainy']],
  [82, ['强阵雨', 'rainy']],
  [85, ['小阵雪', 'snowy']],
  [86, ['强阵雪', 'snowy']],
  [95, ['雷暴', 'stormy']],
  [96, ['雷暴伴小冰雹', 'stormy']],
  [97, ['强雷暴', 'stormy']],
  [99, ['雷暴伴大冰雹', 'stormy']],
]);

const FREEZING_PRECIP_CODES = new Set([56, 57, 66, 67]);
const RISKS: WeatherRisk[] = [
  { code: 'storm', severity: 'safety', label: '雷暴', priority: 1 },
  { code: 'freezing_precip', severity: 'safety', label: '冻雨路滑', priority: 2 },
  { code: 'strong_wind', severity: 'safety', label: '强风', priority: 3 },
  { code: 'extreme_heat', severity: 'safety', label: '高温', priority: 4 },
  { code: 'snow', severity: 'comfort', label: '降雪', priority: 5 },
  { code: 'freezing_night', severity: 'comfort', label: '最低温达冰点', priority: 6 },
  { code: 'fog', severity: 'comfort', label: '低能见度', priority: 7 },
  { code: 'rain', severity: 'comfort', label: '降雨', priority: 8 },
  { code: 'poor_air', severity: 'comfort', label: '空气偏闷', priority: 8.5 },
  { code: 'muggy', severity: 'comfort', label: '闷热', priority: 9 },
  { code: 'cold', severity: 'comfort', label: '寒冷', priority: 10 },
  { code: 'cooling', severity: 'daily', label: '降温', priority: 11 },
  { code: 'high_uv', severity: 'daily', label: '强紫外线', priority: 11.5 },
  { code: 'temp_swing', severity: 'daily', label: '昼夜温差大', priority: 12 },
];

export function describeWmoCode(code: number | null | undefined): WeatherDescription {
  const [label, icon] = (code == null ? undefined : WEATHER_CODES.get(code))
    ?? ['天气状况暂不可用', 'unknown'];
  return { label, icon };
}

function atLeast(value: unknown, limit: number): boolean {
  const number = finiteNumber(value);
  return number !== null && number >= limit;
}

function atMost(value: unknown, limit: number): boolean {
  const number = finiteNumber(value);
  return number !== null && number <= limit;
}

function getWeatherRisks(snapshot: WeatherSnapshot, icon: WeatherIconKind): WeatherRisk[] {
  const { current, todayMin, todayMax, cooling, airQuality } = snapshot;
  const today = snapshot.forecast5Days.find((item) => item.date === snapshot.targetDate);
  const dailyIcon = describeWmoCode(today?.weatherCode).icon;
  const freezingPrecip = [current.weatherCode, today?.weatherCode]
    .some((code) => typeof code === 'number' && FREEZING_PRECIP_CODES.has(code));
  const observations = [icon, dailyIcon];
  const min = finiteNumber(todayMin);
  const max = finiteNumber(todayMax);
  const flags: Record<WeatherRisk['code'], boolean> = {
    storm: observations.includes('stormy'),
    freezing_precip: freezingPrecip,
    strong_wind: atLeast(current.windSpeedKmh, 40),
    rain: (icon === 'rainy' && !FREEZING_PRECIP_CODES.has(current.weatherCode ?? -1))
      || (dailyIcon === 'rainy' && !FREEZING_PRECIP_CODES.has(today?.weatherCode ?? -1))
      || (!freezingPrecip && !observations.includes('snowy') && atLeast(today?.precipProbMax, 60)),
    extreme_heat: atLeast(current.temperature, 35) || atLeast(current.apparentTemperature, 38) || atLeast(max, 35),
    muggy: atLeast(current.temperature, 28) && atLeast(current.humidity, 70),
    cold: atMost(current.temperature, 5) || atMost(current.apparentTemperature, 5) || atMost(max, 5),
    freezing_night: atMost(min, 0),
    cooling: cooling.isCooling && atMost(cooling.deltaMaxC, -5),
    fog: observations.includes('foggy'),
    snow: observations.includes('snowy'),
    poor_air: atLeast(airQuality?.usAqi, 101) || (finiteNumber(airQuality?.pm25) ?? -1) > 60,
    high_uv: current.isDay !== false && atLeast(airQuality?.uvIndex, 6),
    temp_swing: min !== null && max !== null && atLeast(max - min, 10),
  };
  return RISKS.filter(({ code }) => flags[code]).map((risk) => ({ ...risk }));
}

export function mapWeatherToCat(snapshot: WeatherSnapshot, opts: { nowMs?: number } = {}): CatPresentation {
  const { label: weatherLabel, icon } = describeWmoCode(snapshot.current.weatherCode);
  let mood: CatMood = icon === 'sunny_day' && snapshot.current.isDay === false ? 'sunny_night' : icon;
  if ((mood === 'sunny_day' || mood === 'cloudy') && atLeast(snapshot.current.windSpeedKmh, 32)) {
    mood = 'windy';
  } else if (
    (mood === 'sunny_day' || mood === 'cloudy') &&
    (atMost(snapshot.current.apparentTemperature, 5) || atMost(snapshot.current.temperature, 5))
  ) {
    mood = 'chilly';
  }
  const risks = getWeatherRisks(snapshot, icon);
  const adviceStale = (opts.nowMs ?? Date.now()) - snapshot.fetchedAtMs > LIVE_ADVICE_TTL_MS;
  const advice = buildCatAdvice({ mood, snapshot, risks, adviceStale });
  return { mood, weatherLabel, risks, advice, adviceStale };
}
