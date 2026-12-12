import type { WeatherIconKind } from '../domain/types';

interface WeatherMiniIconProps {
  kind: WeatherIconKind;
  size?: number;
}

const INK = 'var(--ink-primary)';
const WARM = 'var(--accent-warm)';
const COOL = 'var(--accent-cool)';
const MUTED = 'var(--ink-secondary)';

export function WeatherMiniIcon({ kind, size = 20 }: WeatherMiniIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {kind === 'sunny_day' && (
        <>
          <circle cx="12" cy="12" r="4.5" stroke={WARM} strokeWidth="1.8" />
          <path
            d="M12 3.5V5.2M12 18.8V20.5M3.5 12H5.2M18.8 12H20.5M6 6L7.2 7.2M16.8 16.8L18 18M18 6L16.8 7.2M7.2 16.8L6 18"
            stroke={WARM}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )}

      {kind === 'sunny_night' && (
        <path
          d="M15.8 5.2C11.6 5.8 9 9.7 10.3 13.7C11.6 17.7 15.8 19.2 19.2 17.4C15.9 17.4 13.4 14.9 13.2 11.5C13 8.6 14 6.6 15.8 5.2Z"
          stroke={WARM}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {kind === 'cloudy' && (
        <path
          d="M6.8 17.2H17.4C19.4 17.2 21 15.7 21 13.8C21 12 19.6 10.6 17.8 10.4C17.2 7.8 14.9 6 12.1 6C9.1 6 6.7 8.2 6.4 11.1C4.5 11.4 3 12.9 3 14.8C3 16.2 4.6 17.2 6.8 17.2Z"
          stroke={MUTED}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}

      {kind === 'foggy' && (
        <path
          d="M4 9H18M6 13H20M4 17H16"
          stroke={MUTED}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}

      {kind === 'rainy' && (
        <>
          <path
            d="M6.5 14.2H17.2C19 14.2 20.4 12.9 20.4 11.2C20.4 9.6 19.1 8.4 17.5 8.2C17 6 15 4.4 12.5 4.4C9.8 4.4 7.7 6.3 7.4 8.9C5.6 9.1 4.2 10.4 4.2 12.1C4.2 13.3 5.2 14.2 6.5 14.2Z"
            stroke={INK}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 17L7.5 19.8M12.5 17L11.5 19.8M16.5 17L15.5 19.8"
            stroke={COOL}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )}

      {kind === 'snowy' && (
        <>
          <path
            d="M6.5 13.8H17.2C19 13.8 20.4 12.5 20.4 10.8C20.4 9.2 19.1 8 17.5 7.8C17 5.6 15 4 12.5 4C9.8 4 7.7 5.9 7.4 8.5C5.6 8.7 4.2 10 4.2 11.7C4.2 12.9 5.2 13.8 6.5 13.8Z"
            stroke={INK}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="8.5" cy="18" r="1.2" fill={COOL} />
          <circle cx="12.5" cy="19" r="1.2" fill={COOL} />
          <circle cx="16.5" cy="18" r="1.2" fill={COOL} />
        </>
      )}

      {kind === 'stormy' && (
        <>
          <path
            d="M6.5 13.5H17.2C19 13.5 20.4 12.2 20.4 10.6C20.4 9 19.1 7.8 17.5 7.6C17 5.4 15 4 12.5 4C9.8 4 7.7 5.8 7.4 8.3C5.6 8.5 4.2 9.8 4.2 11.4C4.2 12.6 5.2 13.5 6.5 13.5Z"
            stroke={INK}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M12.8 14.5L10.5 18H13.2L11.4 21"
            stroke={WARM}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {kind === 'unknown' && (
        <circle cx="12" cy="12" r="6" stroke={MUTED} strokeWidth="1.6" strokeDasharray="3 3" />
      )}
    </svg>
  );
}
