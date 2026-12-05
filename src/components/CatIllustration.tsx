import type { CatMood } from '../domain/types';

interface CatIllustrationProps {
  mood: CatMood;
  className?: string;
}

const INK = '#2F2A26';
const WARM = '#C67D53';
const COOL = '#6E8594';
const MUTED = '#B9AEA0';

const MOOD_ARIA_LABEL: Record<CatMood, string> = {
  sunny_day: '晒太阳眯眼的小猫',
  sunny_night: '在弯月下打盹的小猫',
  cloudy: '揣手看云的小猫',
  rainy: '撑着小伞听雨的小猫',
  windy: '压低耳朵迎风的小猫',
  chilly: '裹着围巾缩成一团的小猫',
  snowy: '戴着围巾看飘雪的小猫',
  stormy: '躲在屋檐下探头的小猫',
  foggy: '在薄雾中微眯眼张望的小猫',
  unknown: '安静坐着的小猫',
};

export function CatIllustration({ mood, className = 'cat-illustration' }: CatIllustrationProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 176"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={MOOD_ARIA_LABEL[mood]}
    >
      {/* Subtle ground baseline */}
      <line
        x1="46"
        y1="152"
        x2="174"
        y2="152"
        stroke={MUTED}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray={mood === 'rainy' ? '28 8 42 8 34' : undefined}
      />

      {mood === 'sunny_day' && <SunnyDayCat />}
      {mood === 'sunny_night' && <SunnyNightCat />}
      {mood === 'cloudy' && <CloudyCat />}
      {mood === 'rainy' && <RainyCat />}
      {mood === 'windy' && <WindyCat />}
      {mood === 'chilly' && <ChillyCat />}
      {mood === 'snowy' && <SnowyCat />}
      {mood === 'stormy' && <StormyCat />}
      {mood === 'foggy' && <FoggyCat />}
      {mood === 'unknown' && <CalmSittingCat />}
    </svg>
  );
}

/** 1. 晴天白天：暖阳 + 眯眼晒太阳惬意摆尾 */
function SunnyDayCat() {
  return (
    <>
      <g className="cat-sun-rays">
        <circle cx="48" cy="40" r="10.5" stroke={WARM} strokeWidth="2.1" />
        <path
          d="M48 22V25M48 55V58M30 40H33M63 40H66M35.3 27.3L37.5 29.5M58.5 50.5L60.7 52.7M60.7 27.3L58.5 29.5M37.5 50.5L35.3 52.7"
          stroke={WARM}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      <g className="cat-breathe">
        {/* Tail */}
        <path
          className="cat-tail"
          d="M142 142C162 142 170 128 166 113C163 103 156 102 153 108"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Sitting loaf body */}
        <path
          d="M78 152C75 130 81 108 93 99M141 152C145 129 139 108 127 99"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Head & ears */}
        <path
          d="M87 98C84 85 88 73 91 65L101 76C106 74.5 114 74.5 119 76L129 65C132 73 136 85 133 98C129 107 120 111 110 111C100 111 91 107 87 98Z"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Happy squinting eyes */}
        <path
          d="M97 91C99.5 88.2 103.5 88.2 105.5 91M114.5 91C116.5 88.2 120.5 88.2 123 91"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Tiny nose & soft mouth */}
        <path d="M108.5 96L110 97.6L111.5 96" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M106 100.5C108 102 110 100.5 110 99C110 100.5 112 102 114 100.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        {/* Whiskers */}
        <path
          d="M84 93L72 91M84 98L73 100M136 93L148 91M136 98L147 100"
          stroke={INK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Tucked front paws */}
        <path d="M97 151C97 144 105 144 106 151M114 151C115 144 123 144 123 151" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    </>
  );
}

/** 2. 晴天夜晚：暖米白底上的弯月 + 蜷团打盹小猫 */
function SunnyNightCat() {
  return (
    <>
      {/* Crescent moon & two minimal stars */}
      <path
        d="M167 30C158 31.5 153 40 156 48.5C159 57 168 60.5 175.5 56.5C168.5 56.5 163 51.5 162.5 44C162 37.5 164 33 167 30Z"
        stroke={WARM}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M142 36V40M140 38H144" stroke={WARM} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="177" cy="40" r="1.2" fill={WARM} />

      {/* Subtle floating z */}
      <path
        className="cat-zzz"
        d="M126 78H133L126 85H133"
        stroke={MUTED}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Curled sleeping cat */}
      <g className="cat-breathe">
        <path
          d="M66 151C64 126 82 108 112 108C142 108 158 124 155 151"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Resting head tucked low */}
        <path
          d="M78 134C76 123 80 113 84 106L93 115C98 113.5 104 113.5 109 115L118 107C121 114 124 123 121 134C117 142 109 146 100 146C90 146 82 142 78 134Z"
          fill="#FAF6F0"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Closed sleeping eyes */}
        <path
          d="M89 128C91.5 130.5 95 130.5 97 128M104 128C106 130.5 109.5 130.5 112 128"
          stroke={INK}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Whiskers */}
        <path d="M76 130L66 129M76 135L67 137M122 131L132 130" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        {/* Tail curled in front */}
        <path
          d="M153 145C153 151 140 152 123 149"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

/** 3. 多云/阴天：简笔云朵 + 微微歪头揣手看天 */
function CloudyCat() {
  return (
    <>
      <path
        d="M138 48H172C177.5 48 181 44 181 39.5C181 35 177.2 31.5 172.5 31.5C171 25.5 165.5 21.5 159 21.5C151.8 21.5 146 26.8 145.3 33.6C140.5 34.2 136.5 37.8 136.5 42.3C136.5 45.8 138 48 138 48Z"
        stroke={MUTED}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M44 54H68C71.5 54 74 51.5 74 48.5C74 45.5 71.5 43.2 68.4 43.2C67.4 39.2 63.8 36.5 59.5 36.5C54.8 36.5 51 39.9 50.4 44.3C47 44.7 44 47.2 44 50.3C44 52.5 44 54 44 54Z" stroke={MUTED} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <CalmSittingCat tilt />
    </>
  );
}

/** 4. 雨天：细线条小伞 + 斜落雨丝 */
function RainyCat() {
  return (
    <>
      {/* Gentle rain drops */}
      <g className="cat-rain-drop">
        <line x1="56" y1="36" x2="52" y2="48" stroke={COOL} strokeWidth="1.7" strokeLinecap="round" />
        <line x1="164" y1="42" x2="160" y2="54" stroke={COOL} strokeWidth="1.7" strokeLinecap="round" />
        <line x1="48" y1="92" x2="44" y2="103" stroke={COOL} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g className="cat-rain-drop cat-rain-drop--delay">
        <line x1="176" y1="84" x2="172" y2="95" stroke={COOL} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="68" y1="62" x2="64" y2="72" stroke={COOL} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="150" y1="26" x2="146" y2="36" stroke={COOL} strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Minimal umbrella */}
      <path
        d="M68 68C73 40 94 28 116 28C138 28 158 40 163 68C153 63 142 63 134 68C124 63 108 63 98 68C89 63 78 63 68 68Z"
        stroke={COOL}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M116 23V28" stroke={COOL} strokeWidth="2" strokeLinecap="round" />
      {/* Umbrella handle held by cat */}
      <path d="M116 64V133C116 138 122 138 123 133" stroke={COOL} strokeWidth="1.9" strokeLinecap="round" />

      {/* Sitting cat underneath */}
      <g className="cat-breathe">
        <path
          d="M84 152C82 134 86 116 96 108M136 152C138 134 134 116 125 108"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M91 107C88 96 91 86 94 79L103 88C107.5 87 113.5 87 118 88L127 79C130 86 133 96 130 107C126 115 119 118 110.5 118C102 118 95 115 91 107Z"
          fill="#FAF6F0"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Calm dot eyes looking slightly up */}
        <circle cx="102" cy="100" r="1.8" fill={INK} />
        <circle cx="119" cy="100" r="1.8" fill={INK} />
        <path d="M109 105L110.5 106.5L112 105" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M88 103L78 102M88 107L79 109M133 103L143 102M133 107L142 109" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        {/* Tail tucked neatly */}
        <path d="M136 146C149 146 152 138 147 132" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      </g>
    </>
  );
}

/** 5. 大风：耳朵后压、尾巴与胡须顺风摆动 + 曲线风痕 */
function WindyCat() {
  return (
    <>
      {/* Wind lines */}
      <path
        d="M34 52H88C96 52 100 47 98 42C96 38 90 38 89 43"
        stroke={COOL}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M42 74H76M148 64H184C190 64 193 60 191 56"
        stroke={COOL}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M164 98C170 94 176 96 179 92" stroke={WARM} strokeWidth="1.6" strokeLinecap="round" />

      <g className="cat-wind-sway">
        {/* Swept tail */}
        <path
          d="M138 141C158 141 174 134 184 123"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Braced body */}
        <path
          d="M80 152C78 131 85 111 97 102M138 152C142 131 136 111 126 102"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Head with airplane/flattened ears */}
        <path
          d="M90 100C87 91 88 83 84 78L99 81C105 79 113 79 119 81L136 74C135 83 135 92 132 100C128 109 120 113 110 113C100 113 93 109 90 100Z"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Squinting against wind */}
        <path d="M98 94L104 96L98 98M121 94L115 96L121 98" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M108.5 101L110 102.5L111.5 101" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        {/* Blown whiskers */}
        <path d="M88 97L76 99M89 102L78 105M133 95L148 93M133 100L149 99" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        {/* Scarf tail fluttering */}
        <path
          d="M94 111C105 116 118 116 128 111C139 110 151 107 160 102"
          stroke={WARM}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

/** 6. 降温/偏冷：缩成圆团 + 暖陶土小围巾 */
function ChillyCat() {
  return (
    <>
      {/* Tiny breath puff */}
      <path
        className="cat-zzz"
        d="M72 95C66 95 63 91 65 87C67 84 72 85 73 88"
        stroke={MUTED}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      <g className="cat-breathe">
        {/* Compact loaf body */}
        <path
          d="M72 151C69 124 84 108 110 108C136 108 151 124 148 151"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Head nested snug into scarf */}
        <path
          d="M87 98C84 86 88 74 91 67L101 77C106 75.5 114 75.5 119 77L129 67C132 74 136 86 133 98C129 107 120 111 110 111C100 111 91 107 87 98Z"
          fill="#FAF6F0"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Cozy eyes */}
        <circle cx="101" cy="91" r="1.9" fill={INK} />
        <circle cx="119" cy="91" r="1.9" fill={INK} />
        <path d="M108.5 96L110 97.5L111.5 96" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M84 94L74 93M84 98L75 100M136 94L146 93M136 98L145 100" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        {/* Warm scarf */}
        <path
          d="M86 108C99 116 121 116 134 108C135 114 131 119 123 121C113 123 100 122 90 118C86 116 85 112 86 108Z"
          fill="#FAF6F0"
          stroke={WARM}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M123 120L128 134L118 135L116 122" stroke={WARM} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Tail tucked close */}
        <path d="M148 145C157 145 159 138 154 133" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      </g>
    </>
  );
}

/** 7. 降雪/冻雨：围巾小猫 + 细雪飘落 */
function SnowyCat() {
  return (
    <>
      <g className="cat-snow-flake">
        <Snowflake cx={60} cy={46} r={5} />
        <Snowflake cx={162} cy={56} r={4.5} />
        <circle cx={48} cy={88} r={2} fill={COOL} />
      </g>
      <g className="cat-snow-flake cat-snow-flake--delay">
        <Snowflake cx={146} cy={32} r={3.5} />
        <circle cx={174} cy={92} r={2} fill={COOL} />
        <circle cx={78} cy={66} r={1.8} fill={COOL} />
      </g>
      <ChillyCat />
    </>
  );
}

function Snowflake({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const d = r * 0.7;
  return (
    <path
      d={`M${cx} ${cy - r}V${cy + r}M${cx - r} ${cy}H${cx + r}M${cx - d} ${cy - d}L${cx + d} ${cy + d}M${cx + d} ${cy - d}L${cx - d} ${cy + d}`}
      stroke={COOL}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  );
}

/** 8. 雷暴：简笔屋檐 + 探头警觉小猫 + 细闪电 */
function StormyCat() {
  return (
    <>
      {/* Storm cloud + minimal lightning */}
      <path
        d="M140 44H174C179 44 182 40.5 182 36.5C182 32.5 178.5 29.5 174 29.5C172.5 24 167.5 20.5 161.5 20.5C155 20.5 149.8 25 149 31.2C144.5 31.8 141 35 141 39C141 42 140 44 140 44Z"
        stroke={COOL}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M161 48L155 59H162L157 70"
        stroke={WARM}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Minimal shelter eave / box roof */}
      <path
        d="M52 84L108 62L156 84"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="62" y1="80" x2="62" y2="152" stroke={MUTED} strokeWidth="1.7" strokeLinecap="round" />

      {/* Alert peeking cat under shelter */}
      <g className="cat-breathe">
        <path
          d="M84 152C83 135 88 120 97 113M132 152C133 135 128 120 120 113"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M90 112C88 100 91 89 94 81L103 92C107 90.5 112 90.5 116 92L125 81C128 89 131 100 128 112C125 120 118 123 109 123C100 123 93 120 90 112Z"
          fill="#FAF6F0"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Wide alert eyes */}
        <circle cx="102" cy="105" r="2.3" stroke={INK} strokeWidth="1.6" />
        <circle cx="117" cy="105" r="2.3" stroke={INK} strokeWidth="1.6" />
        <circle cx="102.5" cy="105" r="0.9" fill={INK} />
        <circle cx="117.5" cy="105" r="0.9" fill={INK} />
        <path d="M108 111L109.5 112.5L111 111" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M88 109L78 108M88 113L79 115M130 109L140 108M130 113L139 115" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </>
  );
}

/** 9. 大雾：水平淡雾线 + 探头微眯眼小猫 */
function FoggyCat() {
  return (
    <>
      <CalmSittingCat squint />
      <g stroke={MUTED} strokeWidth="1.8" strokeLinecap="round" opacity="0.85">
        <line x1="42" y1="62" x2="94" y2="62" />
        <line x1="138" y1="74" x2="182" y2="74" />
        <line x1="36" y1="126" x2="88" y2="126" />
        <line x1="134" y1="134" x2="184" y2="134" />
        <line x1="66" y1="142" x2="146" y2="142" strokeOpacity="0.65" />
      </g>
    </>
  );
}

/** 平静坐姿基础款（用于多云、大雾、未知状态兜底） */
function CalmSittingCat({ tilt = false, squint = false }: { tilt?: boolean; squint?: boolean }) {
  return (
    <g className="cat-breathe">
      <path
        className="cat-tail"
        d="M140 144C157 144 164 134 161 122C159 115 153 115 151 120"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M79 152C77 130 82 110 94 101M140 152C143 130 138 110 126 101"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <g transform={tilt ? 'rotate(-4 110 94)' : undefined}>
        <path
          d="M87 99C84 87 88 74 91 66L101 77C106 75.5 114 75.5 119 77L129 66C132 74 136 87 133 99C129 108 120 112 110 112C100 112 91 108 87 99Z"
          fill="#FAF6F0"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {squint ? (
          <path d="M97 92H105M115 92H123" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="101" cy="91" r="1.9" fill={INK} />
            <circle cx="119" cy="91" r="1.9" fill={INK} />
          </>
        )}
        <path d="M108.5 97L110 98.5L111.5 97" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M106 101.5C108 103 110 101.5 110 100C110 101.5 112 103 114 101.5" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        <path
          d="M84 95L73 94M84 99L74 101M136 95L147 94M136 99L146 101"
          stroke={INK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
      <path d="M98 151C98 145 106 145 107 151M113 151C114 145 122 145 122 151" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
    </g>
  );
}
