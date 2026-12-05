import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildLocationCacheKey } from '../../storage/cache';
import { createWeatherController } from '../locationMachine';
import type { AppWeatherState, CityLocation } from '../types';
import {
  afterNewYorkMidnight, beforeNewYorkMidnight, deferred, hangzhou, newYork, newYorkForecast,
  shanghai, shanghaiForecast,
} from './testData';

function mockGeolocation() {
  let success: PositionCallback;
  let failure: PositionErrorCallback | null | undefined;
  const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>((onSuccess, onFailure) => {
    success = onSuccess;
    failure = onFailure;
  });
  return {
    getCurrentPosition,
    succeed(city: CityLocation) {
      success({
        coords: {
          latitude: city.latitude, longitude: city.longitude, accuracy: 10,
          altitude: null, altitudeAccuracy: null, heading: null, speed: null,
          toJSON: () => ({}),
        },
        timestamp: Date.now(),
        toJSON: () => ({}),
      });
    },
    deny() {
      failure?.({ code: 1, message: 'Permission denied', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 });
    },
  };
}

function storageSpies(lastCity: CityLocation | null = null) {
  return {
    loadLastCity: vi.fn(() => lastCity),
    loadWeatherCache: vi.fn(() => null),
    saveLastCity: vi.fn(),
    saveWeatherCache: vi.fn(),
  };
}

describe('location controller', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(beforeNewYorkMidnight);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not ask for GPS on bootstrap and frees the UI at six seconds even when permission never resolves', async () => {
    const geolocation = mockGeolocation();
    const storage = storageSpies();
    const fetchForecast = vi.fn().mockResolvedValue(shanghaiForecast);
    const reverseGeocode = vi.fn().mockResolvedValue('杭州');
    const controller = createWeatherController({ geolocation, fetchForecast, reverseGeocode, ...storage });

    await controller.bootstrap();
    expect(controller.getState().phase).toBe('onboarding');
    expect(geolocation.getCurrentPosition).not.toHaveBeenCalled();

    const locating = controller.requestCurrentLocation();
    expect(controller.getState().isLocating).toBe(true);
    await vi.advanceTimersByTimeAsync(5_999);
    expect(controller.getState().isLocating).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await locating;
    expect(controller.getState()).toMatchObject({
      phase: 'onboarding', isLocating: false, notice: { canRetryGeo: true, text: expect.stringContaining('超时') },
    });
    geolocation.succeed(hangzhou);
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchForecast).not.toHaveBeenCalled();
    expect(reverseGeocode).not.toHaveBeenCalled();
    expect(storage.saveLastCity).not.toHaveBeenCalled();

    const retry = controller.requestCurrentLocation();
    geolocation.deny();
    await retry;
    expect(controller.getState().notice?.text).toContain('权限');
    controller.dispose();
  });

  it('discards a late GPS fix after a manual Shanghai selection', async () => {
    const geolocation = mockGeolocation();
    const storage = storageSpies();
    const fetchForecast = vi.fn().mockResolvedValue(shanghaiForecast);
    const reverseGeocode = vi.fn().mockResolvedValue('杭州');
    const controller = createWeatherController({ geolocation, fetchForecast, reverseGeocode, ...storage });

    const gps = controller.requestCurrentLocation();
    await controller.selectCity(shanghai);
    geolocation.succeed(hangzhou);
    await gps;
    expect(controller.getState()).toMatchObject({ intentVersion: 2, activeLocation: shanghai, isLocating: false });
    expect(fetchForecast).toHaveBeenCalledTimes(1);
    expect(reverseGeocode).not.toHaveBeenCalled();
    expect(storage.saveLastCity.mock.calls).toEqual([[shanghai]]);
    expect(vi.getTimerCount()).toBe(0);
    controller.dispose();
  });

  it('aborts Hangzhou reverse geocoding and forecasts and ignores their late results after Shanghai wins', async () => {
    const geolocation = mockGeolocation();
    const storage = storageSpies();
    const hangzhouWeather = deferred<unknown>();
    const hangzhouName = deferred<string>();
    const fetchForecast = vi.fn<typeof import('../../api/openMeteo').fetchOpenMeteoForecast>()
      .mockImplementation((latitude) => latitude === hangzhou.latitude
        ? hangzhouWeather.promise
        : Promise.resolve(shanghaiForecast));
    const reverseGeocode = vi.fn<typeof import('../../api/reverseGeocode').reverseGeocodeGps>()
      .mockReturnValue(hangzhouName.promise);
    const controller = createWeatherController({ geolocation, fetchForecast, reverseGeocode, ...storage });
    const states: AppWeatherState[] = [];
    controller.subscribe((state) => states.push(state));

    const gps = controller.requestCurrentLocation();
    geolocation.succeed(hangzhou);
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchForecast).toHaveBeenCalledTimes(1);
    const gpsForecastSignal = fetchForecast.mock.calls[0][2]?.signal;
    const reverseSignal = reverseGeocode.mock.calls[0][2]?.signal;
    expect(gpsForecastSignal?.aborted).toBe(false);
    expect(reverseSignal?.aborted).toBe(false);

    await controller.selectCity(shanghai);
    expect(gpsForecastSignal?.aborted).toBe(true);
    expect(reverseSignal?.aborted).toBe(true);
    const beforeLateCallbacks = controller.getState();
    hangzhouWeather.resolve(newYorkForecast);
    hangzhouName.resolve('杭州');
    await gps;
    await vi.advanceTimersByTimeAsync(0);

    expect(controller.getState()).toBe(beforeLateCallbacks);
    expect(beforeLateCallbacks).toMatchObject({
      intentVersion: 2, phase: 'ready', activeLocation: shanghai, isLocating: false,
      snapshot: { locationKey: buildLocationCacheKey(shanghai), current: { temperature: 18 } },
    });
    expect(storage.saveLastCity.mock.calls).toEqual([[shanghai]]);
    expect(storage.saveWeatherCache).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      locationKey: buildLocationCacheKey(shanghai),
    }));
    expect(states.every((state) => state.activeLocation === null
      ? state.snapshot === null
      : state.snapshot?.locationKey === buildLocationCacheKey(state.activeLocation))).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
    controller.dispose();
  });

  it('uses a generic GPS label when reverse geocoding exceeds the remaining UI budget', async () => {
    const geolocation = mockGeolocation();
    const storage = storageSpies();
    const reverseGeocode = vi.fn<typeof import('../../api/reverseGeocode').reverseGeocodeGps>()
      .mockReturnValue(deferred<string>().promise);
    const controller = createWeatherController({
      geolocation, fetchForecast: vi.fn().mockResolvedValue(shanghaiForecast), reverseGeocode, ...storage,
    });

    const locating = controller.requestCurrentLocation();
    await vi.advanceTimersByTimeAsync(5_000);
    geolocation.succeed(hangzhou);
    await vi.advanceTimersByTimeAsync(999);
    expect(controller.getState().isLocating).toBe(true);
    expect(controller.getState().activeLocation).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    await locating;
    expect(reverseGeocode.mock.calls[0][2]?.signal?.aborted).toBe(true);
    expect(controller.getState()).toMatchObject({
      phase: 'ready', activeLocation: { name: '当前位置', source: 'gps' }, isLocating: false,
    });
    expect(vi.getTimerCount()).toBe(0);
    controller.dispose();
  });

  it('re-projects New York overnight while Beijing stays on the same date and coalesces the refresh', async () => {
    const geolocation = mockGeolocation();
    const storage = storageSpies(newYork);
    const pendingRefresh = deferred<unknown>();
    const fetchForecast = vi.fn().mockResolvedValueOnce(newYorkForecast).mockReturnValue(pendingRefresh.promise);
    const controller = createWeatherController({ geolocation, fetchForecast, ...storage });

    await controller.bootstrap();
    expect(geolocation.getCurrentPosition).not.toHaveBeenCalled();
    expect(controller.getState().snapshot?.targetDate).toBe('2026-11-26');

    vi.setSystemTime(afterNewYorkMidnight);
    const resume = controller.handleVisibilityResume();
    expect(controller.getState().snapshot).toMatchObject({
      targetDate: '2026-11-27', todayMax: 11, fetchedAtMs: beforeNewYorkMidnight,
      cooling: { isCooling: true, deltaMaxC: -5 },
    });
    expect(controller.refresh(true)).toBe(resume);
    expect(controller.selectCity(newYork)).toBe(resume);
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchForecast).toHaveBeenCalledTimes(2);

    pendingRefresh.resolve(newYorkForecast);
    await resume;
    expect(controller.getState().snapshot).toMatchObject({
      targetDate: '2026-11-27', fetchedAtMs: afterNewYorkMidnight,
    });
    expect(controller.getState().isRefreshing).toBe(false);
    controller.dispose();
  });

  it('preserves the current city when switching fails: refresh updates displayed city while retryNoticeAction retries the failed switch', async () => {
    const next = deferred<unknown>();
    const storage = storageSpies();
    const fetchForecast = vi.fn()
      .mockResolvedValueOnce(shanghaiForecast)
      .mockReturnValueOnce(next.promise)
      .mockResolvedValueOnce({ ...shanghaiForecast, current: { ...shanghaiForecast.current, temperature_2m: 20 } });
    const controller = createWeatherController({ fetchForecast, ...storage });

    await controller.selectCity(shanghai);
    const switching = controller.selectCity(newYork);
    expect(controller.getState()).toMatchObject({
      activeLocation: shanghai, snapshot: { locationKey: buildLocationCacheKey(shanghai) }, isRefreshing: true,
    });
    next.reject(new Error('offline'));
    await switching;
    expect(controller.getState()).toMatchObject({
      activeLocation: shanghai, snapshot: { locationKey: buildLocationCacheKey(shanghai) },
      notice: { canRetryWeather: true, text: expect.stringContaining('纽约') },
    });
    expect(storage.saveLastCity.mock.calls).toEqual([[shanghai]]);

    // Toolbar refresh must refresh the displayed Shanghai city, not silently switch to failed New York.
    await controller.refresh(true);
    expect(fetchForecast.mock.calls[2][0]).toBe(shanghai.latitude);
    expect(controller.getState()).toMatchObject({
      activeLocation: shanghai,
      snapshot: { locationKey: buildLocationCacheKey(shanghai), current: { temperature: 20 } },
    });

    // If a switch fails again, explicit retryNoticeAction retries New York.
    fetchForecast.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(newYorkForecast);
    await controller.selectCity(newYork);
    expect(controller.getState().activeLocation).toEqual(shanghai);
    await controller.retryNoticeAction();
    expect(controller.getState()).toMatchObject({
      activeLocation: newYork, snapshot: { locationKey: buildLocationCacheKey(newYork) }, notice: null,
    });
    controller.dispose();
  });

  it('preserves existing usable cache when a refresh returns an empty shell forecast', async () => {
    const storage = storageSpies();
    const fetchForecast = vi.fn()
      .mockResolvedValueOnce(shanghaiForecast)
      .mockResolvedValueOnce({ current: {} });
    const controller = createWeatherController({ fetchForecast, ...storage });

    await controller.selectCity(shanghai);
    expect(controller.getState().snapshot?.current.temperature).toBe(18);

    await controller.refresh(true);
    expect(controller.getState()).toMatchObject({
      phase: 'ready',
      activeLocation: shanghai,
      isOfflineCache: true,
      snapshot: { current: { temperature: 18 } },
    });
    controller.dispose();
  });

  it('can bootstrap again after React Strict Mode effect cleanup', async () => {
    const storage = storageSpies(shanghai);
    const previous = deferred<unknown>();
    const fetchForecast = vi.fn().mockReturnValueOnce(previous.promise).mockResolvedValueOnce(shanghaiForecast);
    const controller = createWeatherController({ fetchForecast, ...storage });

    const first = controller.bootstrap();
    await vi.advanceTimersByTimeAsync(0);
    controller.dispose();
    const subscriber = vi.fn();
    controller.subscribe(subscriber);
    await controller.bootstrap();
    previous.resolve(newYorkForecast);
    await first;
    expect(controller.getState()).toMatchObject({ activeLocation: shanghai, snapshot: { timezone: 'Asia/Shanghai' } });
    expect(subscriber).toHaveBeenLastCalledWith(controller.getState());
    expect(storage.saveWeatherCache).toHaveBeenCalledTimes(1);
    controller.dispose();
  });

  it('expires cached air quality independently of forecast refreshes and keeps cached flag during rate-limit backoff', async () => {
    const storage = storageSpies();
    const fetchForecast = vi.fn().mockResolvedValue(shanghaiForecast);
    const fetchAirQuality = vi.fn()
      .mockResolvedValueOnce({ current: { time: '2026-11-26T12:00', pm2_5: 80, pm10: 90, uv_index: 5 } })
      .mockResolvedValue(null);
    const controller = createWeatherController({ fetchForecast, fetchAirQuality, ...storage });

    await controller.selectCity(shanghai);
    await vi.advanceTimersByTimeAsync(0);
    expect(controller.getState().snapshot?.airQuality?.pm25).toBe(80);

    // Refresh after 90 min (within 2h): airQuality still reusable
    vi.setSystemTime(beforeNewYorkMidnight + 90 * 60_000);
    await controller.refresh(true);
    expect(controller.getState().snapshot?.airQuality?.pm25).toBe(80);

    // Refresh after another 40 min (130 min since original air fetch > 2h): airQuality MUST expire even though forecast refreshed 40 min ago
    vi.setSystemTime(beforeNewYorkMidnight + 130 * 60_000);
    await controller.refresh(true);
    expect(controller.getState().snapshot?.airQuality).toBeUndefined();

    // Rate-limit 429 with Retry-After preserves isOfflineCache on subsequent non-forced backoff tick
    const { WeatherApiError } = await import('../../api/openMeteo');
    fetchForecast.mockRejectedValueOnce(new WeatherApiError('rate limited', 429, 60_000));
    await controller.refresh(true);
    expect(controller.getState().isOfflineCache).toBe(true);

    await controller.handleVisibilityResume();
    expect(controller.getState().isOfflineCache).toBe(true);
    controller.dispose();
  });
});
