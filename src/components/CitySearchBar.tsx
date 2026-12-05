import { useEffect, useRef, useState } from 'react';
import type { CityLocation, SearchResultState } from '../domain/types';
import { POPULAR_CITIES } from '../api/fallbackCities';
import { searchCities } from '../api/openMeteo';
import {
  formatFavoritePillLabel,
  isFavoriteCity,
  MAX_FAVORITE_CITIES,
} from '../storage/favoriteCities';

interface CitySearchBarProps {
  activeCity?: CityLocation | null;
  activeCityId?: string | null;
  autoFocus?: boolean;
  onSelectCity: (city: CityLocation) => void;
  onClose?: () => void;
  showPopularWhenEmpty?: boolean;
  favorites?: readonly CityLocation[];
  favoriteHint?: string | null;
  onToggleFavorite?: (city: CityLocation) => void;
  onRemoveFavorite?: (cityId: string) => void;
}

export function CitySearchBar({
  activeCity,
  activeCityId,
  autoFocus = false,
  onSelectCity,
  onClose,
  showPopularWhenEmpty = true,
  favorites = [],
  favoriteHint = null,
  onToggleFavorite,
  onRemoveFavorite,
}: CitySearchBarProps) {
  const [query, setQuery] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [result, setResult] = useState<SearchResultState>({ status: 'idle', items: [] });

  const inputRef = useRef<HTMLInputElement>(null);
  const queryVersionRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (isComposing) return;

    const trimmed = query.trim();
    queryVersionRef.current += 1;
    const myVersion = queryVersionRef.current;

    abortRef.current?.abort();
    abortRef.current = null;

    if (!trimmed) {
      setResult({ status: 'idle', items: [] });
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    // Clear stale items immediately when the query changes so previous results cannot be clicked mid-debounce.
    setResult({ status: 'loading', items: [] });

    const timer = window.setTimeout(async () => {
      try {
        const res = await searchCities(trimmed, { signal: controller.signal });
        if (queryVersionRef.current !== myVersion) return;
        setResult(res);
      } catch {
        if (queryVersionRef.current !== myVersion || controller.signal.aborted) return;
        setResult({
          status: 'error',
          items: [],
          message: '城市搜索暂时不可用，请稍后再试或从下方选择。',
        });
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, isComposing]);

  useEffect(() => {
    return () => {
      queryVersionRef.current += 1;
      abortRef.current?.abort();
    };
  }, []);

  const handleChoose = (city: CityLocation) => {
    queryVersionRef.current += 1;
    abortRef.current?.abort();
    setQuery('');
    setResult({ status: 'idle', items: [] });
    onSelectCity(city);
    onClose?.();
  };

  const trimmed = query.trim();

  return (
    <div className="search-panel" role="region" aria-label="城市搜索">
      <div className="search-input-wrap">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" stroke="#7A7067" strokeWidth="1.8" />
          <path d="M16 16L20 20" stroke="#7A7067" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={(e) => {
            setIsComposing(false);
            setQuery(e.currentTarget.value);
          }}
          placeholder="搜索省、市或区县，如 长春 / 昆山 / 黑龙江"
          aria-label="输入城市名"
          autoComplete="off"
          enterKeyHint="search"
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={() => {
              queryVersionRef.current += 1;
              abortRef.current?.abort();
              setQuery('');
              setResult({ status: 'idle', items: [] });
              inputRef.current?.focus();
            }}
          >
            清除
          </button>
        )}
      </div>

      <div className="search-hint-region" role="status" aria-live="polite">
        {favoriteHint && <p className="search-hint">{favoriteHint}</p>}
      </div>

      {trimmed ? (
        <div>
          {result.status === 'loading' && (
            <p className="search-status">正在查找「{trimmed}」…</p>
          )}

          {result.status === 'local_only' && (
            <p className="search-status">
              {result.message ?? '已匹配本地常见城市，输入两个及以上字可查全球城市'}
            </p>
          )}

          {result.status === 'error' && (
            <p className="search-status">
              {result.message ?? '在线搜索暂时不可达，可先点选下方常见城市'}
            </p>
          )}

          {result.status === 'empty' && (
            <p className="search-status">
              {result.message ?? `没有找到「${trimmed}」，试试完整城市名或拼音`}
            </p>
          )}

          {result.items.length > 0 && (
            <ul className="search-results" aria-label="城市搜索结果">
              {result.items.map((city) => {
                const meta = [city.region, city.country]
                  .filter((part) => Boolean(part) && part !== city.name)
                  .join(' · ');
                const starred = isFavoriteCity(favorites, city);
                return (
                  <li key={city.id} className="search-result-row">
                    <button
                      type="button"
                      className="search-result-btn"
                      onClick={() => handleChoose(city)}
                    >
                      <span className="search-result-btn__name">{city.name}</span>
                      {meta && <span className="search-result-btn__meta">{meta}</span>}
                    </button>
                    {onToggleFavorite && (
                      <button
                        type="button"
                        className={`search-result-star${starred ? ' is-starred' : ''}`}
                        aria-pressed={starred}
                        aria-label={
                          starred
                            ? `取消收藏 ${city.name}${meta ? `（${meta}）` : ''}`
                            : `收藏 ${city.name}${meta ? `（${meta}）` : ''}`
                        }
                        title={starred ? '取消收藏' : '收藏该地点'}
                        onClick={() => onToggleFavorite(city)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M12 3.8L14.55 8.95L20.25 9.78L16.12 13.8L17.1 19.48L12 16.8L6.9 19.48L7.88 13.8L3.75 9.78L9.45 8.95L12 3.8Z"
                            fill={starred ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}

      {showPopularWhenEmpty && (!trimmed || result.status === 'empty' || result.status === 'error') && (
        <>
          {favorites.length > 0 && (
            <>
              <div className="search-section-label">
                <span>
                  我的收藏 · {favorites.length}/{MAX_FAVORITE_CITIES}
                </span>
                {onClose && (
                  <button type="button" className="search-clear" onClick={onClose}>
                    收起
                  </button>
                )}
              </div>
              <div className="city-chips">
                {favorites.map((city) => {
                  const isActive = activeCity
                    ? isFavoriteCity([city], activeCity)
                    : activeCityId === city.id;
                  const label = formatFavoritePillLabel(city, favorites);
                  return (
                    <span
                      key={city.id}
                      className={`fav-chip${isActive ? ' fav-chip--active' : ''}`}
                    >
                      <button
                        type="button"
                        className="fav-chip__select"
                        onClick={() => handleChoose(city)}
                      >
                        {label}
                      </button>
                      {onRemoveFavorite && (
                        <button
                          type="button"
                          className="fav-chip__remove"
                          aria-label={`移除收藏 ${label}`}
                          title="移出收藏"
                          onClick={() => onRemoveFavorite(city.id)}
                        >
                          ×
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            </>
          )}

          <div className="search-section-label">
            <span>常用城市</span>
            {onClose && favorites.length === 0 && (
              <button type="button" className="search-clear" onClick={onClose}>
                收起
              </button>
            )}
          </div>
          <div className="city-chips">
            {POPULAR_CITIES.map((city) => (
              <button
                key={city.id}
                type="button"
                className={`city-chip${activeCityId === city.id ? ' city-chip--active' : ''}`}
                onClick={() => handleChoose(city)}
              >
                {city.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
