import type { ActiveCityLandmarkId } from '../../domain/petSchedule';
import type { LandmarkPalette } from './landmarkPalette';

interface CoreLandmarkProps {
  landmark: ActiveCityLandmarkId;
  p: LandmarkPalette;
  isNight: boolean;
}

/**
 * Colored simplified picture-book architectural illustrations (24 core cities:
 * 4 municipalities, 3 HK/MO/TW, top Tier-1/Tier-2 & coastal cities).
 * Anchored neatly on left (x 18..90) and right (x 190..262) wings along y=160.
 */
export function CityLandmarksCoreSvg({ landmark, p, isNight }: CoreLandmarkProps) {
  switch (landmark) {
    // 1. 北京：故宫朱红宫墙、汉白玉台基、琉璃明黄重檐太和殿与角楼
    case 'beijing':
      return (
        <g>
          {/* Left: Forbidden City Corner Watchtower (角楼) */}
          <rect x="26" y="150" width="50" height="10" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <rect x="31" y="136" width="40" height="14" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M24 137 Q51 131, 78 137 L69 128 H33 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M32 128 Q51 121, 70 128 L60 117 H42 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <rect x="47" y="142" width="8" height="8" rx="4" fill={isNight ? p.glow : p.ochre} stroke={p.ink} strokeWidth="0.9" />
          {/* Right: Hall of Supreme Harmony (太和殿重檐庑殿顶) */}
          <rect x="196" y="151" width="58" height="9" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <line x1="202" y1="155" x2="248" y2="155" stroke={p.ink} strokeWidth="0.8" strokeDasharray="4 4" />
          <rect x="202" y="137" width="46" height="14" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M194 138 Q225 133, 256 138 L247 129 H203 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M203 129 Q225 122, 247 129 L238 119 H212 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <line x1="212" y1="119" x2="238" y2="119" stroke={p.ink} strokeWidth="1.5" strokeLinecap="round" />
          {[212, 221, 229, 238].map((wx) => (
            <rect key={wx} x={wx} y="142" width="3.5" height="6" rx="1" fill={isNight ? p.glow : p.gold} opacity={isNight ? 0.9 : 0.7} />
          ))}
        </g>
      );

    // 2. 上海：玫瑰粉东方明珠 + 蓝灰陆家嘴摩天群 + 外滩砂岩复古钟楼
    case 'shanghai':
      return (
        <g>
          {/* Left: Bund heritage sandstone clock tower */}
          <rect x="24" y="139" width="46" height="21" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M36 139 V128 L47 119 L58 128 V139 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M35 129 L47 118 L59 129 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round" />
          <circle cx="47" cy="133" r="3.4" fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.9" />
          {[30, 38, 54, 62].map((wx) => (
            <rect key={wx} x={wx} y="145" width="3.5" height="6" rx="1" fill={isNight ? p.glow : p.cream} opacity={isNight ? 0.85 : 0.7} />
          ))}
          {/* Right: Lujiazui glass towers + Oriental Pearl Tower */}
          <rect x="196" y="128" width="14" height="32" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <path d="M242 160 V112 L254 106 V160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round" />
          <line x1="226" y1="86" x2="226" y2="160" stroke={p.slate} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M216 160 L224 139 M236 160 L228 139" stroke={p.slate} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="226" cy="138" r="6.8" fill={p.rose} stroke={p.ink} strokeWidth="1.2" />
          <circle cx="226" cy="117" r="4.6" fill={p.rose} stroke={p.ink} strokeWidth="1.2" />
          <circle cx="226" cy="102" r="2.5" fill={p.gold} stroke={p.ink} strokeWidth="1.05" />
          <circle cx="226" cy="136.5" r="2" fill={isNight ? p.glow : p.cream} opacity="0.7" />
          {isNight && <circle cx="226" cy="86" r="1.6" fill={p.glow} />}
        </g>
      );

    // 3. 广州：广州塔「小蛮腰」藕粉紫渐变塔身 + 岭南暖黄骑楼拱廊
    case 'guangzhou':
      return (
        <g>
          {/* Left: Lingnan arcade shophouse (骑楼) */}
          <rect x="24" y="138" width="48" height="22" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M22 138 Q48 131, 74 138 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round" />
          {[31, 43, 55].map((ax) => (
            <path key={ax} d={`M${ax} 160 V150 A4.5 4.5 0 0 1 ${ax + 9} 150 V160 Z`} fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.95" opacity={isNight ? 0.72 : 0.85} />
          ))}
          {/* Right: Canton Tower (广州塔) */}
          <path
            d="M216 160 C220 140, 223.8 128, 224 118 C223.8 109, 222.2 101, 221.4 95 H232.6 C231.8 101, 230.2 109, 230 118 C230.2 128, 234 140, 238 160 Z"
            fill={p.rose}
            stroke={p.ink}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <line x1="227" y1="78" x2="227" y2="95" stroke={p.slate} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M221 106 L232 115 M232 106 L221 115 M222 127 L234 139 M233 127 L220 139" stroke={p.cream} strokeWidth="1.05" opacity="0.65" />
          <line x1="223.5" y1="118" x2="230.5" y2="118" stroke={p.gold} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="227" cy="78" r="1.8" fill={isNight ? p.glow : p.gold} />
        </g>
      );

    // 4. 深圳：海蓝春笋大厦 + 平安金融中心尖塔
    case 'shenzhen':
      return (
        <g>
          {/* Left: Ping An Finance Centre (平安金融中心) */}
          <path d="M35 160 L40 108 L47 93 L54 108 L59 160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M47 93 V160" stroke={p.cream} strokeWidth="1.2" opacity="0.55" />
          <line x1="47" y1="84" x2="47" y2="93" stroke={p.slate} strokeWidth="1.5" strokeLinecap="round" />
          <rect x="61" y="135" width="13" height="25" fill={p.slateSoft} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: China Resources Tower "Spring Bamboo" (春笋) */}
          <path d="M213 160 C213 131, 218 109, 228 94 C238 109, 243 131, 243 160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.25" strokeLinejoin="round" />
          <path d="M217 146 Q228 143, 239 146 M219 133 Q228 130, 237 133 M221 120 Q228 118, 235 120" stroke={p.cream} strokeWidth="1.1" fill="none" opacity="0.68" />
          <path d="M228 94 V160" stroke={p.ink} strokeWidth="0.9" opacity="0.35" />
          {isNight && (
            <>
              <circle cx="47" cy="84" r="1.5" fill={p.glow} />
              <circle cx="228" cy="95" r="1.6" fill={p.glow} />
            </>
          )}
        </g>
      );

    // 5. 天津：天津之眼海蓝摩天轮 + 意风砖红洋楼
    case 'tianjin':
      return (
        <g>
          {/* Left: Italian-style red brick villa */}
          <rect x="24" y="136" width="38" height="24" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" />
          <path d="M21 136 L43 123 L65 136 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <rect x="38" y="144" width="9" height="16" rx="4.5" fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.9" />
          {/* Right: Tianjin Eye Ferris Wheel over Yongle Bridge */}
          <path d="M194 160 Q226 146, 258 160" fill={p.ochre} stroke={p.ink} strokeWidth="1.2" />
          <circle cx="226" cy="123" r="22" fill="none" stroke={p.blue} strokeWidth="2.4" />
          <circle cx="226" cy="123" r="22" fill="none" stroke={p.ink} strokeWidth="1" />
          <path d="M226 101 V145 M204 123 H248 M210.5 107.5 L241.5 138.5 M241.5 107.5 L210.5 138.5" stroke={p.slate} strokeWidth="1" opacity="0.65" />
          <path d="M216 153 L226 123 L236 153" fill="none" stroke={p.slate} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="226" cy="123" r="3.5" fill={p.gold} stroke={p.ink} strokeWidth="1" />
          {[
            [226, 101, p.rose],
            [248, 123, p.gold],
            [204, 123, p.jade],
            [241, 108, p.terracotta],
            [211, 108, p.gold],
          ].map(([cx, cy, c], i) => (
            <circle key={i} cx={cx as number} cy={cy as number} r="2.4" fill={isNight ? p.glow : (c as string)} stroke={p.ink} strokeWidth="0.7" />
          ))}
        </g>
      );

    // 6. 重庆：洪崖洞层叠木构暖灯吊脚楼 + 珊瑚红千厮门斜拉大桥
    case 'chongqing':
      return (
        <g>
          {/* Left: Qiansimen cable-stayed bridge (珊瑚红桥塔) */}
          <path d="M20 151 H84" stroke={p.slate} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M44 160 L50 112 L56 160 Z" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M50 118 L24 151 M50 124 L34 151 M50 118 L78 151 M50 124 L66 151" stroke={p.ochre} strokeWidth="1" opacity="0.75" />
          {/* Right: Hongyadong stilted wooden pavilions (洪崖洞) */}
          <rect x="200" y="146" width="54" height="14" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M196 146 Q227 141, 258 146 L252 141 H202 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          <rect x="206" y="131" width="42" height="10" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" />
          <path d="M201 131 Q227 126, 253 131 L246 125 H208 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          <rect x="214" y="118" width="26" height="7" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <path d="M210 118 Q227 112, 244 118 L236 111 H218 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          {/* Signature warm amber Hongyadong lantern glow */}
          {[208, 218, 228, 238, 246].map((lx) => (
            <circle key={lx} cx={lx} cy="152" r="2" fill={p.glow} />
          ))}
          {[215, 227, 239].map((lx) => (
            <circle key={lx} cx={lx} cy="136" r="1.8" fill={p.glow} />
          ))}
        </g>
      );

    // 7. 香港：中银大厦蓝灰几何菱格 + 维港天际线
    case 'hong-kong':
      return (
        <g>
          {/* Left: IFC & Victoria Harbour skyline */}
          <rect x="24" y="130" width="16" height="30" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <path d="M43 160 V118 L49 112 L55 118 V160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <rect x="58" y="138" width="14" height="22" fill={p.rose} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: Bank of China Tower (中银大厦) */}
          <path d="M212 160 V102 L238 118 V160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.25" strokeLinejoin="round" />
          <path d="M212 132 L238 118 M212 132 L238 146 M212 160 L238 146 M212 102 L225 125" stroke={p.cream} strokeWidth="1.35" opacity="0.85" />
          <line x1="218" y1="87" x2="218" y2="105" stroke={p.slate} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="227" y1="93" x2="227" y2="111" stroke={p.slate} strokeWidth="1.5" strokeLinecap="round" />
          {isNight && (
            <>
              <circle cx="218" cy="87" r="1.5" fill={p.glow} />
              <circle cx="49" cy="113" r="1.4" fill={p.glow} />
            </>
          )}
        </g>
      );

    // 8. 澳门：大三巴牌坊暖砂岩巴洛克立面 + 石阶
    case 'macau':
      return (
        <g>
          {/* Left: Portuguese pastel house */}
          <rect x="24" y="137" width="38" height="23" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          <path d="M21 137 L43 128 L65 137 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" />
          <rect x="31" y="143" width="6" height="8" rx="3" fill={p.cream} stroke={p.ink} strokeWidth="0.85" />
          <rect x="49" y="143" width="6" height="8" rx="3" fill={p.cream} stroke={p.ink} strokeWidth="0.85" />
          {/* Right: Ruins of St. Paul's (大三巴牌坊) */}
          <path d="M202 160 V128 H250 V160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.2" />
          <path d="M209 128 V116 H243 V128 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M216 116 L226 105 L236 116 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M226 98 V105 M223 101 H229" stroke={p.ink} strokeWidth="1.4" strokeLinecap="round" />
          {/* Iconic arched portal & niches */}
          <path d="M221 160 V147 A5 5 0 0 1 231 147 V160 Z" fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="1" />
          <rect x="208" y="145" width="6" height="9" rx="3" fill={p.cream} stroke={p.ink} strokeWidth="0.9" />
          <rect x="238" y="145" width="6" height="9" rx="3" fill={p.cream} stroke={p.ink} strokeWidth="0.9" />
          <rect x="223" y="120" width="6" height="7" rx="3" fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.85" />
        </g>
      );

    // 9. 台北：青玉色台北 101 八节竹节高塔
    case 'taipei':
      return (
        <g>
          {/* Left: Distant Elephant Mountain & low city */}
          <path d="M18 160 Q48 134, 82 160 Z" fill={p.leaf} opacity="0.55" />
          <rect x="28" y="144" width="18" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1.05" />
          <rect x="50" y="138" width="16" height="22" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          {/* Right: Taipei 101 jade-green bamboo tiers */}
          <path d="M215 160 L218 145 H238 L241 160 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M216 145 L219 135 H237 L240 145 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M217 135 L220 125 H236 L239 135 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M218 125 L221 115 H235 L238 125 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M219 115 L222 105 H234 L237 115 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <rect x="224" y="97" width="8" height="8" fill={p.blue} stroke={p.ink} strokeWidth="1.05" />
          <line x1="228" y1="84" x2="228" y2="97" stroke={p.slate} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="228" cy="140" r="2.1" fill={p.gold} />
          {isNight && <circle cx="228" cy="84" r="1.6" fill={p.glow} />}
        </g>
      );

    // 10. 杭州：西湖赭棕雷峰塔 + 断桥浅碧柳岸
    case 'hangzhou':
      return (
        <g>
          {/* Left: Broken Bridge (断桥) & weeping willow */}
          <path d="M20 160 Q50 142, 80 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.2" />
          <path d="M36 160 Q50 150, 64 160 Z" fill={p.blue} opacity="0.65" />
          <path d="M26 160 C27 146, 29 134, 34 128 M34 128 C38 134, 39 142, 38 150 M34 128 C30 135, 29 143, 30 149" fill="none" stroke={p.leaf} strokeWidth="1.8" strokeLinecap="round" />
          {/* Right: Leifeng Pagoda (雷峰塔) */}
          <rect x="213" y="148" width="28" height="12" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M208 148 H246 L240 141 H214 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round" />
          <rect x="216" y="135" width="22" height="6" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <path d="M212 135 H242 L237 128 H217 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round" />
          <rect x="219" y="122" width="16" height="6" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <path d="M216 122 H238 L227 111 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round" />
          <line x1="227" y1="104" x2="227" y2="111" stroke={p.gold} strokeWidth="1.6" strokeLinecap="round" />
          {isNight && <circle cx="227" cy="144" r="1.6" fill={p.glow} />}
        </g>
      );

    // 11. 南京：鹅黄鸡鸣古寺药师佛塔 + 秦淮夫子庙牌坊与梧桐
    case 'nanjing':
      return (
        <g>
          {/* Left: Confucius Temple Archway (夫子庙牌坊) */}
          <path d="M32 160 V135 M44 160 V131 M58 160 V131 M70 160 V135" stroke={p.vermilion} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M27 136 Q51 131, 75 136 L70 131 H32 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.05" />
          <path d="M38 131 Q51 124, 64 131 L60 125 H42 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.05" />
          <rect x="46" y="136" width="10" height="5" fill={p.gold} stroke={p.ink} strokeWidth="0.8" />
          {/* Right: Jiming Temple yellow walls & pagoda (鸡鸣寺) */}
          <rect x="212" y="144" width="32" height="16" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          <path d="M208 144 Q228 139, 248 144 L242 138 H214 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          <rect x="218" y="128" width="20" height="10" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          <path d="M214 128 Q228 123, 242 128 L236 121 H220 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          <path d="M220 121 L228 109 L236 121 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          <circle cx="204" cy="148" r="6" fill={p.blush} opacity="0.85" />
        </g>
      );

    // 12. 苏州：江南粉墙黛瓦月洞门 + 虎丘斜塔
    case 'suzhou':
      return (
        <g>
          {/* Left: Jiangnan garden white wall, dark tiles & moon gate (月洞门) */}
          <rect x="24" y="133" width="48" height="27" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M20 133 Q48 126, 76 133 L70 127 H26 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" />
          <circle cx="48" cy="150" r="9.5" fill={p.leaf} opacity="0.55" stroke={p.ink} strokeWidth="1.15" />
          <path d="M44 158 L46 143 M51 158 L50 146" stroke={p.leaf} strokeWidth="1.4" strokeLinecap="round" />
          {/* Right: Tiger Hill Leaning Pagoda (虎丘塔, subtle iconic 3° tilt anchored 2px below horizon) */}
          <g transform="rotate(3 228 160)">
            <rect x="216" y="146" width="24" height="16" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
            <path d="M212 146 H244 L239 140 H217 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.05" />
            <rect x="218" y="131" width="20" height="9" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
            <path d="M215 131 H241 L237 125 H219 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.05" />
            <rect x="220" y="117" width="16" height="8" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
            <path d="M218 117 H238 L228 106 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.05" />
          </g>
        </g>
      );

    // 13. 成都：翠竹林 + 安顺廊桥飞檐朱柱
    case 'chengdu':
      return (
        <g>
          {/* Left: Sichuan emerald bamboo grove (翠竹) */}
          <path d="M34 160 L37 112 M44 160 L47 120 M54 160 L53 128" stroke={p.leaf} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M36 124 L26 120 M37 132 L45 127 M46 130 L56 126 M45 142 L36 139" stroke={p.leaf} strokeWidth="1.8" strokeLinecap="round" />
          {/* Right: Anshun Covered Bridge (安顺廊桥) */}
          <path d="M192 160 V148 H258 V160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <path d="M204 160 A7 7 0 0 1 218 160 M232 160 A7 7 0 0 1 246 160" fill={p.blue} stroke={p.ink} strokeWidth="1" />
          <rect x="200" y="137" width="50" height="11" fill={p.vermilion} stroke={p.ink} strokeWidth="1.1" />
          <path d="M194 137 Q225 131, 256 137 L247 128 H203 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" />
          <path d="M212 128 Q225 119, 238 128 L231 119 H219 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.1" />
          {[208, 225, 242].map((lx) => (
            <circle key={lx} cx={lx} cy="142.5" r="1.8" fill={isNight ? p.glow : p.gold} />
          ))}
        </g>
      );

    // 14. 武汉：鎏金三层飞檐黄鹤楼 + 武汉长江大桥
    case 'wuhan':
      return (
        <g>
          {/* Left: Yangtze River steel truss bridge (长江大桥) */}
          <rect x="20" y="146" width="60" height="6" fill={p.slate} stroke={p.ink} strokeWidth="1" />
          <path d="M24 152 L32 146 L40 152 L48 146 L56 152 L64 146 L72 152" stroke={p.cream} strokeWidth="0.9" fill="none" opacity="0.65" />
          <rect x="30" y="136" width="8" height="24" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <rect x="64" y="136" width="8" height="24" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          {/* Right: Yellow Crane Tower (黄鹤楼) */}
          <rect x="206" y="149" width="42" height="11" fill={p.vermilion} stroke={p.ink} strokeWidth="1.1" />
          <path d="M198 149 Q227 143, 256 149 L247 141 H207 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <rect x="210" y="134" width="34" height="7" fill={p.vermilion} stroke={p.ink} strokeWidth="1.1" />
          <path d="M203 134 Q227 128, 251 134 L243 126 H211 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <rect x="215" y="120" width="24" height="6" fill={p.vermilion} stroke={p.ink} strokeWidth="1.05" />
          <path d="M209 120 Q227 114, 245 120 L227 106 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <circle cx="227" cy="105" r="2" fill={isNight ? p.glow : p.gold} />
        </g>
      );

    // 15. 西安：古砖赭黄大雁塔 + 青灰古城墙垛口
    case 'xian':
      return (
        <g>
          {/* Left: Xi'an Ancient City Wall battlements (古城墙) */}
          <path d="M20 160 V141 H28 V146 H36 V141 H44 V146 H52 V141 H60 V146 H68 V141 H76 V160 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M41 160 V151 A7 7 0 0 1 55 151 V160 Z" fill={p.vermilion} stroke={p.ink} strokeWidth="1" />
          <circle cx="32" cy="151" r="1.8" fill={isNight ? p.glow : p.vermilion} />
          <circle cx="64" cy="151" r="1.8" fill={isNight ? p.glow : p.vermilion} />
          {/* Right: Giant Wild Goose Pagoda (大雁塔) */}
          <path d="M211 160 L214 146 H242 L245 160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M214 146 L217 134 H239 L242 146 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M217 134 L220 123 H236 L239 134 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M220 123 L223 113 H233 L236 123 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M222 113 L228 103 L234 113 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          {[152, 140, 128, 118].map((wy) => (
            <rect key={wy} x="226" y={wy} width="4" height="5" rx="2" fill={isNight ? p.glow : p.vermilion} />
          ))}
        </g>
      );

    // 16. 长沙：岳麓山爱晚亭红柱绿瓦 + 霜红枫叶
    case 'changsha':
      return (
        <g>
          {/* Left: Yuelu Mountain autumn red maples (岳麓红枫) */}
          <path d="M36 160 V142 M56 160 V145" stroke={p.ochre} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="36" cy="136" r="10" fill={p.terracotta} stroke={p.ink} strokeWidth="1.05" />
          <circle cx="56" cy="140" r="8.5" fill={p.vermilion} stroke={p.ink} strokeWidth="1.05" />
          <circle cx="46" cy="132" r="7" fill={p.gold} opacity="0.85" />
          {/* Right: Aiwan Pavilion (爱晚亭) */}
          <rect x="206" y="153" width="42" height="7" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M212 153 V137 M222 153 V137 M232 153 V137 M242 153 V137" stroke={p.vermilion} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M200 138 Q227 131, 254 138 L245 129 H209 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M209 129 Q227 121, 245 129 L227 115 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <rect x="223" y="138" width="8" height="4.5" fill={p.gold} stroke={p.ink} strokeWidth="0.8" />
        </g>
      );

    // 17. 青岛：栈桥八角回澜阁 + 经典红瓦奶油墙海湾
    case 'qingdao':
      return (
        <g>
          {/* Left: Red-roofed Bavarian villas by the bay (红瓦绿树) */}
          <rect x="22" y="139" width="24" height="21" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M19 139 L34 127 L49 139 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" />
          <rect x="48" y="144" width="22" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M45 144 L59 134 L73 144 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" />
          <circle cx="72" cy="152" r="7" fill={p.leaf} opacity="0.8" />
          {/* Right: Zhanqiao Pier & Huilan Pavilion (栈桥回澜阁) */}
          <path d="M192 156 H258 V160 H192 Z" fill={p.blue} opacity="0.7" />
          <rect x="213" y="142" width="28" height="14" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M206 142 Q227 136, 248 142 L241 134 H213 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          <path d="M213 134 Q227 128, 241 134 L227 121 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          <circle cx="227" cy="120" r="1.8" fill={isNight ? p.glow : p.terracotta} />
        </g>
      );

    // 18. 厦门：鼓浪屿橘红穹顶八卦楼 + 南国椰湾
    case 'xiamen':
      return (
        <g>
          {/* Left: Coastal palm trees (鹭岛椰风) */}
          <path d="M36 160 Q38 142, 42 126" fill="none" stroke={p.ochre} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42 126 Q31 122, 24 129 M42 126 Q34 117, 29 119 M42 126 Q52 120, 60 127 M42 126 Q50 116, 55 119" fill="none" stroke={p.leaf} strokeWidth="2" strokeLinecap="round" />
          <path d="M20 157 Q50 152, 80 158" fill="none" stroke={p.blue} strokeWidth="2" opacity="0.65" />
          {/* Right: Gulangyu Bagua Mansion (鼓浪屿八卦楼红穹顶) */}
          <rect x="204" y="138" width="46" height="22" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M210 138 V160 M220 138 V160 M234 138 V160 M244 138 V160" stroke={p.terracotta} strokeWidth="1.6" />
          <path d="M212 138 C212 122, 219 116, 227 116 C235 116, 242 122, 242 138 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.2" />
          <line x1="227" y1="109" x2="227" y2="116" stroke={p.gold} strokeWidth="1.7" strokeLinecap="round" />
          <rect x="223" y="145" width="8" height="15" rx="4" fill={isNight ? p.glow : p.ochre} stroke={p.ink} strokeWidth="0.9" />
        </g>
      );

    // 19. 大连：星海湾海蓝悬索大桥 + 欧式尖顶钟楼
    case 'dalian':
      return (
        <g>
          {/* Left: Russian-style pointed spire tower */}
          <rect x="28" y="136" width="28" height="24" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M33 136 L42 112 L51 136 Z" fill={p.rose} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <circle cx="42" cy="144" r="3.2" fill={isNight ? p.glow : p.gold} stroke={p.ink} strokeWidth="0.85" />
          {/* Right: Xinghai Bay Cross-Sea Suspension Bridge (星海湾大桥) */}
          <path d="M192 153 H262" stroke={p.slate} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="208" y="122" width="5" height="38" fill={p.blue} stroke={p.ink} strokeWidth="1" />
          <rect x="242" y="122" width="5" height="38" fill={p.blue} stroke={p.ink} strokeWidth="1" />
          <path d="M194 152 Q204 140, 210.5 124 Q227.5 148, 244.5 124 Q252 140, 260 152" fill="none" stroke={p.blue} strokeWidth="1.8" />
          <path d="M194 158 Q227 154, 260 158" fill="none" stroke={p.blue} strokeWidth="2" opacity="0.6" />
        </g>
      );

    // 20. 宁波：天一阁青瓦书楼 + 老外滩砖红尖顶教堂
    case 'ningbo':
      return (
        <g>
          {/* Left: Tianyi Pavilion Library (天一阁) */}
          <rect x="24" y="142" width="46" height="18" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M19 142 Q47 136, 75 142 L68 134 H26 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" />
          <path d="M26 134 Q47 127, 68 134 L60 126 H34 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          <rect x="42" y="147" width="10" height="13" fill={p.ochre} stroke={p.ink} strokeWidth="0.9" />
          {/* Right: Ningbo Old Bund Gothic Church (老外滩天主堂) */}
          <rect x="210" y="138" width="34" height="22" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" />
          <rect x="221" y="120" width="12" height="18" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" />
          <path d="M220 120 L227 101 L234 120 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M224 160 V148 A3 3 0 0 1 230 148 V160 Z" fill={isNight ? p.glow : p.cream} />
        </g>
      );

    // 21. 无锡：鼋头渚太湖帆影 + 粉樱古亭
    case 'wuxi':
      return (
        <g>
          {/* Left: Taihu Lake classic wooden sailboat (太湖帆影) */}
          <path d="M26 154 H66 L58 160 H34 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <path d="M46 154 V120 L62 148 H46 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M44 154 V127 L31 149 H44 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.05" strokeLinejoin="round" />
          <path d="M20 160 Q48 156, 76 160" stroke={p.blue} strokeWidth="2" fill="none" opacity="0.7" />
          {/* Right: Yuantouzhu Cherry Blossoms & Pavilion (鼋头渚樱花亭) */}
          <circle cx="206" cy="144" r="9" fill={p.blush} stroke={p.ink} strokeWidth="1" />
          <circle cx="248" cy="146" r="8" fill={p.blush} stroke={p.ink} strokeWidth="1" />
          <rect x="215" y="144" width="24" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M210 144 Q227 137, 244 144 L227 130 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" />
        </g>
      );

    // 22. 佛山：岭南祖庙青砖镬耳屋山墙 + 陶塑金脊
    case 'foshan':
      return (
        <g>
          {/* Left & Right: Signature Lingnan Wok-Ear Gables (镬耳屋) */}
          <path d="M24 160 V137 C24 128, 36 128, 36 137 V141 H56 V137 C56 128, 68 128, 68 137 V160 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <rect x="34" y="144" width="24" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1" />
          <line x1="28" y1="133" x2="64" y2="133" stroke={p.gold} strokeWidth="2" strokeLinecap="round" />
          {/* Right: Ancestral Temple ornate ceramic ridge (祖庙) */}
          <rect x="204" y="143" width="46" height="17" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M198 143 Q227 137, 256 143 L247 134 H207 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M207 134 Q227 127, 247 134 L240 127 H214 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          <circle cx="215" cy="126" r="2.2" fill={p.gold} />
          <circle cx="239" cy="126" r="2.2" fill={p.gold} />
        </g>
      );

    // 23. 东莞：可园岭南翠亭 + 国贸中心双塔
    case 'dongguan':
      return (
        <g>
          {/* Left: Keyuan Lingnan Garden Pavilion (可园) */}
          <rect x="28" y="144" width="38" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M23 144 Q47 138, 71 144 L64 136 H30 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M30 136 Q47 129, 64 136 L47 124 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          {/* Right: Dongguan International Trade Center Twin Towers (国贸双塔) */}
          <path d="M208 160 V102 L222 96 V160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M228 160 V116 L242 110 V160 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <line x1="215" y1="100" x2="215" y2="160" stroke={p.cream} strokeWidth="1.1" opacity="0.55" />
          {isNight && <circle cx="215" cy="99" r="1.6" fill={p.glow} />}
        </g>
      );

    // 24. 三亚：凤凰岛流线帆形地标 + 南海双椰树灯塔
    case 'sanya':
      return (
        <g>
          {/* Left: Tropical twin palms & sea wave (南海椰林) */}
          <path d="M30 160 Q33 140, 38 122 M54 160 Q52 146, 56 134" fill="none" stroke={p.ochre} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M38 122 Q27 119, 21 126 M38 122 Q48 117, 56 124 M56 134 Q47 131, 42 137 M56 134 Q64 130, 70 136" fill="none" stroke={p.leaf} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M20 158 Q48 153, 76 158" stroke={p.blue} strokeWidth="2.2" fill="none" opacity="0.7" />
          {/* Right: Phoenix Island iconic sail towers (凤凰岛) */}
          <path d="M204 160 C203 136, 207 118, 213 114 C219 118, 222 136, 221 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M223 160 C222 130, 227 108, 234 103 C241 108, 245 130, 244 160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.2" />
          <path d="M244 160 C244 140, 248 126, 253 122 C258 126, 260 140, 259 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          {isNight && (
            <>
              <circle cx="234" cy="116" r="2" fill={p.glow} />
              <circle cx="213" cy="126" r="1.6" fill={p.glow} />
            </>
          )}
        </g>
      );

    default:
      return null;
  }
}
