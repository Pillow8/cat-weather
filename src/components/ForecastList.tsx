import type { DailyForecastItem } from '../domain/types';
import { WeatherMiniIcon } from './WeatherMiniIcon';

interface ForecastListProps {
  items: DailyForecastItem[];
}

function formatTemp(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return `${Math.round(value)}°`;
}

export function ForecastList({ items }: ForecastListProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="forecast-card" aria-label="未来 5 天天气预报">
      <div className="forecast-header">
        <span className="forecast-header__title">今起 5 天预报</span>
        <span className="forecast-header__hint">降水概率为日内最高（含雨雪）</span>
      </div>

      <ul className="forecast-list">
        {items.map((day) => {
          const showPrecip =
            day.precipProbMax !== null &&
            Number.isFinite(day.precipProbMax) &&
            day.precipProbMax >= 30;

          return (
            <li className="forecast-row" key={day.date}>
              <div className="forecast-row__day">
                <span>{day.weekdayLabel}</span>
                <span className="forecast-row__date">{day.shortDateLabel}</span>
              </div>

              <WeatherMiniIcon kind={day.icon} size={20} />

              <div className="forecast-row__cond">
                <span className="forecast-row__label">{day.weatherLabel}</span>
                {showPrecip && (
                  <span
                    className="forecast-row__precip"
                    title="日内最高降水概率（含雨雪）"
                  >
                    降水 {Math.round(day.precipProbMax!)}%
                  </span>
                )}
              </div>

              <div className="forecast-row__temps" aria-label={`最低 ${formatTemp(day.tempMin)}，最高 ${formatTemp(day.tempMax)}`}>
                <span className="forecast-row__min">{formatTemp(day.tempMin)}</span>
                <span className="forecast-row__sep">/</span>
                <span className="forecast-row__max">{formatTemp(day.tempMax)}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
