import { isNightBackdropTime, isPetSleepingTime } from './petSchedule';
import type { CatMood, WeatherSnapshot } from './types';
import { resolveBackdrop, type SceneBackdropId } from './wardrobeEngine';

interface AtmosphereTheme {
  polarity: 'day' | 'night';
  weatherKey: SceneBackdropId;
  themeColor: string;
}

// Also used as the solid sky under the gradient and behind the safe area.
const skyColors: Record<SceneBackdropId, Record<AtmosphereTheme['polarity'], string>> = {
  sunny_day:   { day: '#ffe1ba', night: '#171e42' },
  sunny_night: { day: '#ffe1ba', night: '#171e42' },
  cloudy:      { day: '#dce7fa', night: '#202641' },
  rainy:       { day: '#c1d9ec', night: '#122439' },
  snowy:       { day: '#dfedff', night: '#233150' },
  windy:       { day: '#c8e9e5', night: '#132937' },
  stormy:      { day: '#ceceeb', night: '#1b1832' },
  foggy:       { day: '#e4dedb', night: '#25283b' },
};

export function resolveAtmosphereTheme(
  snapshot: WeatherSnapshot | null,
  mood: CatMood,
  nowMs = Date.now(),
): AtmosphereTheme {
  const night = isNightBackdropTime(snapshot, nowMs)
    || isPetSleepingTime(snapshot, nowMs)
    || mood === 'sunny_night';
  const polarity = night ? 'night' : 'day';
  const weatherKey = resolveBackdrop(mood, snapshot?.current.isDay ?? null);
  return { polarity, weatherKey, themeColor: skyColors[weatherKey][polarity] };
}
