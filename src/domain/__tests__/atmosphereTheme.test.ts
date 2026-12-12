import { describe, expect, it } from 'vitest';
import { resolveAtmosphereTheme } from '../atmosphereTheme';
import { resolveWardrobePlan } from '../wardrobeEngine';
import { normalizeOpenMeteoResponse } from '../weatherNormalize';
import { shanghaiForecast } from './testData';

const local = (time: string) => Date.parse(`2026-11-27T${time}:00+08:00`);
const day = normalizeOpenMeteoResponse(shanghaiForecast, 'shanghai', local('13:00'));
const withDaylight = (isDay: boolean | null) => ({ ...day, current: { ...day.current, isDay } });

describe('atmosphere and PetStage', () => {
  it.each([
    ['sunny_day', 'sunny_day'], ['sunny_night', 'sunny_night'], ['cloudy', 'cloudy'],
    ['rainy', 'rainy'], ['snowy', 'snowy'], ['windy', 'windy'], ['stormy', 'stormy'],
    ['foggy', 'foggy'], ['chilly', 'cloudy'], ['unknown', 'cloudy'],
  ] as const)('maps %s to the same sky as the wardrobe', (mood, weatherKey) => {
    const theme = resolveAtmosphereTheme(day, mood, local('13:00'));
    expect(theme.weatherKey).toBe(weatherKey);
    expect(theme.polarity).toBe(mood === 'sunny_night' ? 'night' : 'day');
    expect(theme.themeColor).toMatch(/^#[\da-f]{6}$/i);

    const night = withDaylight(false);
    const dark = resolveAtmosphereTheme(night, mood, local('13:00'));
    expect(dark.polarity).toBe('night');
    expect(dark.weatherKey).toBe(resolveWardrobePlan(night, mood).backdrop);
    if (theme.polarity === 'day') expect(dark.themeColor).not.toBe(theme.themeColor);
  });

  it.each([
    [null, '18:59', 'day'], [null, '19:00', 'night'],
    [true, '22:59', 'day'], [true, '23:00', 'night'],
    [true, '05:59', 'night'], [true, '06:00', 'day'],
    [false, '12:00', 'night'],
  ] as const)('uses city time %s at %s, including sleep despite stale daylight', (flag, time, polarity) => {
    expect(resolveAtmosphereTheme(withDaylight(flag), 'rainy', local(time)))
      .toMatchObject({ polarity, weatherKey: 'rainy' });
  });

  it('keeps the empty onboarding stage light', () => {
    expect(resolveAtmosphereTheme(null, 'cloudy', local('23:30')))
      .toMatchObject({ polarity: 'day', weatherKey: 'cloudy' });
  });
});
