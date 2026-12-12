import { useId, useState } from 'react';
import type { DailyForecastItem } from '../domain/types';
import { finiteNumber, uvLevel } from '../domain/weatherValues';
import { WeatherMiniIcon } from './WeatherMiniIcon';

interface ForecastListProps {
  items: DailyForecastItem[];
}

function formatTemp(value: number | null): string {
  return value === null ? '—' : `${Math.round(value)}°`;
}

function ForecastRow({ day, min, max }: { day: DailyForecastItem; min: number; max: number }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const low = finiteNumber(day.tempMin);
  const high = finiteNumber(day.tempMax);
  const precip = finiteNumber(day.precipProbMax);
  const uv = finiteNumber(day.uvIndexMax);
  const position = (value: number) => max === min ? 50 : ((value - min) / (max - min)) * 100;
  const range = low !== null && high !== null && high >= low
    ? { spread: high - low, style: { left: `${position(low)}%`, right: `${100 - position(high)}%` } }
    : null;

  return (
    <li>
      <button
        className="forecast-row"
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded((open) => !open)}
      >
        <span className="forecast-row__day">
          {day.weekdayLabel}
          <span className="forecast-row__date">{day.shortDateLabel}</span>
        </span>
        <WeatherMiniIcon kind={day.icon} size={24} />
        <span className="forecast-row__cond">
          <span>{day.weatherLabel}</span>
          {precip !== null && precip >= 30 && (
            <span className="forecast-row__precip">降水 {Math.round(precip)}%</span>
          )}
        </span>
        <span className="forecast-row__min"><span className="sr-only">最低</span>{formatTemp(low)}</span>
        <span className="forecast-range" aria-hidden="true">
          {range && <span className="forecast-range__fill" style={range.style} />}
        </span>
        <span className="forecast-row__max"><span className="sr-only">最高</span>{formatTemp(high)}</span>
        <svg className="forecast-chevron" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
      </button>
      <div className="forecast-details" id={detailsId} aria-hidden={!expanded}>
        <div>
          <dl>
            <div>
              <dt>日最高降水概率</dt>
              <dd>{precip === null ? '—' : `${Math.round(precip)}%`}</dd>
            </div>
            <div>
              <dt>紫外线峰值</dt>
              <dd>{uv === null ? '—' : `${uv.toFixed(1)} · ${uvLevel(uv)}`}</dd>
            </div>
            <div>
              <dt>昼夜温差</dt>
              <dd>{formatTemp(range?.spread ?? null)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </li>
  );
}

export function ForecastList({ items }: ForecastListProps) {
  if (!items.length) return null;
  const endpoints = items.flatMap(({ tempMin, tempMax }) => [tempMin, tempMax])
    .filter((value): value is number => Number.isFinite(value));
  const min = endpoints.length ? Math.min(...endpoints) : 0;
  const max = endpoints.length ? Math.max(...endpoints) : 0;

  return (
    <section className="forecast-card" aria-label="未来 5 天天气预报">
      <div className="forecast-header">
        <span className="forecast-header__title">今起 5 天预报</span>
        <span className="forecast-header__hint">降水概率为日内最高（含雨雪）</span>
      </div>
      <ul className="forecast-list">
        {items.map((day) => <ForecastRow key={day.date} day={day} min={min} max={max} />)}
      </ul>
    </section>
  );
}
