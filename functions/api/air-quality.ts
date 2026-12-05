import {
  computeChinaAqi,
  usAqiToCoMgm3,
  usAqiToNo2Ugm3,
  usAqiToOzoneUgm3,
  usAqiToPm10Ugm3,
  usAqiToPm25Ugm3,
  usAqiToSo2Ugm3,
} from '../../src/domain/airQualityScale';

interface Env {
  WAQI_TOKEN?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const MAX_STATION_DISTANCE_KM = 120;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function finiteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function nonNeg(value: unknown): number | null {
  const n = finiteNumber(value);
  return n !== null && n >= 0 ? n : null;
}

function extractStationName(rawName: unknown): string | null {
  if (typeof rawName !== 'string' || !rawName.trim()) return null;
  const trimmed = rawName.trim();
  // Prefer localized Chinese station name inside parentheses, e.g. "tǐyù xī, Guangzhou (广州体育西)" -> "广州体育西"
  const parenMatch = trimmed.match(/[（(]([^()（）]*[\u4e00-\u9fff][^()（）]*)[)）]/);
  if (parenMatch?.[1]) {
    return parenMatch[1].trim();
  }
  const firstSegment = trimmed.split(',')[0]?.trim();
  return firstSegment || trimmed;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const lat = finiteNumber(url.searchParams.get('lat'));
  const lon = finiteNumber(url.searchParams.get('lon'));

  if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ ok: false, reason: 'invalid_coordinates' }, { status: 400 });
  }

  const token = context.env.WAQI_TOKEN?.trim();
  if (!token) {
    return Response.json({ ok: false, reason: 'unconfigured' }, { status: 503 });
  }

  const upstreamUrl = `https://api.waqi.info/feed/geo:${lat.toFixed(4)};${lon.toFixed(4)}/?token=${encodeURIComponent(token)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5_000);

  try {
    const upstream = await fetch(upstreamUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!upstream.ok) {
      return Response.json({ ok: false, reason: 'upstream_error' }, { status: 502 });
    }

    const payload = (await upstream.json()) as {
      status?: string;
      data?: {
        aqi?: unknown;
        city?: { name?: unknown; geo?: unknown[] };
        attributions?: Array<{ name?: unknown; url?: unknown }>;
        dominentpol?: unknown;
        iaqi?: Record<string, { v?: unknown }>;
        time?: { iso?: unknown; s?: unknown };
      };
    };

    if (payload.status !== 'ok' || !payload.data) {
      return Response.json({ ok: false, reason: 'no_station' }, { status: 200 });
    }

    const geo = payload.data.city?.geo;
    let distanceKm: number | null = null;
    if (Array.isArray(geo) && geo.length >= 2) {
      const sLat = finiteNumber(geo[0]);
      const sLon = finiteNumber(geo[1]);
      if (sLat !== null && sLon !== null) {
        distanceKm = Math.round(haversineKm(lat, lon, sLat, sLon) * 10) / 10;
        if (distanceKm > MAX_STATION_DISTANCE_KM) {
          return Response.json(
            { ok: false, reason: 'station_too_far', distanceKm },
            {
              status: 200,
              headers: { 'Cache-Control': 'public, max-age=300' },
            },
          );
        }
      }
    }

    const iaqi = payload.data.iaqi ?? {};
    const rawUsAqi = nonNeg(payload.data.aqi);
    const rawPm25 = nonNeg(iaqi.pm25?.v);
    const rawPm10 = nonNeg(iaqi.pm10?.v);
    const rawO3 = nonNeg(iaqi.o3?.v);
    const rawNo2 = nonNeg(iaqi.no2?.v);
    const rawSo2 = nonNeg(iaqi.so2?.v);
    const rawCo = nonNeg(iaqi.co?.v);
    const pm25 = usAqiToPm25Ugm3(rawPm25);
    const pm10 = usAqiToPm10Ugm3(rawPm10);
    const ozone = usAqiToOzoneUgm3(rawO3);
    const nitrogenDioxide = usAqiToNo2Ugm3(rawNo2);
    const sulfurDioxide = usAqiToSo2Ugm3(rawSo2);
    const carbonMonoxide = usAqiToCoMgm3(rawCo);
    const computedChinaAqi = computeChinaAqi({
      pm25, pm10, ozone, nitrogenDioxide, sulfurDioxide, carbonMonoxide,
    });
    // Guard against unrepresented or omitted dominant pollutants:
    // only let recomputed China AQI replace upstream AQI when the dominant pollutant's own reading was included.
    const dominantPol = typeof payload.data.dominentpol === 'string'
      ? payload.data.dominentpol.toLowerCase()
      : '';
    const dominantValueMap: Record<string, number | null> = {
      pm25,
      pm10,
      o3: ozone,
      no2: nitrogenDioxide,
      so2: sulfurDioxide,
      co: carbonMonoxide,
    };
    const hasDominantReading = dominantPol !== '' && dominantValueMap[dominantPol] !== undefined && dominantValueMap[dominantPol] !== null;
    const chinaAqi =
      computedChinaAqi !== null && (hasDominantReading || !dominantPol || rawUsAqi === null || rawUsAqi <= 100)
        ? computedChinaAqi
        : (rawUsAqi !== null && computedChinaAqi !== null ? Math.max(computedChinaAqi, rawUsAqi) : (computedChinaAqi ?? rawUsAqi));

    const attributions: string[] = [];
    if (Array.isArray(payload.data.attributions)) {
      for (const item of payload.data.attributions) {
        if (typeof item?.name === 'string' && item.name.trim()) {
          attributions.push(item.name.trim());
        }
      }
    }

    if (chinaAqi === null && pm25 === null && pm10 === null && ozone === null) {
      return Response.json({ ok: false, reason: 'empty_readings' }, { status: 200 });
    }

    const observedAt =
      typeof payload.data.time?.iso === 'string'
        ? payload.data.time.iso
        : typeof payload.data.time?.s === 'string'
          ? payload.data.time.s
          : null;

    return Response.json(
      {
        ok: true,
        source: 'waqi',
        valueMode: 'concentration',
        stationName: extractStationName(payload.data.city?.name),
        attributions: attributions.length > 0 ? attributions : undefined,
        distanceKm,
        observedAt,
        usAqi: chinaAqi,
        pm25,
        pm10,
        ozone,
        nitrogenDioxide,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=300',
        },
      },
    );
  } catch {
    return Response.json({ ok: false, reason: 'timeout_or_network' }, { status: 504 });
  } finally {
    clearTimeout(timer);
  }
}
