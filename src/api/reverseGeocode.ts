import { asRecord, nonEmptyString, validCoordinates } from '../domain/weatherValues';
import { assertNotAborted, requestJson, type RequestOptions } from './request';

export async function reverseGeocodeGps(
  lat: number, lon: number, opts: RequestOptions = {},
): Promise<string | null> {
  if (!validCoordinates(lat, lon)) return null;
  const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
  url.search = new URLSearchParams({
    latitude: String(lat), longitude: String(lon), localityLanguage: 'zh',
  }).toString();

  try {
    const response = await requestJson(url, opts, 5_000);
    const data = response.ok ? asRecord(response.data) : undefined;
    return nonEmptyString(data?.city) ?? nonEmptyString(data?.locality)
      ?? nonEmptyString(data?.principalSubdivision) ?? null;
  } catch {
    assertNotAborted(opts.signal);
    return null;
  }
}
