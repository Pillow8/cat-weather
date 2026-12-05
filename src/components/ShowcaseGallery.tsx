import { CAT_BREEDS, DOG_BREEDS, PET_BREEDS, type PetBreedId } from '../domain/petCatalog';
import { CITY_LANDMARKS, type CityLandmarkId } from '../domain/petSchedule';
import type { CatMood, WeatherSnapshot } from '../domain/types';
import { PetStage } from './pet/PetStage';

const DAY_MS = Date.parse('2026-11-27T06:00:00Z');   // 14:00 Asia/Shanghai (awake)
const SLEEP_MS = Date.parse('2026-11-26T15:30:00Z'); // 23:30 Asia/Shanghai (sleeping)

function makeMockSnapshot(opts: {
  temp: number;
  wind?: number;
  isDay?: boolean;
  aqi?: number;
  pm25?: number;
  uv?: number;
  cooling?: boolean;
}): WeatherSnapshot {
  return {
    locationKey: 'preview',
    timezone: 'Asia/Shanghai',
    fetchedAtMs: DAY_MS,
    targetDate: '2026-11-27',
    current: {
      observedAt: opts.isDay === false ? '2026-11-26T23:30' : '2026-11-27T14:00',
      temperature: opts.temp,
      apparentTemperature: opts.temp,
      humidity: 55,
      windSpeedKmh: opts.wind ?? 10,
      isDay: opts.isDay ?? true,
      weatherCode: 0,
    },
    todayMin: opts.temp - 4,
    todayMax: opts.temp + 3,
    cooling: {
      isCooling: Boolean(opts.cooling),
      deltaMaxC: opts.cooling ? -6 : 0,
      yesterdayMaxC: opts.temp + 9,
      todayMaxC: opts.temp + 3,
    },
    forecast5Days: [],
    airQuality: {
      observedAt: '2026-11-27T14:00',
      source: 'waqi',
      valueMode: 'concentration',
      stationName: '实测站',
      usAqi: opts.aqi ?? 42,
      pm25: opts.pm25 ?? 22,
      pm10: 36,
      ozone: 45,
      nitrogenDioxide: 20,
      uvIndex: opts.uv ?? 2,
    },
  };
}

interface ScenarioCard {
  title: string;
  breedId: PetBreedId;
  mood: CatMood;
  snapshot: WeatherSnapshot;
  landmark?: CityLandmarkId;
  nowMs?: number;
}

const LANDMARK_SCENARIOS: ScenarioCard[] = [
  { title: '北京 · 故宫剪影（晴昼 16°C · 布偶）', breedId: 'cat-ragdoll', mood: 'sunny_day', snapshot: makeMockSnapshot({ temp: 16 }), landmark: 'beijing', nowMs: DAY_MS },
  { title: '上海 · 东方明珠与外滩（23:30 睡颜 · 暹罗）', breedId: 'cat-siamese', mood: 'cloudy', snapshot: makeMockSnapshot({ temp: 11, isDay: false }), landmark: 'shanghai', nowMs: SLEEP_MS },
  { title: '广州 · 广州塔小蛮腰（23:30 雨夜安睡 · 柴犬）', breedId: 'dog-shiba', mood: 'rainy', snapshot: makeMockSnapshot({ temp: 18, isDay: false }), landmark: 'guangzhou', nowMs: SLEEP_MS },
  { title: '深圳 · 春笋与平安大厦（晴昼 26°C · 柯基）', breedId: 'dog-corgi', mood: 'sunny_day', snapshot: makeMockSnapshot({ temp: 26 }), landmark: 'shenzhen', nowMs: DAY_MS },
];

const SCENARIOS: ScenarioCard[] = [
  { title: '炎热晴天 32°C · 强紫外线 (大橘)', breedId: 'cat-orange', mood: 'sunny_day', snapshot: makeMockSnapshot({ temp: 32, uv: 7.5 }), nowMs: DAY_MS },
  { title: '23:30 晴夜安睡 25°C · 短袖夜空 (布偶)', breedId: 'cat-ragdoll', mood: 'sunny_night', snapshot: makeMockSnapshot({ temp: 25, isDay: false }), nowMs: SLEEP_MS },
  { title: '舒适多云 17°C · 针织开衫 (英短)', breedId: 'cat-british', mood: 'cloudy', snapshot: makeMockSnapshot({ temp: 17 }), nowMs: DAY_MS },
  { title: '微雨 13°C · 细线小伞+防风衣 (柴犬)', breedId: 'dog-shiba', mood: 'rainy', snapshot: makeMockSnapshot({ temp: 13, wind: 14 }), nowMs: DAY_MS },
  { title: '风雨交加 12°C · 连帽雨衣 (柯基)', breedId: 'dog-corgi', mood: 'rainy', snapshot: makeMockSnapshot({ temp: 12, wind: 42 }), nowMs: DAY_MS },
  { title: '下雪严寒 -2°C · 羽绒服+毛线帽 (哈士奇)', breedId: 'dog-husky', mood: 'snowy', snapshot: makeMockSnapshot({ temp: -2 }), nowMs: DAY_MS },
  { title: '大风降温 8°C · 厚毛衣+飘动围巾 (金毛)', breedId: 'dog-golden', mood: 'windy', snapshot: makeMockSnapshot({ temp: 8, wind: 38, cooling: true }), nowMs: DAY_MS },
  { title: '轻度污染 AQI 125 · 日用口罩 (泰迪)', breedId: 'dog-poodle', mood: 'foggy', snapshot: makeMockSnapshot({ temp: 16, aqi: 125, pm25: 88 }), nowMs: DAY_MS },
  { title: '重度污染 AQI 185 · N95 口罩 (比熊)', breedId: 'dog-bichon', mood: 'cloudy', snapshot: makeMockSnapshot({ temp: 11, aqi: 185, pm25: 138 }), nowMs: DAY_MS },
  { title: '雷暴 20°C · 屋檐庇护+连帽雨衣 (暹罗)', breedId: 'cat-siamese', mood: 'stormy', snapshot: makeMockSnapshot({ temp: 20, wind: 36 }), nowMs: DAY_MS },
];

/** Visual verification showcase accessible via ?preview=showcase */
export function ShowcaseGallery() {
  const mildSnapshot = makeMockSnapshot({ temp: 21 });
  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '20px 16px 40px' }}>
      <h1 style={{ fontSize: 20, margin: '0 0 12px' }}>热门城市地标 + 23:00 统一安睡核查（彩色简化插画）</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14, marginBottom: 28 }}>
        {LANDMARK_SCENARIOS.map((sc) => (
          <div key={sc.title} style={{ background: '#F3ECE2', borderRadius: 18, padding: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, color: '#2F2A26', textAlign: 'center' }}>{sc.title}</div>
            <PetStage breedId={sc.breedId} mood={sc.mood} snapshot={sc.snapshot} landmarkOverride={sc.landmark} nowMs={sc.nowMs} showOutfitSummary />
          </div>
        ))}
      </div>

      <h1 style={{ fontSize: 20, margin: '0 0 12px' }}>全量 {CITY_LANDMARKS.length} 城中国省会、一二线与全球首都彩色地标总览（零重复）</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 12, marginBottom: 28 }}>
        {CITY_LANDMARKS.map((item, idx) => {
          const breed = PET_BREEDS[idx % PET_BREEDS.length];
          const isNightSample = idx % 5 === 4;
          const snap = makeMockSnapshot({ temp: isNightSample ? 14 : 21, isDay: !isNightSample });
          return (
            <div key={item.id} style={{ background: '#F3ECE2', borderRadius: 16, padding: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: '#2F2A26', textAlign: 'center' }}>
                {item.cityName} · {item.landmarkLabel}
              </div>
              <PetStage
                breedId={breed.id}
                mood={isNightSample ? 'sunny_night' : 'sunny_day'}
                snapshot={snap}
                landmarkOverride={item.id}
                nowMs={isNightSample ? SLEEP_MS : DAY_MS}
                showOutfitSummary={false}
              />
            </div>
          );
        })}
      </div>

      <h1 style={{ fontSize: 20, margin: '0 0 12px' }}>6 大猫咪品种辨识核查（治愈系大眼）</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14, marginBottom: 28 }}>
        {CAT_BREEDS.map((b) => (
          <div key={b.id} style={{ background: '#F3ECE2', borderRadius: 18, padding: 12 }}>
            <PetStage breedId={b.id} mood="cloudy" snapshot={mildSnapshot} nowMs={DAY_MS} showOutfitSummary />
            <p style={{ margin: '6px 0 0', fontSize: 12, color: '#7A7067', textAlign: 'center' }}>{b.traitSummary}</p>
          </div>
        ))}
      </div>

      <h1 style={{ fontSize: 20, margin: '0 0 12px' }}>6 大狗狗品种辨识核查（治愈系大眼）</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14, marginBottom: 28 }}>
        {DOG_BREEDS.map((b) => (
          <div key={b.id} style={{ background: '#F3ECE2', borderRadius: 18, padding: 12 }}>
            <PetStage breedId={b.id} mood="cloudy" snapshot={mildSnapshot} nowMs={DAY_MS} showOutfitSummary />
            <p style={{ margin: '6px 0 0', fontSize: 12, color: '#7A7067', textAlign: 'center' }}>{b.traitSummary}</p>
          </div>
        ))}
      </div>

      <h1 style={{ fontSize: 20, margin: '0 0 12px' }}>天气背景 × 温度衣着 × 空气质量口罩 场景矩阵</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
        {SCENARIOS.map((sc) => (
          <div key={sc.title} style={{ background: '#F3ECE2', borderRadius: 18, padding: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, color: '#2F2A26', textAlign: 'center' }}>{sc.title}</div>
            <PetStage breedId={sc.breedId} mood={sc.mood} snapshot={sc.snapshot} nowMs={sc.nowMs} showOutfitSummary />
          </div>
        ))}
      </div>
    </div>
  );
}
