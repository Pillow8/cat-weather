type Breakpoint = readonly [low: number, high: number, outLow: number, outHigh: number];

// US EPA 2024 AQI sub-index -> physical concentration (μg/m³)
const US_PM25_TO_UGM3: readonly Breakpoint[] = [
  [0, 50, 0.0, 9.0],
  [51, 100, 9.1, 35.4],
  [101, 150, 35.5, 55.4],
  [151, 200, 55.5, 125.4],
  [201, 300, 125.5, 225.4],
  [301, 500, 225.5, 325.4],
];

const US_PM10_TO_UGM3: readonly Breakpoint[] = [
  [0, 50, 0, 54],
  [51, 100, 55, 154],
  [101, 150, 155, 254],
  [151, 200, 255, 354],
  [201, 300, 355, 424],
  [301, 500, 425, 604],
];

// WAQI publishes O3 sub-indices using China's 1-hour O3 AQI scale (not US 8-hour O3)
const WAQI_O3_TO_UGM3: readonly Breakpoint[] = [
  [0, 50, 0, 160],
  [50, 100, 160, 200],
  [100, 150, 200, 300],
  [150, 200, 300, 400],
  [200, 300, 400, 800],
  [300, 400, 800, 1000],
  [400, 500, 1000, 1200],
];

// US EPA 1h NO2 AQI -> μg/m³ (1 ppb ≈ 1.88 μg/m³ at 25°C, 1 atm)
const US_NO2_TO_UGM3: readonly Breakpoint[] = [
  [0, 50, 0, 100],
  [51, 100, 102, 188],
  [101, 150, 190, 677],
  [151, 200, 679, 1220],
  [201, 300, 1222, 2348],
  [301, 500, 2350, 3852],
];

// US EPA 1h SO2 AQI -> μg/m³ (1 ppb SO2 ≈ 2.62 μg/m³ at 25°C, 1 atm)
const US_SO2_TO_UGM3: readonly Breakpoint[] = [
  [0, 50, 0, 92],
  [51, 100, 94, 196],
  [101, 150, 199, 485],
  [151, 200, 487, 796],
  [201, 300, 799, 1582],
  [301, 500, 1585, 2630],
];

// US EPA 8h CO AQI -> mg/m³ (1 ppm CO ≈ 1.145 mg/m³ at 25°C, 1 atm)
const US_CO_TO_MGM3: readonly Breakpoint[] = [
  [0, 50, 0, 5.0],
  [51, 100, 5.1, 10.8],
  [101, 150, 10.9, 14.2],
  [151, 200, 14.3, 17.6],
  [201, 300, 17.7, 34.8],
  [301, 500, 34.9, 57.7],
];

// China GB HJ 633-2026 (effective March 1, 2026) concentration (μg/m³) -> China IAQI
const CN_PM25_TO_AQI: readonly Breakpoint[] = [
  [0, 35, 0, 50],
  [35, 60, 50, 100],
  [60, 115, 100, 150],
  [115, 150, 150, 200],
  [150, 250, 200, 300],
  [250, 350, 300, 400],
  [350, 500, 400, 500],
];

const CN_PM10_TO_AQI: readonly Breakpoint[] = [
  [0, 50, 0, 50],
  [50, 120, 50, 100],
  [120, 250, 100, 150],
  [250, 350, 150, 200],
  [350, 420, 200, 300],
  [420, 500, 300, 400],
  [500, 600, 400, 500],
];

const CN_O3_1H_TO_AQI: readonly Breakpoint[] = [
  [0, 160, 0, 50],
  [160, 200, 50, 100],
  [200, 300, 100, 150],
  [300, 400, 150, 200],
  [400, 800, 200, 300],
  [800, 1000, 300, 400],
  [1000, 1200, 400, 500],
];

const CN_NO2_1H_TO_AQI: readonly Breakpoint[] = [
  [0, 100, 0, 50],
  [100, 200, 50, 100],
  [200, 700, 100, 150],
  [700, 1200, 150, 200],
  [1200, 2340, 200, 300],
  [2340, 3090, 300, 400],
  [3090, 3840, 400, 500],
];

const CN_SO2_1H_TO_AQI: readonly Breakpoint[] = [
  [0, 150, 0, 50],
  [150, 500, 50, 100],
  [500, 650, 100, 150],
  [650, 800, 150, 200],
  [800, 1600, 200, 300],
  [1600, 2100, 300, 400],
  [2100, 2620, 400, 500],
];

const CN_CO_1H_TO_AQI: readonly Breakpoint[] = [
  [0, 5, 0, 50],
  [5, 10, 50, 100],
  [10, 35, 100, 150],
  [35, 60, 150, 200],
  [60, 90, 200, 300],
  [90, 120, 300, 400],
  [120, 150, 400, 500],
];

function piecewiseLinear(value: number, table: readonly Breakpoint[], clampMax?: number): number {
  if (value <= 0) return 0;
  for (let i = 0; i < table.length; i++) {
    const [low, high, outLow, outHigh] = table[i];
    if (value <= high) {
      if (value < low && i > 0) {
        const [, prevHigh, , prevOutHigh] = table[i - 1];
        const ratio = (value - prevHigh) / (low - prevHigh);
        return prevOutHigh + ratio * (outLow - prevOutHigh);
      }
      const ratio = high === low ? 0 : (value - low) / (high - low);
      return outLow + ratio * (outHigh - outLow);
    }
  }
  const [low, high, outLow, outHigh] = table[table.length - 1];
  const slope = (outHigh - outLow) / (high - low);
  const extrapolated = outHigh + (value - high) * slope;
  return clampMax !== undefined ? Math.min(clampMax, extrapolated) : extrapolated;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function usAqiToPm25Ugm3(aqi: number | null): number | null {
  if (aqi === null || !Number.isFinite(aqi) || aqi < 0) return null;
  return round1(piecewiseLinear(aqi, US_PM25_TO_UGM3));
}

export function usAqiToPm10Ugm3(aqi: number | null): number | null {
  if (aqi === null || !Number.isFinite(aqi) || aqi < 0) return null;
  return round1(piecewiseLinear(aqi, US_PM10_TO_UGM3));
}

export function usAqiToOzoneUgm3(aqi: number | null): number | null {
  if (aqi === null || !Number.isFinite(aqi) || aqi < 0) return null;
  return Math.round(piecewiseLinear(aqi, WAQI_O3_TO_UGM3));
}

export function usAqiToNo2Ugm3(aqi: number | null): number | null {
  if (aqi === null || !Number.isFinite(aqi) || aqi < 0) return null;
  return Math.round(piecewiseLinear(aqi, US_NO2_TO_UGM3));
}

export function usAqiToSo2Ugm3(aqi: number | null): number | null {
  if (aqi === null || !Number.isFinite(aqi) || aqi < 0) return null;
  return Math.round(piecewiseLinear(aqi, US_SO2_TO_UGM3));
}

export function usAqiToCoMgm3(aqi: number | null): number | null {
  if (aqi === null || !Number.isFinite(aqi) || aqi < 0) return null;
  return round1(piecewiseLinear(aqi, US_CO_TO_MGM3));
}

export function computeChinaAqi(concentrations: {
  pm25: number | null;
  pm10: number | null;
  ozone: number | null;
  nitrogenDioxide: number | null;
  sulfurDioxide?: number | null;
  carbonMonoxide?: number | null;
}): number | null {
  const subIndices: number[] = [];
  if (concentrations.pm25 !== null && Number.isFinite(concentrations.pm25) && concentrations.pm25 >= 0) {
    subIndices.push(piecewiseLinear(concentrations.pm25, CN_PM25_TO_AQI, 500));
  }
  if (concentrations.pm10 !== null && Number.isFinite(concentrations.pm10) && concentrations.pm10 >= 0) {
    subIndices.push(piecewiseLinear(concentrations.pm10, CN_PM10_TO_AQI, 500));
  }
  if (concentrations.ozone !== null && Number.isFinite(concentrations.ozone) && concentrations.ozone >= 0) {
    subIndices.push(piecewiseLinear(concentrations.ozone, CN_O3_1H_TO_AQI, 500));
  }
  if (
    concentrations.nitrogenDioxide !== null &&
    Number.isFinite(concentrations.nitrogenDioxide) &&
    concentrations.nitrogenDioxide >= 0
  ) {
    subIndices.push(piecewiseLinear(concentrations.nitrogenDioxide, CN_NO2_1H_TO_AQI, 500));
  }
  if (
    concentrations.sulfurDioxide !== undefined &&
    concentrations.sulfurDioxide !== null &&
    Number.isFinite(concentrations.sulfurDioxide) &&
    concentrations.sulfurDioxide >= 0
  ) {
    subIndices.push(piecewiseLinear(concentrations.sulfurDioxide, CN_SO2_1H_TO_AQI, 500));
  }
  if (
    concentrations.carbonMonoxide !== undefined &&
    concentrations.carbonMonoxide !== null &&
    Number.isFinite(concentrations.carbonMonoxide) &&
    concentrations.carbonMonoxide >= 0
  ) {
    subIndices.push(piecewiseLinear(concentrations.carbonMonoxide, CN_CO_1H_TO_AQI, 500));
  }
  if (subIndices.length === 0) return null;
  return Math.ceil(Math.max(...subIndices));
}

/** Convert wind speed (km/h) to China meteorological Beaufort scale (0-12级) and m/s. */
export function formatChinaWind(kmh: number | null | undefined): { level: string; speedMs: string } {
  if (kmh === null || kmh === undefined || !Number.isFinite(kmh) || kmh < 0) {
    return { level: '—', speedMs: '' };
  }
  const ms = kmh / 3.6;
  const thresholds = [0.3, 1.6, 3.4, 5.5, 8.0, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7];
  let grade = 12;
  for (let i = 0; i < thresholds.length; i++) {
    if (ms < thresholds[i]) {
      grade = i;
      break;
    }
  }
  const names = ['无风', '软风', '轻风', '微风', '和风', '清风', '强风', '疾风', '大风', '烈风', '狂风', '暴风', '台风'];
  const msLabel = `${ms.toFixed(1)} m/s`;
  return {
    level: `${grade}级`,
    speedMs: `${names[grade]} · ${msLabel}`,
  };
}
