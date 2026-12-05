import type { CityLocation } from '../domain/types';
import { normalizeCityName } from '../domain/weatherValues';
import { assertNotAborted } from './request';

type RawRegionItem = [
  id: string,
  nameZh: string,
  nameEn: string,
  adm1Idx: number,
  adm2Idx: number,
  lat: number,
  lon: number,
  level: 1 | 2,
];

export interface ChinaRegionsPayload {
  v: number;
  adm1: string[];
  adm2: string[];
  items: RawRegionItem[];
}

export interface ChinaRegionSearchResult {
  items: CityLocation[];
  /** True when the user typed a Chinese province/autonomous-region name (e.g. 黑龙江, 云南). */
  isProvinceQuery: boolean;
  /** True when an exact city/county name matched inside the authoritative China regions dataset. */
  hasExactNameMatch: boolean;
}

/**
 * Pure provinces and autonomous regions (excluding the 4 direct-controlled municipalities
 * and HK/Macau which are themselves city-level search targets).
 */
const CHINA_PROVINCE_NAMES = new Set([
  '河北', '山西', '内蒙古', '辽宁', '吉林', '黑龙江',
  '江苏', '浙江', '安徽', '福建', '江西', '山东',
  '河南', '湖北', '湖南', '广东', '广西', '海南',
  '四川', '贵州', '云南', '西藏', '陕西', '甘肃',
  '青海', '宁夏', '新疆', '台湾',
]);

let cachedPayload: ChinaRegionsPayload | null = null;
let loadingPromise: Promise<ChinaRegionsPayload | null> | null = null;

function stripProvinceSuffix(raw: string): string {
  return raw
    .trim()
    .replace(/(?:省|壮族自治区|回族自治区|维吾尔自治区|自治区)$/, '');
}

export function isChinaProvinceName(query: string): string | null {
  const cleaned = stripProvinceSuffix(query);
  if (!cleaned) return null;
  // "吉林" can mean either the province or Jilin City, so only treat "吉林省" explicitly as province-only.
  if (cleaned === '吉林' && !query.trim().endsWith('省')) {
    return null;
  }
  return CHINA_PROVINCE_NAMES.has(cleaned) ? cleaned : null;
}

export function setChinaRegionsForTests(payload: ChinaRegionsPayload | null): void {
  cachedPayload = payload;
  loadingPromise = null;
}

export async function loadChinaRegions(signal?: AbortSignal): Promise<ChinaRegionsPayload | null> {
  if (cachedPayload) return cachedPayload;
  if (typeof globalThis.fetch !== 'function') return null;

  // In non-browser test runners without a real origin, avoid invalid relative fetch URLs.
  const hasBrowserOrigin =
    typeof globalThis.location !== 'undefined' &&
    typeof globalThis.location.origin === 'string' &&
    /^https?:\/\//.test(globalThis.location.origin);
  if (!hasBrowserOrigin) return null;

  if (!loadingPromise) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3_000);
    loadingPromise = globalThis
      .fetch('/data/cn-regions.json', { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<ChinaRegionsPayload>) : null))
      .then((data) => {
        if (data && Array.isArray(data.adm1) && Array.isArray(data.adm2) && Array.isArray(data.items)) {
          cachedPayload = data;
          return data;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        clearTimeout(timer);
        if (!cachedPayload) loadingPromise = null;
      });
  }

  const result = await loadingPromise;
  assertNotAborted(signal);
  return result;
}

function toCityLocation(payload: ChinaRegionsPayload, row: RawRegionItem): CityLocation {
  const [id, nameZh, nameEn, a1Idx, a2Idx, latitude, longitude] = row;
  const adm1 = payload.adm1[a1Idx] ?? '';
  const adm2 = payload.adm2[a2Idx] ?? '';

  let region = adm1;
  if (adm2 && adm2 !== adm1 && adm2 !== nameZh) {
    region = `${adm2} · ${adm1}`;
  }

  return {
    id: `cn:${id}`,
    name: nameZh,
    region,
    country: '中国',
    latitude,
    longitude,
    source: 'manual',
    aliases: [nameZh, nameEn],
  };
}

export async function searchChinaRegions(
  query: string,
  options: { limit?: number; signal?: AbortSignal } = {},
): Promise<ChinaRegionSearchResult> {
  const limit = options.limit ?? 16;
  const trimmed = query.trim();
  const province = isChinaProvinceName(trimmed);

  const payload = await loadChinaRegions(options.signal);
  if (!payload || !trimmed) {
    return { items: [], isProvinceQuery: Boolean(province), hasExactNameMatch: false };
  }

  // 1. Explicit province query (e.g. "黑龙江", "云南", "广东省") -> return prefecture cities in that province only.
  if (province) {
    const provIdx = payload.adm1.indexOf(province);
    if (provIdx === -1) {
      return { items: [], isProvinceQuery: true, hasExactNameMatch: false };
    }
    const allInProvince = payload.items.filter((row) => row[3] === provIdx);
    const mainCities = allInProvince.filter((row) => row[7] === 1);
    const selected = mainCities.length >= 6
      ? mainCities.slice(0, limit)
      : allInProvince.sort((a, b) => a[7] - b[7]).slice(0, limit);
    const matches = selected.map((row) => toCityLocation(payload, row));
    return { items: matches, isProvinceQuery: true, hasExactNameMatch: false };
  }

  // 2. Multi-token query like "吉林 农安" or "浙江 苍南" or "杭州 桐庐"
  const tokens = trimmed.split(/\s+/).filter(Boolean).map(normalizeCityName).filter(Boolean);
  if (tokens.length >= 2) {
    const scored: Array<{ row: RawRegionItem; score: number }> = [];
    for (const row of payload.items) {
      const nameNorm = normalizeCityName(row[1]);
      const enNorm = row[2];
      const adm1Norm = normalizeCityName(payload.adm1[row[3]] ?? '');
      const adm2Norm = normalizeCityName(payload.adm2[row[4]] ?? '');
      const fields = [nameNorm, enNorm, adm1Norm, adm2Norm];
      const allMatched = tokens.every((tok) => fields.some((f) => f && f.includes(tok)));
      if (!allMatched) continue;
      const lastTok = tokens[tokens.length - 1];
      const exactLeaf = nameNorm === lastTok || enNorm === lastTok;
      scored.push({ row, score: (exactLeaf ? 0 : 10) + row[7] });
    }
    scored.sort((a, b) => a.score - b.score);
    return {
      items: scored.slice(0, limit).map((s) => toCityLocation(payload, s.row)),
      isProvinceQuery: false,
      hasExactNameMatch: scored.some((s) => s.score < 10),
    };
  }

  // 3. Single-term search across all 3,577 Chinese cities, counties & districts
  const needle = normalizeCityName(trimmed);
  if (!needle) {
    return { items: [], isProvinceQuery: false, hasExactNameMatch: false };
  }

  const scored: Array<{ row: RawRegionItem; rank: number; order: number }> = [];
  let hasExactNameMatch = false;

  payload.items.forEach((row, order) => {
    const nameNorm = normalizeCityName(row[1]);
    const enNorm = row[2];
    const adm2Norm = normalizeCityName(payload.adm2[row[4]] ?? '');
    const level = row[7]; // 1 = prefecture/municipality city, 2 = county/district

    if (nameNorm === needle || enNorm === needle) {
      hasExactNameMatch = true;
      scored.push({ row, rank: level === 1 ? 0 : 1, order });
    } else if (adm2Norm === needle && level === 2) {
      // Sub-counties/districts under a searched prefecture city (e.g. 长春 -> 农安/德惠/榆树/宽城)
      scored.push({ row, rank: 2, order });
    } else if (nameNorm.startsWith(needle) || (needle.length >= 3 && enNorm.startsWith(needle))) {
      scored.push({ row, rank: level === 1 ? 3 : 4, order });
    } else if (needle.length >= 2 && nameNorm.includes(needle)) {
      scored.push({ row, rank: level === 1 ? 5 : 6, order });
    }
  });

  scored.sort((a, b) => a.rank - b.rank || a.order - b.order);
  return {
    items: scored.slice(0, limit).map((s) => toCityLocation(payload, s.row)),
    isProvinceQuery: false,
    hasExactNameMatch,
  };
}
