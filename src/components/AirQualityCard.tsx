import { uvLevel } from '../domain/weatherValues';
import type { AirQualitySnapshot } from '../domain/types';

interface AirQualityCardProps {
  airQuality: AirQualitySnapshot;
  /** Today's daytime peak UV index (from forecast daily uv_index_max), shown when current UV is 0 at night. */
  todayUvMax?: number | null;
  /** Whether it is currently daytime at the target city. */
  isDay?: boolean | null;
}

type QualityTier = 'excellent' | 'good' | 'moderate' | 'poor' | 'unknown';

interface AqiSummary {
  label: string;
  tier: QualityTier;
  bars: number; // 4 = best (full green), 3 = light green, 2 = warm brown, 1 = muted red, 0 = unknown
}

function getAqiSummary(aqi: number | null): AqiSummary {
  if (aqi === null || !Number.isFinite(aqi)) {
    return { label: '暂缺', tier: 'unknown', bars: 0 };
  }
  if (aqi <= 50) return { label: '优', tier: 'excellent', bars: 4 };
  if (aqi <= 100) return { label: '良', tier: 'good', bars: 3 };
  if (aqi <= 150) return { label: '轻度污染', tier: 'moderate', bars: 2 };
  if (aqi <= 200) return { label: '中度污染', tier: 'poor', bars: 1 };
  if (aqi <= 300) return { label: '重度污染', tier: 'poor', bars: 1 };
  return { label: '严重污染', tier: 'poor', bars: 1 };
}

function getMetricTier(
  value: number | null,
  thresholds: [excellentMax: number, goodMax: number, moderateMax: number],
): QualityTier {
  if (value === null || !Number.isFinite(value)) return 'unknown';
  if (value <= thresholds[0]) return 'excellent';
  if (value <= thresholds[1]) return 'good';
  if (value <= thresholds[2]) return 'moderate';
  return 'poor';
}

const TIER_DESC: Record<QualityTier, string> = {
  excellent: '优',
  good: '良',
  moderate: '偏高',
  poor: '偏重',
  unknown: '暂缺',
};

function formatMetric(value: number | null, digits = 0): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return digits > 0 ? value.toFixed(digits) : String(Math.round(value));
}

function formatUvSub(uv: number | null, todayUvMax: number | null | undefined, isDay: boolean | null | undefined): string {
  const hasPeak = todayUvMax !== null && todayUvMax !== undefined && Number.isFinite(todayUvMax) && todayUvMax >= 0;
  if (isDay === false && (uv === null || !Number.isFinite(uv) || uv < 0.05)) {
    return hasPeak ? `夜间 · 峰 ${todayUvMax.toFixed(1)}` : '夜间无紫外线';
  }
  if (uv === null || !Number.isFinite(uv)) {
    return hasPeak ? `日峰 ${todayUvMax.toFixed(1)}` : '指数';
  }
  const level = uvLevel(uv);
  if (hasPeak && todayUvMax - uv >= 1.2) {
    return `${level} · 峰 ${todayUvMax.toFixed(1)}`;
  }
  return level;
}

function SignalBars({ bars, tier }: { bars: number; tier: QualityTier }) {
  return (
    <span
      className={`aqi-signal aqi-signal--${tier}`}
      role="img"
      aria-label={bars > 0 ? `空气质量信号 ${bars} 格（共 4 格）` : '空气质量信号暂缺'}
    >
      {[1, 2, 3, 4].map((idx) => (
        <span
          key={idx}
          className={`aqi-signal__bar aqi-signal__bar--${idx}${idx <= bars ? ' is-lit' : ''}`}
        />
      ))}
    </span>
  );
}

export function AirQualityCard({ airQuality, todayUvMax = null, isDay = null }: AirQualityCardProps) {
  const summary = getAqiSummary(airQuality.usAqi);
  const isGround = airQuality.source === 'waqi';
  const effectiveUv = airQuality.uvIndex ?? (isDay === false ? 0 : todayUvMax);

  // China National Standard (HJ 633-2026) physical concentration thresholds (μg/m³):
  // PM2.5: <=35 优 / <=60 良 / <=115 轻度 / >115 偏重
  // PM10:  <=50 优 / <=120 良 / <=250 轻度 / >250 偏重
  // O3:    <=160 优 / <=200 良 / <=300 偏高 / >300 偏重
  // UV:    <3 较弱 / <6 中等 / <8 偏强 / >=8 很强
  const metrics = [
    {
      key: 'pm25',
      label: 'PM2.5',
      value: formatMetric(airQuality.pm25, 0),
      unit: 'μg/m³',
      tier: getMetricTier(airQuality.pm25, [35, 60, 115]),
    },
    {
      key: 'pm10',
      label: 'PM10',
      value: formatMetric(airQuality.pm10, 0),
      unit: 'μg/m³',
      tier: getMetricTier(airQuality.pm10, [50, 120, 250]),
    },
    {
      key: 'ozone',
      label: '臭氧 O₃',
      value: formatMetric(airQuality.ozone, 0),
      unit: 'μg/m³',
      tier: getMetricTier(airQuality.ozone, [160, 200, 300]),
    },
    {
      key: 'uv',
      label: '紫外线',
      value: formatMetric(effectiveUv, 1),
      unit: formatUvSub(airQuality.uvIndex, todayUvMax, isDay),
      tier: getMetricTier(effectiveUv, [2.99, 5.99, 7.99]),
    },
  ];

  const sourceLabel = isGround
    ? (airQuality.stationName ? `${airQuality.stationName} · 国标` : '地面站 · 国标')
    : 'CAMS · 估算';

  return (
    <section className="aqi-card" aria-label="空气质量与环境指标">
      <div className="aqi-header">
        <div className="aqi-header__left">
          <span className="aqi-header__title">空气质量</span>
          <span className={`aqi-badge aqi-badge--${summary.tier}`}>
            {airQuality.usAqi !== null && Number.isFinite(airQuality.usAqi)
              ? `AQI ${Math.round(airQuality.usAqi)} · ${summary.label}`
              : summary.label}
          </span>
          <SignalBars bars={summary.bars} tier={summary.tier} />
        </div>
        <span className="aqi-header__source" title={sourceLabel}>
          {sourceLabel}
        </span>
      </div>

      <div className="aqi-grid">
        {metrics.map((metric) => (
          <div
            key={metric.key}
            className="aqi-item"
            title={`${metric.label}：${TIER_DESC[metric.tier]}`}
          >
            <span
              role="img"
              className={`aqi-dot aqi-dot--${metric.tier}`}
              aria-label={`${metric.label}状态：${TIER_DESC[metric.tier]}`}
            />
            <span className="aqi-item__label">{metric.label}</span>
            <span className="aqi-item__value">{metric.value}</span>
            <span className="aqi-item__unit">{metric.unit}</span>
          </div>
        ))}
      </div>

      <div className="aqi-legend">
        {isGround && (
          <span
            className="aqi-attribution"
            title={
              airQuality.attributions?.length
                ? `数据来源：WAQI / ${airQuality.attributions.join(' · ')}`
                : '数据来源：World Air Quality Index Project (WAQI)'
            }
          >
            {airQuality.attributions?.length
              ? `来源：WAQI · ${airQuality.attributions[0]}`
              : '来源：WAQI'}
          </span>
        )}
        <span className="aqi-legend__item" aria-hidden="true">
          <i className="aqi-legend__dot aqi-dot--excellent" />优
        </span>
        <span className="aqi-legend__item" aria-hidden="true">
          <i className="aqi-legend__dot aqi-dot--good" />良
        </span>
        <span className="aqi-legend__item" aria-hidden="true">
          <i className="aqi-legend__dot aqi-dot--moderate" />偏高
        </span>
        <span className="aqi-legend__item" aria-hidden="true">
          <i className="aqi-legend__dot aqi-dot--poor" />偏重
        </span>
      </div>
    </section>
  );
}
