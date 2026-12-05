/**
 * Shared domain contracts between the UI layer and the data/state layer.
 * Keep this file stable so UI components and domain/API modules compose cleanly.
 */

export type CatMood =
  | 'sunny_day'
  | 'sunny_night'
  | 'cloudy'
  | 'rainy'
  | 'windy'
  | 'chilly'
  | 'snowy'
  | 'stormy'
  | 'foggy'
  | 'unknown';

export type WeatherIconKind =
  | 'sunny_day'
  | 'sunny_night'
  | 'cloudy'
  | 'foggy'
  | 'rainy'
  | 'snowy'
  | 'stormy'
  | 'unknown';

export type LocationSource = 'manual' | 'gps';

export interface CityLocation {
  /** Stable cache/dedup ID, e.g. "local:shanghai", "om:1796236", or "gps:31.2304,121.4737". */
  id: string;
  name: string;
  region?: string;
  country?: string;
  latitude: number;
  longitude: number;
  source: LocationSource;
  /** Optional local search aliases (pinyin, abbreviations, traditional Chinese, without "市"). */
  aliases?: string[];
}

export interface CurrentWeather {
  /** Raw target-city local ISO string from Open-Meteo, e.g. "2026-11-26T14:15". */
  observedAt: string | null;
  temperature: number | null;
  apparentTemperature: number | null;
  humidity: number | null;
  windSpeedKmh: number | null;
  isDay: boolean | null;
  weatherCode: number | null;
}

export interface AirQualitySnapshot {
  observedAt: string | null;
  /** Data origin: 'waqi' = real ground monitoring station; 'cams' = Open-Meteo CAMS global model fallback. */
  source?: 'waqi' | 'cams';
  /** 'aqi' when pm25/pm10/ozone are US AQI sub-indices (WAQI); 'concentration' when μg/m³ (CAMS). */
  valueMode?: 'aqi' | 'concentration';
  /** Ground monitoring station name when available (e.g. "广州体育西"). */
  stationName?: string | null;
  /** US AQI scale (0-500). */
  usAqi: number | null;
  /** PM2.5 reading (US AQI sub-index for WAQI, or μg/m³ for CAMS). */
  pm25: number | null;
  /** PM10 reading (US AQI sub-index for WAQI, or μg/m³ for CAMS). */
  pm10: number | null;
  /** Ground-level ozone O3 reading. */
  ozone: number | null;
  /** Nitrogen dioxide NO2 reading. */
  nitrogenDioxide: number | null;
  /** Current UV index (from Open-Meteo). */
  uvIndex: number | null;
  /** Client epoch timestamp when this air-quality payload was fetched. */
  fetchedAtMs?: number;
  /** Required upstream attributions for ground station feeds (e.g. WAQI + monitoring agency). */
  attributions?: string[];
}

export interface DailyForecastItem {
  /** Target-city calendar date "YYYY-MM-DD". */
  date: string;
  isToday: boolean;
  weekdayLabel: string;
  shortDateLabel: string;
  weatherCode: number | null;
  weatherLabel: string;
  icon: WeatherIconKind;
  tempMin: number | null;
  tempMax: number | null;
  /** Daily max precipitation probability (0-100, includes snow). */
  precipProbMax: number | null;
  /** Daily peak UV index (from Open-Meteo daily uv_index_max). */
  uvIndexMax?: number | null;
}

export interface CoolingAssessment {
  isCooling: boolean;
  /** todayMax - yesterdayMax (negative when cooling). */
  deltaMaxC: number | null;
  yesterdayMaxC: number | null;
  todayMaxC: number | null;
}

export interface RawDailySeries {
  time: string[];
  weather_code?: Array<number | null>;
  temperature_2m_max?: Array<number | null>;
  temperature_2m_min?: Array<number | null>;
  precipitation_probability_max?: Array<number | null>;
}

export interface WeatherSnapshot {
  /** Versioned cache/location key so city name + weather update atomically. */
  locationKey: string;
  timezone: string;
  /** Client epoch timestamp when this snapshot was fetched. */
  fetchedAtMs: number;
  /** Target-city calendar date "YYYY-MM-DD" computed for the view. */
  targetDate: string;
  current: CurrentWeather;
  todayMin: number | null;
  todayMax: number | null;
  /** Today's daytime peak UV index (from Open-Meteo Forecast daily uv_index_max). */
  todayUvMax?: number | null;
  cooling: CoolingAssessment;
  /** Today + next 4 days (up to 5 items). */
  forecast5Days: DailyForecastItem[];
  /** Optional foreign air quality metrics (Open-Meteo CAMS). */
  airQuality?: AirQualitySnapshot | null;
  /** Retained aligned raw daily map so midnight rollovers can re-project dates accurately. */
  dailyByDate?: Record<
    string,
    {
      weatherCode: number | null;
      tempMax: number | null;
      tempMin: number | null;
      precipProbMax: number | null;
      uvIndexMax?: number | null;
    }
  >;
}

export type RiskSeverity = 'safety' | 'comfort' | 'daily';

export type WeatherRiskCode =
  | 'storm'
  | 'freezing_precip'
  | 'snow'
  | 'strong_wind'
  | 'rain'
  | 'extreme_heat'
  | 'muggy'
  | 'cold'
  | 'freezing_night'
  | 'cooling'
  | 'fog'
  | 'poor_air'
  | 'high_uv'
  | 'temp_swing';

export interface WeatherRisk {
  code: WeatherRiskCode;
  severity: RiskSeverity;
  label: string;
  /** Lower number = higher priority. */
  priority: number;
}

export interface CatPresentation {
  mood: CatMood;
  weatherLabel: string;
  risks: WeatherRisk[];
  advice: string;
  /** True when snapshot is older than the live-advice freshness window (2h). */
  adviceStale: boolean;
}

export interface SearchResultState {
  status: 'idle' | 'loading' | 'results' | 'local_only' | 'empty' | 'error';
  items: CityLocation[];
  message?: string;
}

export type GeoErrorKind =
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'insecure_context'
  | 'unsupported'
  | 'unknown';

export interface LocationNotice {
  kind: 'info' | 'warning' | 'error';
  text: string;
  canRetryGeo?: boolean;
  canRetryWeather?: boolean;
}

export type AppPhase = 'onboarding' | 'loading' | 'ready' | 'error';

export interface AppWeatherState {
  intentVersion: number;
  phase: AppPhase;
  activeLocation: CityLocation | null;
  snapshot: WeatherSnapshot | null;
  presentation: CatPresentation | null;
  isRefreshing: boolean;
  isLocating: boolean;
  isOfflineCache: boolean;
  notice: LocationNotice | null;
}

export interface WeatherController {
  getState(): AppWeatherState;
  subscribe(listener: (state: AppWeatherState) => void): () => void;
  /** Initialize from persisted last city (never auto-triggers GPS permission prompt). */
  bootstrap(): Promise<void>;
  /** Select a manual city (increments intentVersion, aborts in-flight requests). */
  selectCity(city: CityLocation): Promise<void>;
  /** User-triggered geolocation request with independent UI timeout budget (6s). */
  requestCurrentLocation(): Promise<void>;
  /** Refresh active location weather (coalesces in-flight requests). */
  refresh(force?: boolean): Promise<void>;
  /** Retry an explicitly failed city switch or active weather request from the notice bar. */
  retryNoticeAction(): Promise<void>;
  /** Re-project dates / refresh if midnight rolled over or cache TTL expired on visibility resume. */
  handleVisibilityResume(): Promise<void>;
  /** Dismiss non-blocking notice bar. */
  dismissNotice(): void;
  /** Clean up timers and in-flight abort controllers. */
  dispose(): void;
}
