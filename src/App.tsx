import { useEffect, useMemo, useState } from 'react';
import type { AppWeatherState, CityLocation, WeatherRisk } from './domain/types';
import { formatChinaWind } from './domain/airQualityScale';
import { getPetBreed, type PetBreedId } from './domain/petCatalog';
import { createWeatherController } from './domain/locationMachine';
import {
  FAVORITE_CITIES_KEY,
  formatFavoritePillLabel,
  isFavoriteCity,
  isFavoriteStoragePersisted,
  loadFavoriteCities,
  MAX_FAVORITE_CITIES,
  removeFavoriteCity,
  toggleFavoriteCity,
} from './storage/favoriteCities';
import { loadSavedPetBreed, savePetBreed } from './storage/petPreference';
import { PetStage } from './components/pet/PetStage';
import { PetPicker } from './components/PetPicker';
import { ShowcaseGallery } from './components/ShowcaseGallery';
import { CitySearchBar } from './components/CitySearchBar';
import { AirQualityCard } from './components/AirQualityCard';
import { ForecastList } from './components/ForecastList';
import { InstallHint } from './components/InstallHint';

function formatTemp(value: number | null | undefined, withUnit = true): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return `${Math.round(value)}${withUnit ? '°' : ''}`;
}

function formatHumidity(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return `${Math.round(value)}%`;
}

function formatWind(kmh: number | null | undefined): { main: string; sub: string } {
  const { level, speedMs } = formatChinaWind(kmh);
  return { main: level, sub: speedMs };
}

function formatObservedTag(
  observedAt: string | null | undefined,
  isOfflineCache: boolean,
  cityName?: string,
): string {
  const timePart = observedAt && observedAt.includes('T') ? observedAt.slice(11, 16) : null;
  if (isOfflineCache) {
    if (timePart && cityName) return `离线 · ${timePart}`;
    return '离线缓存';
  }
  if (timePart) return `${timePart} 数据`;
  return '刚刚更新';
}

function riskTagClass(risk: WeatherRisk): string {
  if (risk.severity === 'safety') return 'risk-tag risk-tag--safety';
  if (risk.code === 'cooling' || risk.code === 'cold' || risk.code === 'freezing_night') {
    return 'risk-tag risk-tag--cool';
  }
  return 'risk-tag';
}

export function App() {
  const isShowcaseMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('preview') === 'showcase';

  const controller = useMemo(() => createWeatherController(), []);
  const [state, setState] = useState<AppWeatherState>(() => controller.getState());
  const [searchOpen, setSearchOpen] = useState(false);
  const [petPickerOpen, setPetPickerOpen] = useState(false);
  const [petBreed, setPetBreed] = useState<PetBreedId>(() => loadSavedPetBreed());
  const [favorites, setFavorites] = useState<CityLocation[]>(() => loadFavoriteCities());
  const [favoriteHint, setFavoriteHint] = useState<string | null>(null);

  useEffect(() => {
    if (!favoriteHint) return;
    const timer = window.setTimeout(() => setFavoriteHint(null), 4000);
    return () => window.clearTimeout(timer);
  }, [favoriteHint]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === FAVORITE_CITIES_KEY) {
        setFavorites(loadFavoriteCities());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (isShowcaseMode) return;
    const unsubscribe = controller.subscribe(setState);
    void controller.bootstrap();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void controller.handleVisibilityResume();
      }
    };
    const onOnline = () => {
      void controller.handleVisibilityResume();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    const freshnessTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void controller.handleVisibilityResume();
      }
    }, 60_000);

    return () => {
      unsubscribe();
      window.clearInterval(freshnessTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      controller.dispose();
    };
  }, [controller, isShowcaseMode]);

  if (isShowcaseMode) {
    return <ShowcaseGallery />;
  }

  const { activeLocation, snapshot, presentation, phase, isRefreshing, isLocating, isOfflineCache, notice } =
    state;
  const activePet = getPetBreed(petBreed);

  const wind = formatWind(snapshot?.current.windSpeedKmh);
  const topRisks = (presentation?.risks ?? []).slice(0, 2);

  const handleSelectBreed = (next: PetBreedId) => {
    setPetBreed(next);
    savePetBreed(next);
  };

  const handleToggleFavorite = (city: CityLocation) => {
    const latest = loadFavoriteCities();
    const result = toggleFavoriteCity(latest, city);
    setFavorites(result.items);
    if (result.limitReached) {
      setFavoriteHint(`最多收藏 ${MAX_FAVORITE_CITIES} 个地点，先移出一个再添加吧。`);
    } else if (!result.persisted) {
      setFavoriteHint('当前浏览器限制了本地写入，本次收藏仅在本次打开期间生效。');
    } else {
      setFavoriteHint(null);
    }
  };

  const handleRemoveFavorite = (cityId: string) => {
    const latest = loadFavoriteCities();
    setFavorites(removeFavoriteCity(latest, cityId));
    if (!isFavoriteStoragePersisted()) {
      setFavoriteHint('当前浏览器限制了本地写入，本次更改仅在本次打开期间生效。');
    } else {
      setFavoriteHint(null);
    }
  };

  const activeIsFavorite = isFavoriteCity(favorites, activeLocation);

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-bar__left">
          <button
            type="button"
            className="city-trigger"
            aria-expanded={searchOpen}
            aria-label={activeLocation ? `切换城市，当前 ${activeLocation.name}` : '选择城市'}
            onClick={() => {
              setPetPickerOpen(false);
              setSearchOpen((open) => !open);
            }}
          >
            <span className="city-trigger__name">{activeLocation?.name ?? '小猫天气'}</span>
            <svg
              className="city-trigger__chevron"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6.5 9.5L12 15L17.5 9.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {activeLocation && (
            <button
              type="button"
              className={`icon-btn${activeIsFavorite ? ' icon-btn--star-active' : ''}`}
              aria-pressed={activeIsFavorite}
              aria-label={activeIsFavorite ? `取消收藏 ${activeLocation.name}` : `收藏 ${activeLocation.name}`}
              title={activeIsFavorite ? '已收藏，点击取消' : '收藏当前地点'}
              onClick={() => handleToggleFavorite(activeLocation)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 3.8L14.55 8.95L20.25 9.78L16.12 13.8L17.1 19.48L12 16.8L6.9 19.48L7.88 13.8L3.75 9.78L9.45 8.95L12 3.8Z"
                  fill={activeIsFavorite ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}

          <button
            type="button"
            className={`icon-btn${isLocating ? ' icon-btn--active' : ''}`}
            aria-label="使用当前位置"
            title="使用当前位置"
            disabled={isLocating}
            onClick={() => {
              setSearchOpen(false);
              setPetPickerOpen(false);
              void controller.requestCurrentLocation();
            }}
          >
            <svg
              className={isLocating ? 'spin' : undefined}
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M12 3.5V6.2M12 17.8V20.5M3.5 12H6.2M17.8 12H20.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Pet Breed Switcher Button right beside Location icon */}
          <button
            type="button"
            className={`icon-btn${petPickerOpen ? ' icon-btn--active' : ''}`}
            aria-expanded={petPickerOpen}
            aria-label={`切换猫狗品种，当前 ${activePet.name}`}
            title={`切换宠物（当前：${activePet.name}）`}
            onClick={() => {
              setSearchOpen(false);
              setPetPickerOpen((open) => !open);
            }}
          >
            {activePet.species === 'cat' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5.5 14C5 10.5 6 7.5 7 5.5L10 8.5C11.2 8 12.8 8 14 8.5L17 5.5C18 7.5 19 10.5 18.5 14C17.6 17.2 15.2 18.8 12 18.8C8.8 18.8 6.4 17.2 5.5 14Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <circle cx="9.8" cy="13" r="0.95" fill="currentColor" />
                <circle cx="14.2" cy="13" r="0.95" fill="currentColor" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6.8 9.2C4.5 10.2 3.8 12.8 4.6 15.2C5 16.3 6.2 16.4 6.8 15.2M17.2 9.2C19.5 10.2 20.2 12.8 19.4 15.2C19 16.3 17.8 16.4 17.2 15.2"
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                />
                <path
                  d="M6.8 13.5C6.8 9.2 9 7.2 12 7.2C15 7.2 17.2 9.2 17.2 13.5C17.2 16.8 15 18.8 12 18.8C9 18.8 6.8 16.8 6.8 13.5Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
                <circle cx="10" cy="12.6" r="0.95" fill="currentColor" />
                <circle cx="14" cy="12.6" r="0.95" fill="currentColor" />
                <ellipse cx="12" cy="15.2" rx="1.3" ry="0.9" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>

        <div className="top-bar__right">
          {snapshot && (
            <span className={`updated-tag${isOfflineCache ? ' updated-tag--offline' : ''}`}>
              {formatObservedTag(snapshot.current.observedAt, isOfflineCache, activeLocation?.name)}
            </span>
          )}
          {activeLocation && (
            <button
              type="button"
              className="icon-btn"
              aria-label="刷新天气"
              title="刷新天气"
              disabled={isRefreshing}
              onClick={() => void controller.refresh(true)}
            >
              <svg
                className={isRefreshing ? 'spin' : undefined}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M19.5 12A7.5 7.5 0 1 1 17.2 6.6M19.5 4.5V8.5H15.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* Compact Horizontal Favorite Cities Quick-Switch Bar (Option B) */}
      {favorites.length > 0 && phase !== 'onboarding' && (
        <nav className="favorites-strip" aria-label="收藏地点快捷切换">
          {favorites.map((city) => {
            const isActive = isFavoriteCity([city], activeLocation);
            const label = formatFavoritePillLabel(city, favorites);
            return (
              <button
                key={city.id}
                type="button"
                className={`fav-pill${isActive ? ' fav-pill--active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => {
                  setSearchOpen(false);
                  setPetPickerOpen(false);
                  void controller.selectCity(city);
                }}
              >
                {label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Non-blocking Favorite Hint (kept mounted as live region for screen readers) */}
      <div role="status" aria-live="polite">
        {favoriteHint && !searchOpen && phase !== 'onboarding' && (
          <div className="notice-bar notice-bar--info">
            <span className="notice-bar__text">{favoriteHint}</span>
            <button
              type="button"
              className="notice-bar__close"
              aria-label="关闭提示"
              onClick={() => setFavoriteHint(null)}
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Non-blocking Notice Bar */}
      {notice && (
        <div className={`notice-bar notice-bar--${notice.kind}`} role="status">
          <span className="notice-bar__text">{notice.text}</span>
          <div className="notice-bar__actions">
            {notice.canRetryWeather && (
              <button
                type="button"
                className="notice-bar__link"
                onClick={() => void controller.retryNoticeAction()}
              >
                重试
              </button>
            )}
            {notice.canRetryGeo && (
              <button
                type="button"
                className="notice-bar__link"
                onClick={() => setSearchOpen(true)}
              >
                搜城市
              </button>
            )}
            <button
              type="button"
              className="notice-bar__close"
              aria-label="关闭提示"
              onClick={() => controller.dismissNotice()}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Inline City Search Panel (never steals focus on fallback) */}
      {searchOpen && (
        <CitySearchBar
          activeCity={activeLocation}
          activeCityId={activeLocation?.id}
          autoFocus
          favorites={favorites}
          favoriteHint={favoriteHint}
          onToggleFavorite={handleToggleFavorite}
          onRemoveFavorite={handleRemoveFavorite}
          onSelectCity={(city) => {
            void controller.selectCity(city);
          }}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {/* Inline Pet Breed Picker Panel */}
      {petPickerOpen && (
        <PetPicker
          activeBreed={petBreed}
          onSelectBreed={handleSelectBreed}
          onClose={() => setPetPickerOpen(false)}
        />
      )}

      {/* Main Content */}
      <main>
        {phase === 'onboarding' && (
          <section className="onboarding-stage" aria-label="首次使用选择城市">
            <PetStage breedId={petBreed} mood="cloudy" snapshot={null} showOutfitSummary={false} />
            <h1 className="onboarding-title">选一座城市，看看今天怎么穿</h1>
            <p className="onboarding-sub">点一下定位，或直接挑你常待的城市</p>

            <div className="onboarding-card">
              <button
                type="button"
                className="primary-geo-btn"
                disabled={isLocating}
                onClick={() => void controller.requestCurrentLocation()}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M12 3.5V6.2M12 17.8V20.5M3.5 12H6.2M17.8 12H20.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{isLocating ? '正在获取位置…' : '使用当前位置'}</span>
              </button>

              <CitySearchBar
                activeCityId={null}
                autoFocus={false}
                favorites={favorites}
                favoriteHint={favoriteHint}
                onToggleFavorite={handleToggleFavorite}
                onRemoveFavorite={handleRemoveFavorite}
                onSelectCity={(city) => void controller.selectCity(city)}
                showPopularWhenEmpty
              />
            </div>
          </section>
        )}

        {phase === 'loading' && !snapshot && (
          <section className="cat-stage" aria-busy="true" aria-label="正在加载天气">
            <PetStage breedId={petBreed} mood="cloudy" snapshot={null} showOutfitSummary={false} />
            <div className="skeleton-line" style={{ width: '210px', marginTop: '4px' }} />
            <div className="skeleton-line" style={{ width: '130px', height: '24px', marginTop: '8px' }} />
          </section>
        )}

        {phase === 'error' && !snapshot && (
          <section className="state-card" aria-label="天气加载失败">
            <PetStage breedId={petBreed} mood="unknown" snapshot={null} showOutfitSummary={false} />
            <h2 className="state-card__title">暂时没拉到{activeLocation?.name ?? '当地'}天气</h2>
            <p className="state-card__desc">
              {notice?.text ?? '网络可能不太稳，稍后刷新试试，或者先换一座城市看看。'}
            </p>
            <div className="state-card__actions">
              <button
                type="button"
                className="subtle-btn"
                onClick={() => void controller.refresh(true)}
              >
                重新加载
              </button>
              <button type="button" className="subtle-btn" onClick={() => setSearchOpen(true)}>
                切换城市
              </button>
            </div>
          </section>
        )}

        {snapshot && presentation && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Pet Scene Hero + Advice */}
            <section className="cat-stage" aria-label="天气小伙伴与穿衣提醒">
              <PetStage
                breedId={petBreed}
                mood={presentation.mood}
                snapshot={snapshot}
                location={activeLocation}
                showOutfitSummary={!presentation.adviceStale}
              />
              <p
                className={`cat-advice${presentation.adviceStale ? ' cat-advice--stale' : ''}`}
              >
                {presentation.advice}
              </p>
              {topRisks.length > 0 && !presentation.adviceStale && (
                <div className="risk-tags" aria-label="天气关注点">
                  {topRisks.map((risk) => (
                    <span key={risk.code} className={riskTagClass(risk)}>
                      {risk.label}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Current Temperature & 3 Core Metrics */}
            <section className="current-panel" aria-label="当前天气实况">
              <div className="temp-hero">
                <div className="temp-hero__value">
                  {formatTemp(snapshot.current.temperature, true)}
                </div>
                <div className="temp-hero__meta">
                  <span>{presentation.weatherLabel}</span>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>
                    今日 {formatTemp(snapshot.todayMin)} / {formatTemp(snapshot.todayMax)}
                  </span>
                </div>
              </div>

              <div className="metrics-grid">
                <div className="metric-card">
                  <span className="metric-card__label">体感</span>
                  <span className="metric-card__value">
                    {formatTemp(snapshot.current.apparentTemperature)}
                  </span>
                </div>
                <div className="metric-card">
                  <span className="metric-card__label">湿度</span>
                  <span className="metric-card__value">
                    {formatHumidity(snapshot.current.humidity)}
                  </span>
                </div>
                <div className="metric-card">
                  <span className="metric-card__label">风力</span>
                  <span className="metric-card__value">{wind.main}</span>
                  {wind.sub && <span className="metric-card__sub">{wind.sub}</span>}
                </div>
              </div>
            </section>

            {/* Air Quality & Key Environmental Metrics (still surfaces forecast UV peak if air-quality feed is offline) */}
            {(snapshot.airQuality || snapshot.todayUvMax != null) && (
              <AirQualityCard
                airQuality={
                  snapshot.airQuality ?? {
                    observedAt: snapshot.current.observedAt,
                    source: 'cams',
                    valueMode: 'concentration',
                    stationName: null,
                    usAqi: null,
                    pm25: null,
                    pm10: null,
                    ozone: null,
                    nitrogenDioxide: null,
                    uvIndex: snapshot.current.isDay === false ? 0 : (snapshot.todayUvMax ?? null),
                  }
                }
                todayUvMax={snapshot.todayUvMax}
                isDay={snapshot.current.isDay}
              />
            )}

            {/* Today + Next 4 Days Forecast */}
            <ForecastList items={snapshot.forecast5Days} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <InstallHint />
        <div className="footer-credit">
          <span>天气数据 · Open-Meteo</span>
          <span>
            极端天气请参考{' '}
            <a
              href="https://www.nmc.cn/"
              target="_blank"
              rel="noreferrer"
            >
              官方预警
            </a>
          </span>
        </div>
        <div className="footer-author">© 2026 先吃早茶 · 原创设计</div>
      </footer>
    </div>
  );
}

export default App;
