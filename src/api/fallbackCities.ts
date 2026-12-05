import type { CityLocation } from '../domain/types';
import { normalizeCityName } from '../domain/weatherValues';
import { CHINA_CITY_ROWS } from './chinaCities';
import { WORLD_CITY_ROWS } from './worldCities';

const POPULAR_IDS = [
  'local:beijing',
  'local:shanghai',
  'local:guangzhou',
  'local:shenzhen',
  'local:hangzhou',
  'local:chengdu',
  'local:chongqing',
  'local:wuhan',
  'local:nanjing',
  'local:xian',
  'local:suzhou',
  'local:hong-kong',
  'local:tokyo',
  'local:new-york',
];

const chinaCities: CityLocation[] = CHINA_CITY_ROWS.map(
  ([id, name, region, latitude, longitude, ...aliases]) => {
    const baseSlug = id.replace(/-(zj|js|ah|jx|sn|ln|hlj|gx|yn|qh|city)$/, '').replaceAll('-', ' ');
    const autoAliases = [name, `${name}市`, baseSlug, ...aliases];
    return {
      id: `local:${id}`,
      name,
      region,
      country: '中国',
      latitude,
      longitude,
      source: 'manual',
      aliases: [...new Set(autoAliases.filter(Boolean))],
    };
  },
);

const globalCities: CityLocation[] = WORLD_CITY_ROWS.map(
  ([id, name, traditional, region, latitude, longitude, country, ...aliases]) => ({
    id: `local:${id}`,
    name,
    region,
    country,
    latitude,
    longitude,
    source: 'manual',
    aliases: [...new Set([name, traditional, `${name}市`, `${traditional}市`, id.replaceAll('-', ' '), ...aliases])],
  }),
);

export const BUILTIN_CITIES: CityLocation[] = [...chinaCities, ...globalCities];

const byId = new Map(BUILTIN_CITIES.map((city) => [city.id, city]));

export const POPULAR_CITIES: CityLocation[] = POPULAR_IDS
  .map((id) => byId.get(id))
  .filter((city): city is CityLocation => city !== undefined);

export function searchLocalCities(query: string, limit = 10): CityLocation[] {
  const needle = normalizeCityName(query);
  if (!needle || limit <= 0) return [];

  const nameMatches: Array<{ city: CityLocation; rank: number; order: number }> = [];
  const regionMatches: Array<{ city: CityLocation; order: number }> = [];

  BUILTIN_CITIES.forEach((city, order) => {
    const names = [city.name, ...(city.aliases ?? [])].map(normalizeCityName);
    const regionNorm = city.region ? normalizeCityName(city.region) : '';

    if (names.includes(needle)) {
      nameMatches.push({ city, rank: 0, order });
    } else if (names.some((name) => name.startsWith(needle))) {
      nameMatches.push({ city, rank: 1, order });
    } else if (names.some((name) => name.includes(needle))) {
      nameMatches.push({ city, rank: 2, order });
    } else if (regionNorm && (regionNorm === needle || (needle.length >= 2 && regionNorm.startsWith(needle)))) {
      regionMatches.push({ city, order });
    }
  });

  if (nameMatches.length > 0) {
    return nameMatches
      .sort((a, b) => a.rank - b.rank || a.order - b.order)
      .slice(0, limit)
      .map(({ city }) => city);
  }

  return regionMatches
    .sort((a, b) => a.order - b.order)
    .slice(0, limit)
    .map(({ city }) => city);
}
