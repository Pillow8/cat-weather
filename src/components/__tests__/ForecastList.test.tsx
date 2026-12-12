import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { DailyForecastItem } from '../../domain/types';
import { ForecastList } from '../ForecastList';

const today: DailyForecastItem = {
  date: '2026-11-27', isToday: true, weekdayLabel: '今天', shortDateLabel: '11/27',
  weatherCode: 0, weatherLabel: '晴', icon: 'sunny_day',
  tempMin: 0, tempMax: 10, precipProbMax: 0, uvIndexMax: 6.5,
};

describe('forecast disclosures', () => {
  it('uses one scale across days and includes zero probability, UV level and spread', () => {
    const items = [today, { ...today, date: '2026-11-28', tempMin: -5, tempMax: 15 }];
    const html = renderToStaticMarkup(<ForecastList items={items} />);
    expect(html).toContain('left:25%;right:25%');
    expect(html).toContain('left:0%;right:0%');
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(2);
    expect(html).toContain('<dd>0%</dd>');
    expect(html).toContain('<dd>6.5 · 偏强</dd>');
    expect(html).toContain('<dd>10°</dd>');
  });

  it('centers an isothermal range without dividing by zero', () => {
    const html = renderToStaticMarkup(<ForecastList items={[{ ...today, tempMax: 0 }]} />);
    expect(html).toContain('left:50%;right:50%');
    expect(html).toContain('<dd>0°</dd>');
  });

  it('renders missing measurements as unavailable without a misleading range', () => {
    const missing = { ...today, tempMin: null, tempMax: NaN, precipProbMax: null, uvIndexMax: undefined };
    const html = renderToStaticMarkup(<ForecastList items={[missing]} />);
    expect(html).not.toMatch(/forecast-range__fill|NaN|Infinity/);
    expect(html.match(/<dd>—<\/dd>/g)).toHaveLength(3);
  });
});
