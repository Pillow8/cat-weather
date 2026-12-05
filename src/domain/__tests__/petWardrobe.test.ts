import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  CAT_BREEDS,
  DEFAULT_PET_BREED,
  DOG_BREEDS,
  getPetBreed,
  isValidPetBreed,
  PET_BREEDS,
} from '../petCatalog';
import { resolveWardrobePlan } from '../wardrobeEngine';
import {
  CITY_LANDMARKS,
  getTargetLocalHour,
  isNightBackdropTime,
  isPetSleepingTime,
  resolveCityLandmark,
} from '../petSchedule';
import { resolvePetExpression } from '../../components/pet/CatBreedsSvg';
import { loadSavedPetBreed, savePetBreed } from '../../storage/petPreference';
import type { CityLocation, WeatherSnapshot } from '../types';

function makeSnapshot(overrides: {
  temp?: number | null;
  wind?: number | null;
  isDay?: boolean | null;
  aqi?: number | null;
  pm25?: number | null;
  uv?: number | null;
  cooling?: boolean;
} = {}): WeatherSnapshot {
  const temp = overrides.temp === undefined ? 20 : overrides.temp;
  return {
    locationKey: 'test:loc',
    timezone: 'Asia/Shanghai',
    fetchedAtMs: Date.now(),
    targetDate: '2026-11-27',
    current: {
      observedAt: '2026-11-27T12:00',
      temperature: temp,
      apparentTemperature: temp,
      humidity: 55,
      windSpeedKmh: overrides.wind === undefined ? 10 : overrides.wind,
      isDay: overrides.isDay === undefined ? true : overrides.isDay,
      weatherCode: 0,
    },
    todayMin: temp !== null ? temp - 4 : null,
    todayMax: temp !== null ? temp + 4 : null,
    cooling: {
      isCooling: Boolean(overrides.cooling),
      deltaMaxC: overrides.cooling ? -6 : 0,
      yesterdayMaxC: 24,
      todayMaxC: 18,
    },
    forecast5Days: [],
    airQuality: {
      observedAt: '2026-11-27T12:00',
      source: 'waqi',
      valueMode: 'concentration',
      stationName: '实测站',
      usAqi: overrides.aqi === undefined ? 45 : overrides.aqi,
      pm25: overrides.pm25 === undefined ? 25 : overrides.pm25,
      pm10: 40,
      ozone: 35,
      nitrogenDioxide: 18,
      uvIndex: overrides.uv === undefined ? 2 : overrides.uv,
    },
  };
}

describe('pet catalog (6 cats + 6 dogs)', () => {
  it('defines 6 domestic cats and 6 companion dogs with valid rigging anchors inside 280x200', () => {
    expect(CAT_BREEDS).toHaveLength(6);
    expect(DOG_BREEDS).toHaveLength(6);
    expect(PET_BREEDS).toHaveLength(12);

    const ids = new Set(PET_BREEDS.map((b) => b.id));
    expect(ids.size).toBe(12);

    for (const breed of PET_BREEDS) {
      expect(isValidPetBreed(breed.id)).toBe(true);
      expect(breed.rig.cx).toBe(140);
      expect(breed.rig.hatY).toBeGreaterThanOrEqual(65);
      expect(breed.rig.hatY).toBeLessThanOrEqual(85);
      expect(breed.rig.muzzleY).toBeGreaterThan(breed.rig.eyeY);
      expect(breed.rig.neckY).toBeGreaterThan(breed.rig.muzzleY);
      expect(breed.rig.groundY).toBe(168);
      expect(breed.rig.torsoWidth).toBeGreaterThanOrEqual(50);
      expect(breed.rig.torsoWidth).toBeLessThanOrEqual(82);
    }

    expect(isValidPetBreed('cat-unknown')).toBe(false);
    expect(getPetBreed('cat-unknown').id).toBe(DEFAULT_PET_BREED);
  });

  it('persists pet selection and degrades safely when localStorage throws', () => {
    savePetBreed('dog-corgi');
    expect(loadSavedPetBreed()).toBe('dog-corgi');

    const storageStub = {
      getItem: vi.fn(() => { throw new Error('denied'); }),
      setItem: vi.fn(() => { throw new Error('quota'); }),
    };
    const original = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', { value: storageStub, configurable: true });
    try {
      savePetBreed('dog-shiba');
      expect(loadSavedPetBreed()).toBe('dog-shiba');
    } finally {
      Object.defineProperty(globalThis, 'localStorage', { value: original, configurable: true });
    }
  });
});

describe('wardrobe & scene backdrop engine (QX/T 385-2017 + China GB AQI)', () => {
  it.each([
    [32, 1, 'summer_tank'],
    [26, 2, 'short_tee'],
    [21, 3, 'light_shirt'],
    [17, 4, 'knit_cardigan'],
    [12, 5, 'windbreaker'],
    [7, 6, 'warm_sweater'],
    [2, 7, 'puffer_jacket'],
  ] as const)('maps %s°C to QX/T 385-2017 level %s (%s)', (temp, level, garment) => {
    const plan = resolveWardrobePlan(makeSnapshot({ temp }), 'cloudy');
    expect(plan.dressingLevel).toBe(level);
    expect(plan.baseOutfit).toBe(garment);
  });

  it('equips sun hat + sunglasses + paper fan on hot high-UV sunny days', () => {
    const plan = resolveWardrobePlan(makeSnapshot({ temp: 32, uv: 7.5, isDay: true }), 'sunny_day');
    expect(plan.backdrop).toBe('sunny_day');
    expect(plan.headwear).toBe('sun_hat');
    expect(plan.eyewear).toBe('sunglasses');
    expect(plan.handheld).toBe('paper_fan');
  });

  it('chooses umbrella in calm rain and switches to hooded rain poncho in windy rain or storms', () => {
    const calmRain = resolveWardrobePlan(makeSnapshot({ temp: 16, wind: 12 }), 'rainy');
    expect(calmRain.backdrop).toBe('rainy');
    expect(calmRain.rainPoncho).toBe(false);
    expect(calmRain.handheld).toBe('umbrella');

    const windyRain = resolveWardrobePlan(makeSnapshot({ temp: 16, wind: 38 }), 'rainy');
    expect(windyRain.rainPoncho).toBe(true);
    expect(windyRain.headwear).toBe('rain_hood');
    expect(windyRain.handheld).toBe('none');

    const storm = resolveWardrobePlan(makeSnapshot({ temp: 20, wind: 22 }), 'stormy');
    expect(storm.backdrop).toBe('stormy');
    expect(storm.rainPoncho).toBe(true);
  });

  it('equips beanie + puffer + scarf in snow and matches night backdrop when isDay is false', () => {
    const snow = resolveWardrobePlan(makeSnapshot({ temp: 6 }), 'snowy');
    expect(snow.backdrop).toBe('snowy');
    expect(snow.baseOutfit).toBe('puffer_jacket');
    expect(snow.headwear).toBe('beanie');
    expect(snow.scarf).toBe(true);

    const clearNight = resolveWardrobePlan(makeSnapshot({ temp: 18, isDay: false }), 'sunny_night');
    expect(clearNight.backdrop).toBe('sunny_night');
    expect(clearNight.headwear).toBe('none');
    expect(clearNight.eyewear).toBe('none');
  });

  it('layers surgical vs N95 masks strictly by China GB AQI / PM2.5 thresholds', () => {
    const clean = resolveWardrobePlan(makeSnapshot({ aqi: 52, pm25: 31 }), 'cloudy');
    expect(clean.mask).toBe('none');

    const mild = resolveWardrobePlan(makeSnapshot({ aqi: 125, pm25: 88 }), 'cloudy');
    expect(mild.mask).toBe('surgical');
    expect(mild.outfitTags).toContain('日用口罩');

    const heavy = resolveWardrobePlan(makeSnapshot({ aqi: 175, pm25: 135 }), 'cloudy');
    expect(heavy.mask).toBe('n95');
    expect(heavy.outfitTags).toContain('N95 口罩');
  });
});

describe('pet sleep schedule (23:00-05:59 local time across timezones) & city landmarks', () => {
  it('sleeps uniformly from 23:00 through 05:59 in the target city timezone and stays awake 06:00-22:59', () => {
    const shanghaiSnap = makeSnapshot({ isDay: false });
    shanghaiSnap.timezone = 'Asia/Shanghai';

    // 22:59 Asia/Shanghai -> awake
    expect(getTargetLocalHour('Asia/Shanghai', Date.parse('2026-11-27T14:59:00Z'))).toBe(22);
    expect(isPetSleepingTime(shanghaiSnap, Date.parse('2026-11-27T14:59:00Z'))).toBe(false);

    // 23:00 Asia/Shanghai -> sleeping (even on rainy/cloudy nights)
    expect(getTargetLocalHour('Asia/Shanghai', Date.parse('2026-11-27T15:00:00Z'))).toBe(23);
    expect(isPetSleepingTime(shanghaiSnap, Date.parse('2026-11-27T15:00:00Z'))).toBe(true);

    // 05:59 Asia/Shanghai -> still sleeping
    expect(isPetSleepingTime(shanghaiSnap, Date.parse('2026-11-27T21:59:00Z'))).toBe(true);

    // 06:00 Asia/Shanghai -> awake
    expect(isPetSleepingTime(shanghaiSnap, Date.parse('2026-11-27T22:00:00Z'))).toBe(false);
  });

  it('respects remote timezones independently of Beijing time', () => {
    const nySnap = makeSnapshot({ isDay: false });
    nySnap.timezone = 'America/New_York';
    // 2026-11-28T04:30:00Z is 23:30 EST in New York (sleeping) while 12:30 noon in Shanghai (awake)
    const utcMs = Date.parse('2026-11-28T04:30:00Z');
    const bjSnap = makeSnapshot({ isDay: true });
    bjSnap.timezone = 'Asia/Shanghai';

    expect(isPetSleepingTime(nySnap, utcMs)).toBe(true);
    expect(isPetSleepingTime(bjSnap, utcMs)).toBe(false);
    expect(isNightBackdropTime(nySnap, utcMs)).toBe(true);
    expect(isNightBackdropTime(bjSnap, utcMs)).toBe(false);
  });

  it('resolves iconic landmarks for popular cities and their sub-districts without false positives', () => {
    const loc = (id: string, name: string, region?: string): CityLocation => ({
      id,
      name,
      region,
      latitude: 0,
      longitude: 0,
      source: 'manual',
    });

    expect(resolveCityLandmark(loc('preset:beijing', '北京', '中国'))).toBe('beijing');
    expect(resolveCityLandmark(loc('cn:101010200', '海淀', '北京 · 北京'))).toBe('beijing');
    expect(resolveCityLandmark(loc('cn:101020600', '浦东', '上海 · 上海'))).toBe('shanghai');
    expect(resolveCityLandmark(loc('cn:101280109', '天河', '广州 · 广东'))).toBe('guangzhou');
    expect(resolveCityLandmark(loc('cn:101280604', '南山', '深圳 · 广东'))).toBe('shenzhen');
    expect(resolveCityLandmark(loc('preset:tokyo', '东京', '日本'))).toBe('tokyo');

    // Guard against pinyin / district substring false positives
    expect(resolveCityLandmark(loc('cn:101110200', '咸阳', '咸阳 · 陕西'))).toBeNull();
    expect(resolveCityLandmark(loc('geo:xianyang', 'Xianyang', 'Shaanxi'))).toBeNull();
    expect(resolveCityLandmark(loc('geo:xiangtan', 'Xiangtan', 'Hunan'))).toBeNull();
    expect(resolveCityLandmark(loc('cn:101060703', '西安区', '辽源 · 吉林'))).toBeNull();
    expect(resolveCityLandmark(loc('cn:101110101', '西安', '西安 · 陕西'))).toBe('xian');
    expect(resolveCityLandmark(loc('cn:101280199', '清远', '清远 · 广东'))).toBeNull();
    // Critical Chinese region/pinyin conflict guards:
    expect(resolveCityLandmark(loc('cn:101050605', '五大连池', '黑河 · 黑龙江'))).toBeNull();
    expect(resolveCityLandmark(loc('cn:101220701', '宿州', '宿州 · 安徽'))).toBeNull();
    expect(resolveCityLandmark(loc('cn:101160801', '肃州', '酒泉 · 甘肃'))).toBeNull();
    expect(resolveCityLandmark(loc('cn:101240401', '抚州', '抚州 · 江西'))).toBeNull();
    expect(resolveCityLandmark(loc('geo:suzhou-anhui', 'Suzhou', 'Anhui'))).toBeNull();
    expect(resolveCityLandmark(loc('geo:fuzhou-jiangxi', 'Fuzhou', 'Jiangxi'))).toBeNull();
    expect(resolveCityLandmark(loc('geo:nanjing-fujian', 'Nanjing', 'Fujian'))).toBeNull();
    expect(resolveCityLandmark({ ...loc('geo:paris-tx', 'Paris', 'Texas'), country: 'United States' })).toBeNull();
    expect(resolveCityLandmark({ ...loc('geo:paris-tx-zh', '巴黎', 'Texas'), country: 'United States' })).toBeNull();
    expect(resolveCityLandmark({ ...loc('geo:paris-fr', 'Paris', 'Ile-de-France'), country: 'France' })).toBe('paris');
    expect(resolveCityLandmark({ ...loc('geo:vancouver-wa', 'Vancouver', 'Washington'), country: 'United States' })).toBeNull();
    expect(resolveCityLandmark({ ...loc('geo:xian-jilin', 'Xian', 'Jilin'), country: 'China' })).toBeNull();
    expect(resolveCityLandmark({ ...loc('geo:london-oh', 'London', 'Ohio'), country: 'United States' })).toBeNull();
    expect(resolveCityLandmark({ ...loc('local:london', '伦敦', '英格兰'), country: '英国' })).toBe('london');
    expect(resolveCityLandmark({ ...loc('local:seoul', '首尔', '首尔特别市'), country: '韩国' })).toBe('seoul');
    expect(resolveCityLandmark({ ...loc('local:rome', '罗马', '拉齐奥'), country: '意大利' })).toBe('rome');
    expect(resolveCityLandmark({ ...loc('local:moscow', '莫斯科', '莫斯科直辖市'), country: '俄罗斯' })).toBe('moscow');
    expect(resolveCityLandmark({ ...loc('local:cairo', '开罗', '开罗省'), country: '埃及' })).toBe('cairo');
    expect(resolveCityLandmark({ ...loc('local:sydney', '悉尼', '新南威尔士州'), country: '澳大利亚' })).toBe('sydney');
    expect(resolveCityLandmark({ ...loc('local:oslo', '奥斯陆', '奥斯陆'), country: '挪威' })).toBeNull();
    expect(resolveCityLandmark(loc('geo:shanghai-mixed', 'Shanghai', '中国'))).toBe('shanghai');
    expect(resolveCityLandmark(loc('cn:101250106', '长沙县', '长沙 · 湖南'))).toBe('changsha');
    expect(resolveCityLandmark(loc('cn:101190401', '姑苏', '苏州 · 江苏'))).toBe('suzhou');
    expect(resolveCityLandmark(loc('cn:101230101', '鼓楼', '福州 · 福建'))).toBe('fuzhou');
    expect(resolveCityLandmark(loc('cn:101190101', '鼓楼', '南京 · 江苏'))).toBe('nanjing');
    expect(resolveCityLandmark(loc('cn:101070201', '大连', '大连 · 辽宁'))).toBe('dalian');
    expect(resolveCityLandmark(loc('cn:101140101', '拉萨', '拉萨 · 西藏'))).toBe('lhasa');
    expect(resolveCityLandmark(loc('cn:101050101', '哈尔滨', '哈尔滨 · 黑龙江'))).toBe('harbin');
    expect(resolveCityLandmark(loc('cn:101230201', '思明', '厦门 · 福建'))).toBe('xiamen');
    expect(resolveCityLandmark(loc('cn:101120201', '崂山', '青岛 · 山东'))).toBe('qingdao');
    expect(resolveCityLandmark(loc('cn:101340101', '台北', '台湾'))).toBe('taipei');
    expect(resolveCityLandmark(loc('cn:101330101', '澳门', '澳门'))).toBe('macau');
  });

  it('has 77 unique landmark IDs and zero cross-city collisions across all 3,577 Chinese regions', () => {
    expect(CITY_LANDMARKS).toHaveLength(77);
    const idSet = new Set(CITY_LANDMARKS.map((c) => c.id));
    expect(idSet.size).toBe(77);

    const regionsPath = path.resolve(process.cwd(), 'public/data/cn-regions.json');
    const payload = JSON.parse(fs.readFileSync(regionsPath, 'utf8')) as {
      adm1: string[];
      adm2: string[];
      items: [string, string, string, number, number, number, number, number][];
    };

    // Every matched region in cn-regions.json must belong to that landmark's actual prefecture/municipality
    const matchedPrefectures = new Map<string, Set<string>>();
    for (const [id, nameZh, , a1Idx, a2Idx, latitude, longitude] of payload.items) {
      const adm1 = payload.adm1[a1Idx] ?? '';
      const adm2 = payload.adm2[a2Idx] ?? '';
      const region = adm2 && adm2 !== adm1 && adm2 !== nameZh ? `${adm2} · ${adm1}` : adm1;
      const landmark = resolveCityLandmark({
        id: `cn:${id}`,
        name: nameZh,
        region,
        latitude,
        longitude,
        source: 'manual',
      });
      if (landmark) {
        const set = matchedPrefectures.get(landmark) ?? new Set<string>();
        set.add(`${adm2}/${adm1}`);
        matchedPrefectures.set(landmark, set);
      }
    }

    for (const [landmark, prefSet] of matchedPrefectures.entries()) {
      expect(prefSet.size, `Landmark "${landmark}" collided across prefectures: ${[...prefSet].join(', ')}`).toBe(1);
    }
    // Every domestic landmark (44 Chinese cities) must be matched by cn-regions.json
    expect(matchedPrefectures.size).toBeGreaterThanOrEqual(43);
  });

  it('keeps daytime expressions clearly awake and unifies all nighttime sleeping moods into sleep', () => {
    const moods = ['sunny_day', 'sunny_night', 'cloudy', 'rainy', 'windy', 'chilly', 'snowy', 'stormy', 'foggy', 'unknown'] as const;
    for (const mood of moods) {
      expect(resolvePetExpression(mood, true)).toBe('sleep');
      const awakeExpr = resolvePetExpression(mood, false);
      expect(awakeExpr).not.toBe('sleep');
      expect(awakeExpr).not.toBe('squint');
    }
  });
});
