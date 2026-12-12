import { useId } from 'react';
import type { CityLandmarkId } from '../../domain/petSchedule';
import type { SceneBackdropId } from '../../domain/wardrobeEngine';
import { CityLandmarkLayer } from './CityLandmarksSvg';

interface SceneLayerProps {
  backdrop: SceneBackdropId;
  isNight?: boolean;
  isSleeping?: boolean;
  landmark?: CityLandmarkId;
  hasRainPoncho?: boolean;
  skyOnly?: boolean;
}

const WARM = '#C67D53';
const COOL = '#6E8594';
const INK = '#2F2A26';

/**
 * Layer 0: Customized low-saturation warm-paper weather backdrop + minimalist city landmark silhouettes.
 * Supports full-weather nocturnal rendering when isNight is true (rainy night, cloudy night, snowy night, etc.).
 */
export function SceneBackdrop({ backdrop, isNight: nightProp, landmark = null, skyOnly = false }: SceneLayerProps) {
  const gradient = useId();
  const isNight = nightProp ?? backdrop === 'sunny_night';

  const daySkyFill: Record<SceneBackdropId, string> = {
    sunny_day: '#F7EFE2',
    sunny_night: '#323A46',
    cloudy: '#F3ECE2',
    rainy: '#E9EEF0',
    snowy: '#EEF2F4',
    windy: '#F3EFE7',
    stormy: '#E2E6E9',
    foggy: '#F0ECE6',
  };

  const nightSkyFill: Record<SceneBackdropId, string> = {
    sunny_day: '#323A46',
    sunny_night: '#323A46',
    cloudy: '#383F4B',
    rainy: '#303945',
    snowy: '#343F4C',
    windy: '#353C47',
    stormy: '#2B323C',
    foggy: '#3B414B',
  };

  if (skyOnly) {
    const cool = ['rainy', 'stormy', 'snowy'].includes(backdrop);
    const zenith = isNight ? '#242D49' : cool ? '#B8D0E0' : backdrop === 'windy' ? '#C7DFDB' : '#F5DAB9';
    return (
      <g aria-hidden="true">
        <defs>
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor={zenith} />
            <stop offset=".74" stopColor={isNight ? '#606483' : daySkyFill[backdrop]} />
            <stop offset="1" stopColor={isNight ? '#424764' : cool ? '#D5E1EA' : '#EAD8C5'} />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="264" height="184" rx="26" fill={`url(#${gradient})`} />
      </g>
    );
  }

  const dayGroundFill: Record<SceneBackdropId, string> = {
    sunny_day: '#EFE4D2',
    sunny_night: '#28303B',
    cloudy: '#EAE1D4',
    rainy: '#DCE4E7',
    snowy: '#F7F9FA',
    windy: '#EAE2D4',
    stormy: '#D5DCE0',
    foggy: '#E6E1D9',
  };

  const nightGroundFill: Record<SceneBackdropId, string> = {
    sunny_day: '#28303B',
    sunny_night: '#28303B',
    cloudy: '#2C333E',
    rainy: '#262E38',
    snowy: '#3D4856',
    windy: '#2A313C',
    stormy: '#232932',
    foggy: '#303640',
  };

  const sky = isNight ? nightSkyFill[backdrop] : daySkyFill[backdrop];
  const ground = isNight ? nightGroundFill[backdrop] : dayGroundFill[backdrop];

  return (
    <g aria-hidden="true">
      {/* Soft rounded scene stage */}
      <rect x="8" y="8" width="264" height="184" rx="26" fill={sky} />

      {/* Subtle nocturnal moon/stars for any night weather (except heavy storm/fog) */}
      {isNight && backdrop !== 'stormy' && backdrop !== 'foggy' && (
        <g>
          {backdrop === 'sunny_night' || backdrop === 'sunny_day' ? (
            <>
              <circle cx="222" cy="46" r="18" fill="rgba(232,193,138,0.1)" />
              <path
                d="M227 33C217.5 34.8 212 44 215.5 53C219 62 228.5 65.5 236.5 61C229 61 223 55.5 222.5 47.5C222 41 224 36 227 33Z"
                fill="#E8C794"
                stroke="#E8C794"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <path
              d="M230 30C223 31.4 219 38.2 221.5 44.6C224 51 231 53.5 236.8 50.2C231.4 50.2 227 46.2 226.6 40.4C226.2 35.8 227.8 32.2 230 30Z"
              fill="rgba(232,199,148,0.68)"
            />
          )}
          <path d="M62 40V46M59 43H65" stroke="#E8C794" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
          <circle cx="94" cy="32" r="1.3" fill="rgba(250,246,240,0.55)" />
          <circle cx="48" cy="68" r="1.1" fill="rgba(250,246,240,0.4)" />
          <circle cx="246" cy="70" r="1.2" fill="rgba(250,246,240,0.45)" />
        </g>
      )}

      {/* Optional colored simplified city landmark tucked gracefully on the horizon */}
      <CityLandmarkLayer
        landmark={landmark}
        isNight={isNight}
        muted={backdrop === 'foggy' || backdrop === 'stormy'}
      />

      {/* Ground horizon hill (flatter when a landmark is present so bases at y=160 are never buried) */}
      <path
        d={
          landmark
            ? 'M8 160 Q 74 159, 140 160 T 272 160 L 272 166 Q 272 192, 246 192 L 34 192 Q 8 192, 8 166 Z'
            : 'M8 162 Q 74 152, 140 158 T 272 160 L 272 166 Q 272 192, 246 192 L 34 192 Q 8 192, 8 166 Z'
        }
        fill={ground}
      />
      <path
        d="M36 168 H 244"
        stroke={isNight ? 'rgba(250,246,240,0.22)' : 'rgba(122,112,103,0.28)'}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray={backdrop === 'rainy' ? '26 8 44 8 32' : undefined}
      />

      {/* 1. Sunny Day: warm sun, soft distant cloud & minimal grass blades */}
      {backdrop === 'sunny_day' && !isNight && (
        <>
          <circle cx="56" cy="48" r="22" fill="rgba(198,125,83,0.11)" />
          <g className="cat-sun-rays" style={{ transformOrigin: '56px 48px' }}>
            <circle cx="56" cy="48" r="11" fill="#FBF3E4" stroke={WARM} strokeWidth="2" />
            <path
              d="M56 29V33M56 63V67M37 48H41M71 48H75M42.5 34.5L45.3 37.3M66.7 58.7L69.5 61.5M69.5 34.5L66.7 37.3M45.3 58.7L42.5 61.5"
              stroke={WARM}
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </g>
          <path
            d="M196 54H232C237 54 240 50.5 240 46.5C240 42.5 236.5 39.5 232 39.5C230.5 34.2 225.8 30.8 220 30.8C213.8 30.8 208.8 35.3 208.2 41.2C204 41.7 200.8 44.8 200.8 48.6C200.8 51.6 196 54 196 54Z"
            fill="rgba(250,246,240,0.75)"
            stroke="#D5C8B7"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {!landmark && (
            <path d="M52 165C51 159 48 156 45 154M55 165C56 158 59 155 61 153M222 165C223 159 226 156 229 154" stroke="#B7A995" strokeWidth="1.5" strokeLinecap="round" />
          )}
        </>
      )}

      {/* 2. Clear Night cozy streetlamp when no landmark occupies left side */}
      {isNight && !landmark && (backdrop === 'sunny_night' || backdrop === 'cloudy') && (
        <g>
          <path d="M46 164V104C46 96 52 92 60 92H64" stroke="rgba(250,246,240,0.34)" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="65" cy="96" r="12" fill="rgba(232,199,148,0.16)" />
          <circle cx="65" cy="96" r="3" fill="#E8C794" />
        </g>
      )}

      {/* 3. Cloudy: layered soft paper clouds */}
      {backdrop === 'cloudy' && (
        <>
          <path
            d="M172 56H226C233 56 238 51 238 45C238 39 233 34.5 226.8 34.5C224.8 27 218 21.8 209.8 21.8C200.8 21.8 193.4 28.4 192.5 37C186.5 37.8 181.8 42.3 181.8 48C181.8 52.5 184 56 184 56Z"
            fill={isNight ? 'rgba(250,246,240,0.1)' : '#FAF6F0'}
            stroke={isNight ? 'rgba(250,246,240,0.28)' : '#C9BEB0'}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M42 66H84C89 66 93 62.5 93 58C93 53.5 89.2 50 84.5 50C83 44.5 78 40.8 72 40.8C65.4 40.8 60 45.6 59.3 52C54.8 52.6 51.2 56 51.2 60.2C51.2 63.6 53 66 53 66Z"
            fill={isNight ? 'rgba(250,246,240,0.08)' : '#FAF6F0'}
            stroke={isNight ? 'rgba(250,246,240,0.24)' : '#D3C8B9'}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* 4. Rainy: overcast rain clouds & subtle puddle ripples */}
      {backdrop === 'rainy' && (
        <>
          <path
            d="M42 52H96C102 52 106 47.8 106 42.6C106 37.4 101.8 33.4 96.4 33.4C94.6 26.8 88.6 22.2 81.4 22.2C73.4 22.2 66.8 28 66 35.6C60.6 36.2 56.4 40.2 56.4 45.2C56.4 49 58 52 58 52Z"
            fill={isNight ? 'rgba(180,200,214,0.14)' : '#DFE7EA'}
            stroke={isNight ? 'rgba(180,200,214,0.38)' : COOL}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M178 48H230C236 48 240 44 240 39C240 34 236 30.2 230.8 30.2C229 24.2 223.4 20 216.6 20C209.2 20 203 25.4 202.2 32.4C197 33 193 36.8 193 41.5C193 45 194.8 48 194.8 48Z"
            fill={isNight ? 'rgba(180,200,214,0.14)' : '#DFE7EA'}
            stroke={isNight ? 'rgba(180,200,214,0.38)' : COOL}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <ellipse cx="64" cy="176" rx="18" ry="3.5" stroke={isNight ? 'rgba(180,200,214,0.28)' : 'rgba(110,133,148,0.4)'} strokeWidth="1.3" />
          <ellipse cx="216" cy="174" rx="14" ry="3" stroke={isNight ? 'rgba(180,200,214,0.25)' : 'rgba(110,133,148,0.38)'} strokeWidth="1.3" />
        </>
      )}

      {/* 5. Snowy: winter sky, snow mounds & evergreen pine silhouettes */}
      {backdrop === 'snowy' && (
        <>
          {!landmark && (
            <>
              <path d="M52 156L40 156L46 138L41 138L48 122L55 138L50 138L56 156Z" fill={isNight ? 'rgba(220,232,240,0.18)' : 'rgba(110,133,148,0.22)'} />
              <path d="M232 158L222 158L227 143L223 143L229 129L235 143L231 143L236 158Z" fill={isNight ? 'rgba(220,232,240,0.16)' : 'rgba(110,133,148,0.2)'} />
            </>
          )}
          <path d="M28 164 Q 72 150, 118 162 T 252 162" stroke={isNight ? 'rgba(230,238,244,0.28)' : '#D3DDE2'} strokeWidth="1.6" fill="none" />
        </>
      )}

      {/* 6. Windy: sweeping wind gusts & bent grass */}
      {backdrop === 'windy' && (
        <>
          <path
            d="M30 56H104C113 56 118 50 115 44C112 39 105 40 104 46"
            stroke={isNight ? 'rgba(186,204,218,0.48)' : COOL}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M174 68H238C245 68 249 63 247 58"
            stroke={isNight ? 'rgba(186,204,218,0.42)' : COOL}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M38 92H82" stroke={isNight ? 'rgba(186,204,218,0.32)' : 'rgba(110,133,148,0.55)'} strokeWidth="1.5" strokeLinecap="round" />
          {!landmark && (
            <path d="M50 165C56 159 62 156 68 154M212 165C218 159 225 156 232 155" stroke="#B7A995" strokeWidth="1.5" strokeLinecap="round" />
          )}
        </>
      )}

      {/* 7. Stormy: dark storm cloud, lightning & minimal sheltering roof */}
      {backdrop === 'stormy' && (
        <>
          <path
            d="M172 48H232C238 48 242 43.8 242 38.6C242 33.4 237.8 29.4 232.4 29.4C230.6 22.8 224.6 18.2 217.4 18.2C209.4 18.2 202.8 24 202 31.6C196.6 32.2 192.4 36.2 192.4 41.2C192.4 45 194 48 194 48Z"
            fill={isNight ? 'rgba(175,192,204,0.16)' : '#C7D0D6'}
            stroke={isNight ? 'rgba(175,192,204,0.42)' : COOL}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M214 52L206 66H215L208 82"
            stroke={isNight ? '#E8C794' : WARM}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {landmark ? (
            /* Keep eave compact & centered above pet without colliding with left landmark or sleep Zzz */
            <path d="M88 68L136 46L176 66" stroke={isNight ? 'rgba(250,246,240,0.45)' : INK} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <>
              <path d="M52 74L140 44L224 74" stroke={isNight ? 'rgba(250,246,240,0.45)' : INK} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="68" y1="68" x2="68" y2="168" stroke={isNight ? 'rgba(250,246,240,0.24)' : 'rgba(47,42,38,0.32)'} strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}
        </>
      )}

      {/* 8. Foggy: soft distant hill (when no landmark) + layered translucent mist */}
      {backdrop === 'foggy' && (
        <>
          {!landmark && (
            <path d="M24 148 Q 92 120, 166 144 T 264 142 L 264 166 L 24 166 Z" fill={isNight ? 'rgba(230,224,215,0.06)' : 'rgba(162,151,139,0.14)'} />
          )}
          <g stroke={isNight ? 'rgba(220,214,205,0.34)' : '#B8AEA1'} strokeWidth="1.8" strokeLinecap="round" opacity={landmark ? 0.5 : 0.7}>
            <line x1="34" y1="56" x2="108" y2="56" />
            <line x1="176" y1="68" x2="246" y2="68" />
            <line x1="28" y1="112" x2="90" y2="112" />
            <line x1="186" y1="118" x2="248" y2="118" />
          </g>
        </>
      )}
    </g>
  );
}

/**
 * Layer 4: Foreground weather atmosphere particles + unified sleeping Zzz indicator (23:00-05:59).
 */
export function SceneForeground({ backdrop, isNight = false, isSleeping = false }: SceneLayerProps) {
  const rainColor = isNight ? 'rgba(186,208,224,0.65)' : COOL;
  const snowColor = isNight ? 'rgba(228,238,246,0.75)' : '#8CA3B0';

  return (
    <g aria-hidden="true">
      {(backdrop === 'rainy' || backdrop === 'stormy') && (
        <>
          <g className="cat-rain-drop">
            <line x1="60" y1="58" x2="55" y2="72" stroke={rainColor} strokeWidth="1.6" strokeLinecap="round" />
            <line x1="224" y1="62" x2="219" y2="76" stroke={rainColor} strokeWidth="1.6" strokeLinecap="round" />
            <line x1="46" y1="112" x2="41" y2="124" stroke={rainColor} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="238" y1="108" x2="233" y2="120" stroke={rainColor} strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g className="cat-rain-drop cat-rain-drop--delay">
            <line x1="88" y1="74" x2="83" y2="86" stroke={rainColor} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="202" y1="84" x2="197" y2="96" stroke={rainColor} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="72" y1="132" x2="67" y2="144" stroke={rainColor} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        </>
      )}

      {backdrop === 'snowy' && (
        <>
          <g className="cat-snow-flake">
            <SnowFlake cx={64} cy={52} r={5} color={snowColor} />
            <SnowFlake cx={218} cy={62} r={4.5} color={snowColor} />
            <circle cx={48} cy={110} r={2.2} fill={snowColor} />
            <circle cx={236} cy={118} r={2} fill={snowColor} />
          </g>
          <g className="cat-snow-flake cat-snow-flake--delay">
            <SnowFlake cx={196} cy={38} r={3.6} color={snowColor} />
            <SnowFlake cx={82} cy={126} r={3.5} color={snowColor} />
            <circle cx={96} cy={68} r={1.8} fill={snowColor} />
            <circle cx={208} cy={136} r={2.1} fill={snowColor} />
          </g>
        </>
      )}

      {backdrop === 'windy' && (
        <g className="cat-wind-sway">
          <path
            d="M214 96C220 90 228 92 232 86C228 94 222 98 214 96Z"
            fill="rgba(198,125,83,0.45)"
            stroke={WARM}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M64 118C70 113 77 114 80 110C77 117 72 120 64 118Z"
            fill="rgba(198,125,83,0.35)"
            stroke={WARM}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {backdrop === 'foggy' && (
        <g stroke={isNight ? 'rgba(220,214,205,0.32)' : '#C5BCB0'} strokeWidth="1.9" strokeLinecap="round" opacity="0.65">
          <line x1="44" y1="152" x2="112" y2="152" />
          <line x1="168" y1="158" x2="238" y2="158" />
          <line x1="92" y1="164" x2="188" y2="164" strokeOpacity="0.5" />
        </g>
      )}

      {isSleeping && (
        <g className="cat-zzz">
          <path
            d="M174 74H182L174 82H182"
            stroke={isNight ? 'rgba(232,199,148,0.82)' : 'rgba(122,112,103,0.65)'}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M186 64H191L186 69H191"
            stroke={isNight ? 'rgba(232,199,148,0.55)' : 'rgba(122,112,103,0.45)'}
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  );
}

function SnowFlake({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  const d = r * 0.7;
  return (
    <path
      d={`M${cx} ${cy - r}V${cy + r}M${cx - r} ${cy}H${cx + r}M${cx - d} ${cy - d}L${cx + d} ${cy + d}M${cx + d} ${cy - d}L${cx - d} ${cy + d}`}
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  );
}
