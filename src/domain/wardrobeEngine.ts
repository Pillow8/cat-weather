import type { CatMood, WeatherSnapshot } from './types';
import { finiteNumber } from './weatherValues';

/**
 * Base garment tiers grounded in China Meteorological Administration
 * QX/T 385-2017 Dressing Weather Index (Levels 1-7).
 */
export type BaseOutfitId =
  | 'summer_tank'    // >= 28°C (Level 1: Hot)
  | 'short_tee'      // 24-27.9°C (Level 2: Warm)
  | 'light_shirt'    // 19-23.9°C (Level 3: Mild/Cool)
  | 'knit_cardigan'  // 15-18.9°C (Level 4: Transitional)
  | 'windbreaker'    // 10-14.9°C or strong wind (Level 5: Chilly)
  | 'warm_sweater'   // 5-9.9°C (Level 6: Cold)
  | 'puffer_jacket'; // < 5°C or snow/freezing precip (Level 7: Freezing)

export type HeadwearId = 'none' | 'sun_hat' | 'beanie' | 'rain_hood';
export type EyewearId = 'none' | 'sunglasses';
export type MaskId = 'none' | 'surgical' | 'n95';
export type HandheldId = 'none' | 'umbrella' | 'paper_fan';

export type SceneBackdropId =
  | 'sunny_day'
  | 'sunny_night'
  | 'cloudy'
  | 'rainy'
  | 'snowy'
  | 'windy'
  | 'stormy'
  | 'foggy';

export interface WardrobePlan {
  /** QX/T 385-2017 level (1 = hottest, 7 = coldest). */
  dressingLevel: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  baseOutfit: BaseOutfitId;
  scarf: boolean;
  rainPoncho: boolean;
  headwear: HeadwearId;
  eyewear: EyewearId;
  mask: MaskId;
  handheld: HandheldId;
  backdrop: SceneBackdropId;
  /** Compact human-readable outfit tags displayed subtly beneath the scene. */
  outfitTags: string[];
}

const OUTFIT_LABELS: Record<BaseOutfitId, string> = {
  summer_tank: '水手背心',
  short_tee: '撞色短袖',
  light_shirt: '连帽卫衣',
  knit_cardigan: '学院开衫',
  windbreaker: '山系冲锋衣',
  warm_sweater: '麻花毛衣',
  puffer_jacket: '面包羽绒服',
};

function resolveEffectiveTemp(snapshot: WeatherSnapshot | null): number | null {
  if (!snapshot) return null;
  const apparent = finiteNumber(snapshot.current.apparentTemperature);
  if (apparent !== null) return apparent;
  const actual = finiteNumber(snapshot.current.temperature);
  if (actual !== null) return actual;
  const max = finiteNumber(snapshot.todayMax);
  const min = finiteNumber(snapshot.todayMin);
  if (max !== null && min !== null) return (max + min) / 2;
  return max ?? min;
}

export function resolveBackdrop(mood: CatMood, isDay: boolean | null): SceneBackdropId {
  switch (mood) {
    case 'sunny_day':
      return isDay === false ? 'sunny_night' : 'sunny_day';
    case 'sunny_night':
      return 'sunny_night';
    case 'rainy':
      return 'rainy';
    case 'snowy':
      return 'snowy';
    case 'windy':
      return 'windy';
    case 'stormy':
      return 'stormy';
    case 'foggy':
      return 'foggy';
    case 'chilly':
      return isDay === false ? 'sunny_night' : 'cloudy';
    case 'cloudy':
      return 'cloudy';
    case 'unknown':
    default:
      return isDay === false ? 'sunny_night' : 'cloudy';
  }
}

export function resolveWardrobePlan(
  snapshot: WeatherSnapshot | null,
  mood: CatMood,
): WardrobePlan {
  const effectiveTemp = resolveEffectiveTemp(snapshot);
  const windKmh = finiteNumber(snapshot?.current.windSpeedKmh) ?? 0;
  const isDay = snapshot?.current.isDay ?? null;
  const isStrongWind = windKmh >= 32 || mood === 'windy';
  const isRain = mood === 'rainy';
  const isSnow = mood === 'snowy';
  const isStorm = mood === 'stormy';
  const isCooling = Boolean(snapshot?.cooling.isCooling);

  const aqi = finiteNumber(snapshot?.airQuality?.usAqi);
  const pm25 = finiteNumber(snapshot?.airQuality?.pm25);
  const uv = finiteNumber(snapshot?.airQuality?.uvIndex);

  // 1. Base garment from QX/T 385-2017 temperature ladder
  let dressingLevel: 1 | 2 | 3 | 4 | 5 | 6 | 7 = 4;
  let baseOutfit: BaseOutfitId = 'knit_cardigan';

  if (effectiveTemp !== null) {
    if (effectiveTemp >= 28) {
      dressingLevel = 1;
      baseOutfit = 'summer_tank';
    } else if (effectiveTemp >= 24) {
      dressingLevel = 2;
      baseOutfit = 'short_tee';
    } else if (effectiveTemp >= 19) {
      dressingLevel = 3;
      baseOutfit = 'light_shirt';
    } else if (effectiveTemp >= 15) {
      dressingLevel = 4;
      baseOutfit = 'knit_cardigan';
    } else if (effectiveTemp >= 10) {
      dressingLevel = 5;
      baseOutfit = 'windbreaker';
    } else if (effectiveTemp >= 5) {
      dressingLevel = 6;
      baseOutfit = 'warm_sweater';
    } else {
      dressingLevel = 7;
      baseOutfit = 'puffer_jacket';
    }
  } else if (isSnow || mood === 'chilly') {
    dressingLevel = 6;
    baseOutfit = 'warm_sweater';
  } else if (isStrongWind) {
    dressingLevel = 5;
    baseOutfit = 'windbreaker';
  }

  // Upgrade outer layer for strong wind or sudden cooling in mild/cool weather
  if (isStrongWind && dressingLevel >= 3 && dressingLevel <= 4) {
    dressingLevel = 5;
    baseOutfit = 'windbreaker';
  } else if (isCooling && dressingLevel >= 3 && dressingLevel <= 4 && (effectiveTemp === null || effectiveTemp <= 21)) {
    dressingLevel = 5;
    baseOutfit = 'windbreaker';
  }
  if (isSnow && dressingLevel < 7) {
    dressingLevel = 7;
    baseOutfit = 'puffer_jacket';
  }

  // 2. Scarf when cold, snowy, or cooling below 15°C
  const scarf =
    dressingLevel >= 6 ||
    isSnow ||
    (isCooling && effectiveTemp !== null && effectiveTemp <= 15) ||
    (isStrongWind && effectiveTemp !== null && effectiveTemp <= 14);

  // 3. Rain / storm gear: poncho+hood on windy rain or storm, umbrella on calm rain
  const rainPoncho = isStorm || (isRain && isStrongWind);
  let headwear: HeadwearId = 'none';
  let eyewear: EyewearId = 'none';
  let handheld: HandheldId = 'none';

  if (rainPoncho) {
    headwear = 'rain_hood';
  } else if (isRain) {
    handheld = 'umbrella';
  } else if (isSnow || dressingLevel === 7) {
    headwear = 'beanie';
  } else if (
    isDay !== false &&
    (mood === 'sunny_day' || (uv !== null && uv >= 5)) &&
    ((uv !== null && uv >= 5) || (effectiveTemp !== null && effectiveTemp >= 28))
  ) {
    headwear = 'sun_hat';
    if ((uv !== null && uv >= 6) || (effectiveTemp !== null && effectiveTemp >= 30)) {
      eyewear = 'sunglasses';
    }
  }

  // Handheld paper fan on hot calm dry days
  if (handheld === 'none' && !isRain && !isStorm && !isSnow && !isStrongWind && effectiveTemp !== null && effectiveTemp >= 30) {
    handheld = 'paper_fan';
  }

  // 4. Air quality mask grounded in China GB HJ 633-2026
  let mask: MaskId = 'none';
  if ((aqi !== null && aqi >= 151) || (pm25 !== null && pm25 > 115)) {
    mask = 'n95';
  } else if ((aqi !== null && aqi >= 101) || (pm25 !== null && pm25 > 60)) {
    mask = 'surgical';
  }

  // 5. Scene backdrop
  const backdrop = resolveBackdrop(mood, isDay);

  // 6. Concise outfit summary tags (max 3 tags to keep UI clean)
  const outfitTags: string[] = [];
  if (rainPoncho) {
    outfitTags.push('小黄雨衣');
  } else {
    outfitTags.push(OUTFIT_LABELS[baseOutfit]);
  }
  if (handheld === 'umbrella') outfitTags.push('带小伞');
  else if (headwear === 'sun_hat') outfitTags.push(eyewear === 'sunglasses' ? '遮阳帽·墨镜' : '遮阳帽');
  else if (headwear === 'beanie') outfitTags.push('毛线帽');
  else if (scarf && !rainPoncho) outfitTags.push('围巾');
  else if (handheld === 'paper_fan') outfitTags.push('小折扇');

  if (mask === 'n95') outfitTags.push('N95 口罩');
  else if (mask === 'surgical') outfitTags.push('日用口罩');

  return {
    dressingLevel,
    baseOutfit,
    scarf,
    rainPoncho,
    headwear,
    eyewear,
    mask,
    handheld,
    backdrop,
    outfitTags: outfitTags.slice(0, 3),
  };
}
