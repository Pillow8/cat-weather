import { fetchBestAirQuality, fetchOpenMeteoForecast, WeatherApiError } from '../api/openMeteo';
import { assertNotAborted, raceWithAbort } from '../api/request';
import { reverseGeocodeGps } from '../api/reverseGeocode';
import {
  buildLocationCacheKey, CACHE_REFRESH_TTL_MS, LIVE_ADVICE_TTL_MS, loadLastCity, loadWeatherCache,
  OFFLINE_MAX_TTL_MS, saveLastCity, saveWeatherCache,
} from '../storage/cache';
import type {
  AppWeatherState, CityLocation, GeoErrorKind, LocationNotice, WeatherController, WeatherSnapshot,
} from './types';
import { mapWeatherToCat } from './weatherMapper';
import {
  getTargetCalendarDate,
  hasUsableWeatherData,
  normalizeAirQualityResponse,
  normalizeOpenMeteoResponse,
  projectSnapshotForDate,
} from './weatherNormalize';
import { nonEmptyString, validCoordinates } from './weatherValues';

interface ControllerDependencies {
  now?: () => number;
  isOnline?: () => boolean;
  isSecureContext?: () => boolean;
  geolocation?: Pick<Geolocation, 'getCurrentPosition'> | null;
  fetchForecast?: typeof fetchOpenMeteoForecast;
  fetchAirQuality?: typeof fetchBestAirQuality;
  reverseGeocode?: typeof reverseGeocodeGps;
  loadLastCity?: typeof loadLastCity;
  saveLastCity?: typeof saveLastCity;
  loadWeatherCache?: typeof loadWeatherCache;
  saveWeatherCache?: typeof saveWeatherCache;
}

interface LocationIntent {
  version: number;
  abort: AbortController;
}

interface Selection {
  city: CityLocation;
  namedCity?: Promise<CityLocation>;
}

const GPS_BUDGET_MS = 6_000;
const GEO_NOTICES: Record<GeoErrorKind, string> = {
  denied: '定位权限未开启，可以手动选择城市。',
  unavailable: '暂时无法获取位置，可以重试或手动选择城市。',
  timeout: '定位超时，可以重试或手动选择城市。',
  insecure_context: '当前页面无法使用定位，请手动选择城市。',
  unsupported: '当前浏览器不支持定位，请手动选择城市。',
  unknown: '定位失败，可以重试或手动选择城市。',
};

const OFFLINE_NOTICE: LocationNotice = {
  kind: 'warning', text: '暂时无法更新天气，正在显示已保存的数据。', canRetryWeather: true,
};

function geoErrorKind(error: unknown): GeoErrorKind {
  if (typeof error !== 'object' || error === null) return 'unknown';
  if ('name' in error && error.name === 'TimeoutError') return 'timeout';
  if ('name' in error && error.name === 'SecurityError') return 'insecure_context';
  if ('code' in error) {
    if (error.code === 1) return 'denied';
    if (error.code === 2) return 'unavailable';
    if (error.code === 3) return 'timeout';
  }
  return 'unknown';
}

function getPosition(
  geolocation: Pick<Geolocation, 'getCurrentPosition'>,
  signal: AbortSignal,
  deadline: number,
): Promise<GeolocationPosition> {
  return raceWithAbort(new Promise<GeolocationPosition>((resolve, reject) => {
    geolocation.getCurrentPosition(
      (position) => {
        if (Date.now() >= deadline) reject(new DOMException('定位超时', 'TimeoutError'));
        else resolve(position);
      },
      (error) => {
        if (Date.now() >= deadline) reject(new DOMException('定位超时', 'TimeoutError'));
        else reject(error);
      },
      { enableHighAccuracy: false, maximumAge: 0, timeout: GPS_BUDGET_MS },
    );
  }), signal);
}

export function peekCachedWeatherState(nowMs: number = Date.now()): AppWeatherState | null {
  const city = loadLastCity();
  if (!city) return null;
  const key = buildLocationCacheKey(city);
  const cached = loadWeatherCache(key, nowMs);
  if (cached && hasUsableWeatherData(cached)) {
    const projected = projectSnapshotForDate(cached, nowMs);
    const offline = globalThis.navigator?.onLine === false;
    return {
      intentVersion: 0,
      phase: 'ready',
      activeLocation: city,
      snapshot: projected,
      presentation: mapWeatherToCat(projected, { nowMs }),
      isRefreshing: false,
      isLocating: false,
      isOfflineCache: offline,
      notice: offline ? OFFLINE_NOTICE : null,
    };
  }
  return {
    intentVersion: 0,
    phase: 'loading',
    activeLocation: city,
    snapshot: null,
    presentation: null,
    isRefreshing: false,
    isLocating: false,
    isOfflineCache: false,
    notice: null,
  };
}

export function createWeatherController(deps: ControllerDependencies = {}): WeatherController {
  const now = deps.now ?? Date.now;
  const isOnline = deps.isOnline ?? (() => globalThis.navigator?.onLine !== false);
  const isSecureContext = deps.isSecureContext ?? (() => globalThis.isSecureContext !== false);
  const fetchForecast = deps.fetchForecast ?? fetchOpenMeteoForecast;
  const fetchAirQuality = deps.fetchAirQuality
    ?? (deps.fetchForecast ? async () => null : fetchBestAirQuality);
  const reverseGeocode = deps.reverseGeocode ?? reverseGeocodeGps;
  const readCity = deps.loadLastCity ?? loadLastCity;
  const persistCity = deps.saveLastCity ?? saveLastCity;
  const readWeather = deps.loadWeatherCache ?? loadWeatherCache;
  const persistWeather = deps.saveWeatherCache ?? saveWeatherCache;

  let state: AppWeatherState = {
    intentVersion: 0,
    phase: 'onboarding',
    activeLocation: null,
    snapshot: null,
    presentation: null,
    isRefreshing: false,
    isLocating: false,
    isOfflineCache: false,
    notice: null,
  };
  let intent: LocationIntent = { version: 0, abort: new AbortController() };
  let selection: Selection | null = null;
  let failedSelection: Selection | null = null;
  let retryAfterUntilMs = 0;
  let airGeneration = 0;
  let flight: { key: string; promise: Promise<void> } | null = null;
  let gpsWork: Promise<void> | null = null;
  let initialized = false;
  let disposed = false;
  const listeners = new Set<(state: AppWeatherState) => void>();

  function publish(patch: Partial<AppWeatherState>): void {
    const nextState = { ...state, ...patch };
    state = nextState;
    for (const listener of listeners) {
      if (state !== nextState) break;
      listener(nextState);
    }
  }

  function beginIntent(): LocationIntent {
    const previous = intent;
    const next = { version: previous.version + 1, abort: new AbortController() };
    intent = next;
    selection = null;
    failedSelection = null;
    flight = null;
    gpsWork = null;
    previous.abort.abort();
    return next;
  }

  function isCurrent(operation: LocationIntent): boolean {
    return !disposed && operation === intent && !operation.abort.signal.aborted;
  }

  function usable(snapshot: WeatherSnapshot | null, time: number): snapshot is WeatherSnapshot {
    return snapshot !== null && time - snapshot.fetchedAtMs <= OFFLINE_MAX_TTL_MS;
  }

  function commit(
    city: CityLocation,
    snapshot: WeatherSnapshot,
    offline: boolean,
    refreshing: boolean,
    persist = false,
    preserveNotice = false,
  ): void {
    const time = now();
    const projected = projectSnapshotForDate(snapshot, time);
    if (!preserveNotice) failedSelection = null;
    selection = { city };
    if (persist) persistWeather(projected);
    if (state.activeLocation?.id !== city.id || state.activeLocation.name !== city.name) persistCity(city);
    publish({
      activeLocation: city,
      snapshot: projected,
      presentation: mapWeatherToCat(projected, { nowMs: time }),
      phase: 'ready',
      isRefreshing: refreshing,
      isOfflineCache: offline,
      notice: preserveNotice ? state.notice : (offline ? OFFLINE_NOTICE : null),
    });
  }

  function weatherFailure(city: CityLocation, error?: unknown): void {
    const keepVisible = usable(state.snapshot, now());
    const reason = error instanceof WeatherApiError ? error.message : '暂时无法获取天气';
    if (error instanceof WeatherApiError && error.retryAfterMs && error.retryAfterMs > 0) {
      retryAfterUntilMs = Math.max(retryAfterUntilMs, now() + error.retryAfterMs);
    }
    failedSelection = { city };
    selection = keepVisible && state.activeLocation ? { city: state.activeLocation } : { city };
    publish({
      phase: keepVisible ? 'ready' : 'error',
      ...(!keepVisible && { activeLocation: null, snapshot: null, presentation: null, isOfflineCache: false }),
      isRefreshing: false,
      notice: { kind: 'error', text: `${city.name}：${reason}。`, canRetryWeather: true },
    });
  }

  function runWeather(
    target: Selection,
    operation: LocationIntent,
    force = false,
    backgroundAuto = false,
  ): Promise<void> {
    if (!isCurrent(operation)) return Promise.resolve();
    const key = buildLocationCacheKey(target.city);
    if (flight?.key === key) return flight.promise;
    const { signal } = operation.abort;

    const promise = Promise.resolve().then(async () => {
      if (!isCurrent(operation)) return;
      const time = now();
      let cached = readWeather(key, time);
      const visible = state.snapshot;
      if (usable(visible, time) && visible.locationKey === key
        && (!cached || visible.fetchedAtMs > cached.fetchedAtMs)) cached = visible;
      if (cached?.locationKey !== key || !usable(cached, time)) cached = null;

      const online = isOnline();
      const rateLimited = !force && time < retryAfterUntilMs;
      const shouldFetch = online && !rateLimited && (force || !cached || time - cached.fetchedAtMs >= CACHE_REFRESH_TTL_MS);

      // Start forecast & optional air quality concurrently; never let air quality block forecast display.
      const myAirGen = shouldFetch ? ++airGeneration : 0;
      const airPromise = shouldFetch
        ? raceWithAbort(Promise.resolve().then(() => {
          assertNotAborted(signal);
          return fetchAirQuality(target.city.latitude, target.city.longitude, { signal });
        }), signal)
          .then((rawAir) => {
            const normalized = normalizeAirQualityResponse(rawAir);
            return normalized ? { ...normalized, fetchedAtMs: now() } : null;
          })
          .catch(() => null)
        : null;

      const outcome = shouldFetch
        ? raceWithAbort(Promise.resolve().then(async () => {
          assertNotAborted(signal);
          const rawWeather = await fetchForecast(target.city.latitude, target.city.longitude, { signal });
          const normalized = normalizeOpenMeteoResponse(rawWeather, key, now());
          if (!hasUsableWeatherData(normalized)) {
            throw new WeatherApiError('天气服务返回的数据缺少有效数值');
          }
          return normalized;
        }), signal)
          .then((snapshot) => ({ snapshot } as const), (error: unknown) => ({ error } as const))
        : null;

      const city = target.namedCity ? await target.namedCity : target.city;
      if (!isCurrent(operation)) return;

      target.city = city;
      target.namedCity = undefined;
      const preserveNotice = (backgroundAuto && failedSelection !== null && state.notice !== null) || rateLimited;
      if (usable(cached, now())) commit(city, cached, !online || rateLimited, shouldFetch, false, preserveNotice);
      else if (!outcome) weatherFailure(city);
      if (!outcome || !isCurrent(operation)) return;

      const result = await outcome;
      if (!isCurrent(operation)) return;
      if ('snapshot' in result) {
        retryAfterUntilMs = 0;
        const cachedAirTs = cached?.airQuality?.fetchedAtMs ?? cached?.fetchedAtMs ?? 0;
        const reusableAir =
          cached?.airQuality && now() - cachedAirTs <= LIVE_ADVICE_TTL_MS
            ? { ...cached.airQuality, fetchedAtMs: cachedAirTs }
            : null;
        const baseSnapshot = reusableAir
          ? { ...result.snapshot, airQuality: reusableAir }
          : result.snapshot;
        commit(city, baseSnapshot, false, false, true, preserveNotice);

        if (airPromise) {
          void airPromise.then((airQuality) => {
            if (!airQuality || myAirGen !== airGeneration || !isCurrent(operation)) return;
            if (state.snapshot?.locationKey !== key) return;
            const enriched: WeatherSnapshot = { ...state.snapshot, airQuality };
            commit(city, enriched, state.isOfflineCache, state.isRefreshing, true, state.notice !== null);
          });
        }
      } else if (usable(cached, now())) {
        if (result.error instanceof WeatherApiError && result.error.retryAfterMs && result.error.retryAfterMs > 0) {
          retryAfterUntilMs = Math.max(retryAfterUntilMs, now() + result.error.retryAfterMs);
        }
        commit(city, cached, true, false, false, preserveNotice);
      } else {
        weatherFailure(city, result.error);
      }
    }).finally(() => {
      if (flight?.promise === promise) flight = null;
    });

    flight = { key, promise };
    const keepVisible = usable(state.snapshot, now());
    publish({
      intentVersion: operation.version,
      phase: keepVisible ? 'ready' : 'loading',
      ...(!keepVisible && { activeLocation: null, snapshot: null, presentation: null, isOfflineCache: false }),
      isLocating: !!target.namedCity && state.isLocating,
      isRefreshing: keepVisible,
      notice: backgroundAuto && failedSelection !== null ? state.notice : null,
    });
    return promise;
  }

  function geoFailure(kind: GeoErrorKind): void {
    publish({
      isLocating: false,
      notice: {
        kind: 'warning', text: GEO_NOTICES[kind],
        canRetryGeo: kind === 'unavailable' || kind === 'timeout' || kind === 'unknown',
      },
    });
  }

  async function locate(operation: LocationIntent): Promise<void> {
    const budget = new AbortController();
    const deadline = Date.now() + GPS_BUDGET_MS;
    const timeout = () => budget.abort(new DOMException('定位超时', 'TimeoutError'));
    const timer = setTimeout(timeout, GPS_BUDGET_MS);
    function clearBudget() {
      clearTimeout(timer);
      operation.abort.signal.removeEventListener('abort', stopBudget);
    }
    function stopBudget() {
      clearBudget();
      budget.abort(operation.abort.signal.reason);
    }
    operation.abort.signal.addEventListener('abort', stopBudget, { once: true });
    let weatherWork: Promise<void> | undefined;

    try {
      if (!isSecureContext()) {
        geoFailure('insecure_context');
        return;
      }
      const geolocation = deps.geolocation === undefined ? globalThis.navigator?.geolocation : deps.geolocation;
      if (!geolocation) {
        geoFailure('unsupported');
        return;
      }
      const position = await getPosition(geolocation, budget.signal, deadline);
      if (!isCurrent(operation)) return;
      const { latitude, longitude } = position.coords;
      if (!validCoordinates(latitude, longitude)) {
        geoFailure('unavailable');
        return;
      }

      const city: CityLocation = {
        id: `gps:${latitude.toFixed(4)},${longitude.toFixed(4)}`,
        name: '当前位置', latitude, longitude, source: 'gps',
      };
      if (Date.now() >= deadline) timeout();
      const namedCity = Promise.resolve().then(() => {
        assertNotAborted(budget.signal);
        return raceWithAbort(reverseGeocode(latitude, longitude, { signal: budget.signal }), budget.signal);
      }).catch(() => null).then((name) => {
        clearBudget();
        if (isCurrent(operation)) publish({ isLocating: false });
        return { ...city, name: (Date.now() < deadline && nonEmptyString(name)) || city.name };
      });
      selection = { city, namedCity };
      weatherWork = runWeather(selection, operation);
    } catch (error) {
      if (isCurrent(operation)) geoFailure(geoErrorKind(error));
    } finally {
      if (!weatherWork) clearBudget();
    }
    await weatherWork;
  }

  function refresh(force = false, backgroundAuto = false): Promise<void> {
    if (disposed || state.isLocating) return flight?.promise ?? Promise.resolve();
    // Never let a background tick or refresh overwrite an in-flight city switch.
    if (flight) return flight.promise;
    const target = state.activeLocation
      ? { city: state.activeLocation }
      : selection;
    return target ? runWeather(target, intent, force, backgroundAuto) : Promise.resolve();
  }

  function retryNoticeAction(): Promise<void> {
    if (disposed || state.isLocating) return flight?.promise ?? Promise.resolve();
    if (failedSelection) {
      const target = { city: failedSelection.city };
      const operation = beginIntent();
      selection = target;
      return runWeather(target, operation, true);
    }
    return refresh(true);
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    bootstrap() {
      if (initialized) return flight?.promise ?? Promise.resolve();
      // The mount effect can be cleaned up and immediately replayed by React Strict Mode.
      disposed = false;
      if (intent.abort.signal.aborted) beginIntent();
      initialized = true;
      const city = readCity();
      if (!city) return Promise.resolve();
      selection = { city };
      return runWeather(selection, intent);
    },
    selectCity(city) {
      if (disposed) return Promise.resolve();
      const key = buildLocationCacheKey(city);
      if (selection?.city.source === 'manual' && flight?.key === key) return flight.promise;
      initialized = true;
      const operation = beginIntent();
      selection = { city: { ...city, source: 'manual' } };
      return runWeather(selection, operation);
    },
    requestCurrentLocation() {
      if (disposed) return Promise.resolve();
      if (gpsWork && state.isLocating) return gpsWork;
      initialized = true;
      const operation = beginIntent();
      publish({
        intentVersion: operation.version,
        phase: state.snapshot ? 'ready' : 'onboarding',
        isLocating: true,
        isRefreshing: false,
        notice: null,
      });
      if (!isCurrent(operation)) return Promise.resolve();
      const promise = locate(operation).finally(() => {
        if (gpsWork === promise) gpsWork = null;
      });
      gpsWork = promise;
      return promise;
    },
    refresh,
    retryNoticeAction,
    handleVisibilityResume() {
      if (disposed) return Promise.resolve();
      const snapshot = state.snapshot;
      const time = now();
      const rolledOver = snapshot !== null
        && getTargetCalendarDate(snapshot.timezone, time) !== snapshot.targetDate;
      const operation = intent;
      if (usable(snapshot, time)) {
        const projected = projectSnapshotForDate(snapshot, time);
        publish({ snapshot: projected, presentation: mapWeatherToCat(projected, { nowMs: time }) });
      } else if (snapshot) {
        publish({
          activeLocation: null, snapshot: null, presentation: null, isOfflineCache: false,
          phase: flight ? 'loading' : state.isLocating ? 'onboarding' : 'error',
        });
      }
      if (!isCurrent(operation)) return Promise.resolve();
      const canForceResume = time >= retryAfterUntilMs && (rolledOver || (state.isOfflineCache && isOnline()));
      return refresh(canForceResume, true);
    },
    dismissNotice() {
      failedSelection = null;
      if (!disposed) publish({ notice: null });
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      initialized = false;
      beginIntent().abort.abort();
      listeners.clear();
      state = { ...state, intentVersion: intent.version, isRefreshing: false, isLocating: false };
    },
  };
}
