import { useLayoutEffect } from 'react';
import { resolveAtmosphereTheme } from '../domain/atmosphereTheme';

export function useAtmosphereTheme(...args: Parameters<typeof resolveAtmosphereTheme>) {
  const { polarity, weatherKey, themeColor } = resolveAtmosphereTheme(...args);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.glassPolarity = polarity;
    root.dataset.weatherAtmosphere = weatherKey;
    root.style.setProperty('--sky', themeColor);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor);
  }, [polarity, weatherKey, themeColor]);

  return { polarity, weatherKey };
}
