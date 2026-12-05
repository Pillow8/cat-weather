import type { ActiveCityLandmarkId } from '../../domain/petSchedule';
import type { LandmarkPalette } from './landmarkPalette';

interface WorldLandmarkProps {
  landmark: ActiveCityLandmarkId;
  p: LandmarkPalette;
  isNight: boolean;
}

/**
 * Colored simplified picture-book architectural illustrations for 30 major World Capitals
 * & iconic global cities (harmonized with the 47 domestic & core city landmarks).
 */
export function CityLandmarksWorldSvg({ landmark, p, isNight }: WorldLandmarkProps) {
  switch (landmark) {
    // 1. 伦敦：大本钟钟楼 + 经典红色双层巴士与伦敦眼轮廓
    case 'london':
      return (
        <g>
          {/* Left: Iconic London Red Double-Decker Bus & Thames arch */}
          <rect x="24" y="140" width="38" height="17" rx="3" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <rect x="28" y="143" width="9" height="5" rx="1" fill={isNight ? p.glow : p.cream} />
          <rect x="40" y="143" width="9" height="5" rx="1" fill={isNight ? p.glow : p.cream} />
          <rect x="52" y="143" width="6" height="5" rx="1" fill={isNight ? p.glow : p.cream} />
          <circle cx="33" cy="158" r="3" fill={p.slate} stroke={p.ink} strokeWidth="1" />
          <circle cx="53" cy="158" r="3" fill={p.slate} stroke={p.ink} strokeWidth="1" />
          {/* Right: Big Ben (Elizabeth Tower) */}
          <rect x="218" y="114" width="18" height="46" fill={p.ochre} stroke={p.ink} strokeWidth="1.2" />
          <path d="M216 114 L227 94 L238 114 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <line x1="227" y1="88" x2="227" y2="94" stroke={p.gold} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="227" cy="123" r="5.5" fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="1.05" />
          <path d="M227 120 V123 H230" stroke={p.ink} strokeWidth="1.1" strokeLinecap="round" fill="none" />
          <rect x="200" y="143" width="18" height="17" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
        </g>
      );

    // 2. 首尔：N首尔南山塔 + 景福宫光化门
    case 'seoul':
      return (
        <g>
          {/* Left: Gyeongbokgung Palace Gate (光化门) */}
          <rect x="22" y="148" width="52" height="12" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M43 160 V152 A5 5 0 0 1 53 152 V160 Z" fill={p.vermilion} />
          <rect x="28" y="138" width="40" height="10" fill={p.vermilion} stroke={p.ink} strokeWidth="1.1" />
          <path d="M20 138 Q48 131, 76 138 L66 128 H30 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" />
          {/* Right: N Seoul Tower atop Namsan hill */}
          <path d="M196 160 Q228 138, 260 160 Z" fill={p.leaf} opacity="0.65" />
          <rect x="225" y="106" width="6" height="44" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <rect x="218" y="108" width="20" height="8" rx="2" fill={p.rose} stroke={p.ink} strokeWidth="1.1" />
          <line x1="228" y1="88" x2="228" y2="106" stroke={p.slate} strokeWidth="1.6" strokeLinecap="round" />
          {isNight && <circle cx="228" cy="88" r="1.8" fill={p.glow} />}
        </g>
      );

    // 3. 新加坡：滨海湾金沙空中船 + 热带超级树
    case 'singapore':
      return (
        <g>
          {/* Left: Gardens by the Bay Supertrees (超级树) */}
          <path d="M36 160 Q36 142, 26 134 H50 Q40 142, 40 160 Z" fill={p.rose} stroke={p.ink} strokeWidth="1.05" />
          <path d="M58 160 Q58 148, 50 142 H68 Q60 148, 60 160 Z" fill={p.leaf} stroke={p.ink} strokeWidth="1.05" />
          {/* Right: Marina Bay Sands 3 towers + SkyPark ship */}
          <rect x="202" y="122" width="11" height="38" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <rect x="221" y="122" width="11" height="38" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <rect x="240" y="122" width="11" height="38" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <path d="M194 122 Q226 113, 259 119 L255 124 H197 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
        </g>
      );

    // 4. 曼谷：大皇宫金顶佛塔与泰式飞檐
    case 'bangkok':
      return (
        <g>
          {/* Left: Thai layered gable temple */}
          <rect x="26" y="144" width="42" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M21 144 L47 128 L73 144 Z" fill={p.terracotta} stroke={p.gold} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M28 138 L47 122 L66 138 Z" fill={p.jade} stroke={p.gold} strokeWidth="1.4" strokeLinejoin="round" />
          {/* Right: Golden Chedi Stupa (大皇宫金塔) */}
          <path d="M208 160 C210 140, 217 132, 223 122 L227 95 L231 122 C237 132, 244 140, 246 160 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <line x1="215" y1="146" x2="239" y2="146" stroke={p.cream} strokeWidth="1.2" opacity="0.65" />
          <line x1="219" y1="135" x2="235" y2="135" stroke={p.cream} strokeWidth="1.2" opacity="0.65" />
        </g>
      );

    // 5. 吉隆坡：标志性双子塔 (Petronas Twin Towers) + 天桥
    case 'kuala-lumpur':
      return (
        <g>
          {/* Left: Tropical palm & mosque dome */}
          <rect x="26" y="145" width="36" height="15" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M34 145 C34 133, 54 133, 54 145 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: Petronas Twin Towers */}
          {[212, 238].map((tx) => (
            <g key={tx}>
              <path d={`M${tx - 7} 160 V116 L${tx - 4} 102 H${tx + 4} L${tx + 7} 116 V160 Z`} fill={p.blue} stroke={p.ink} strokeWidth="1.15" />
              <line x1={tx} y1="88" x2={tx} y2="102" stroke={p.slate} strokeWidth="1.5" strokeLinecap="round" />
            </g>
          ))}
          <rect x="219" y="132" width="12" height="4" fill={p.cream} stroke={p.ink} strokeWidth="1" />
          {isNight && (
            <>
              <circle cx="212" cy="88" r="1.4" fill={p.glow} />
              <circle cx="238" cy="88" r="1.4" fill={p.glow} />
            </>
          )}
        </g>
      );

    // 6. 河内：独柱寺与还剑湖龟塔
    case 'hanoi':
      return (
        <g>
          {/* Left: One Pillar Pagoda (独柱寺) */}
          <rect x="43" y="143" width="6" height="17" fill={p.slate} stroke={p.ink} strokeWidth="1" />
          <rect x="33" y="134" width="26" height="9" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <path d="M27 134 Q46 125, 65 134 L56 125 H36 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" />
          {/* Right: Turtle Tower in Hoan Kiem Lake (还剑湖龟塔) */}
          <path d="M196 158 Q228 153, 258 158" stroke={p.blue} strokeWidth="2.2" fill="none" opacity="0.65" />
          <rect x="210" y="144" width="34" height="14" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          <rect x="215" y="134" width="24" height="10" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          <path d="M213 134 L227 123 L241 134 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
        </g>
      );

    // 7. 雅加达：民族独立纪念碑火炬 (Monas)
    case 'jakarta':
      return (
        <g>
          {/* Left: Tropical palms */}
          <path d="M36 160 Q39 144, 42 128 M42 128 Q30 124, 24 131 M42 128 Q54 123, 60 130" fill="none" stroke={p.leaf} strokeWidth="2" strokeLinecap="round" />
          {/* Right: Monas Monument with Golden Flame */}
          <path d="M210 160 L216 146 H238 L244 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <rect x="223" y="106" width="8" height="40" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M227 93 C232 99, 232 105, 227 107 C222 105, 222 99, 227 93 Z" fill={p.gold} stroke={p.ink} strokeWidth="1" />
        </g>
      );

    // 8. 新德里：暖砂岩印度门 + 洁白莲花寺
    case 'new-delhi':
      return (
        <g>
          {/* Left: Lotus Temple white petals (莲花寺) */}
          <path d="M22 160 C26 144, 34 140, 42 146 C44 134, 52 134, 54 146 C62 140, 70 144, 74 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          {/* Right: India Gate sandstone arch (印度门) */}
          <rect x="205" y="122" width="44" height="38" fill={p.ochre} stroke={p.ink} strokeWidth="1.2" />
          <rect x="202" y="118" width="50" height="5" fill={p.terracotta} stroke={p.ink} strokeWidth="1.05" />
          <path d="M219 160 V140 A8 8 0 0 1 235 140 V160 Z" fill={isNight ? '#323A46' : '#F3ECE2'} stroke={p.ink} strokeWidth="1.1" />
        </g>
      );

    // 9. 迪拜：哈利法塔银蓝针尖 + 帆船酒店
    case 'dubai':
      return (
        <g>
          {/* Left: Burj Al Arab Sail Hotel (帆船酒店) */}
          <path d="M36 160 V116 C54 124, 58 144, 54 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M36 130 H52 M36 143 H55" stroke={p.blue} strokeWidth="1.5" />
          <line x1="36" y1="108" x2="36" y2="160" stroke={p.blue} strokeWidth="1.8" />
          {/* Right: Burj Khalifa (哈利法塔) */}
          <path d="M215 160 V146 H219 V132 H222 V116 H225 V100 H229 V116 H232 V132 H235 V146 H239 V160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.15" />
          <line x1="227" y1="82" x2="227" y2="100" stroke={p.cream} strokeWidth="1.5" strokeLinecap="round" />
          {isNight && <circle cx="227" cy="82" r="1.6" fill={p.glow} />}
        </g>
      );

    // 10. 利雅得：王国中心「开瓶器」拱顶塔 + 沙漠棕榈
    case 'riyadh':
      return (
        <g>
          {/* Left: Desert sand dune & date palm */}
          <path d="M18 160 Q48 144, 78 160 Z" fill={p.ochre} opacity="0.65" />
          <path d="M44 156 V134 M44 134 Q34 130, 29 136 M44 134 Q54 130, 59 136" fill="none" stroke={p.leaf} strokeWidth="2" strokeLinecap="round" />
          {/* Right: Kingdom Centre iconic parabolic cutout tower */}
          <path d="M214 160 L218 98 H222 C223 114, 231 114, 232 98 H236 L240 160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <line x1="218" y1="101" x2="236" y2="101" stroke={p.cream} strokeWidth="1.8" />
        </g>
      );

    // 11. 伊斯坦布尔 / 安卡拉：蓝色清真寺多穹顶与宣礼塔
    case 'istanbul':
      return (
        <g>
          {/* Left: Bosphorus bridge hint */}
          <path d="M20 154 H78 M36 160 V132 M62 160 V132 M22 154 Q49 138, 76 154" fill="none" stroke={p.slate} strokeWidth="1.5" />
          {/* Right: Blue Mosque cascading domes & twin minarets */}
          <rect x="206" y="142" width="42" height="18" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M212 142 C212 122, 242 122, 242 142 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.2" />
          <path d="M204 142 C204 132, 218 132, 218 142 Z M236 142 C236 132, 250 132, 250 142 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.05" />
          <rect x="199" y="114" width="4.5" height="46" fill={p.cream} stroke={p.ink} strokeWidth="1" />
          <rect x="250.5" y="114" width="4.5" height="46" fill={p.cream} stroke={p.ink} strokeWidth="1" />
          <path d="M198.5 114 L201.25 104 L204 114 Z M250 114 L252.75 104 L255.5 114 Z" fill={p.slate} stroke={p.ink} strokeWidth="0.9" />
        </g>
      );

    // 12. 开罗：吉萨三大金字塔 + 尼罗河棕榈
    case 'cairo':
      return (
        <g>
          {/* Left: Nile palm silhouette */}
          <path d="M36 160 Q39 144, 42 130 M42 130 Q32 126, 26 133 M42 130 Q52 126, 58 133" fill="none" stroke={p.leaf} strokeWidth="2" strokeLinecap="round" />
          {/* Right: Great Pyramids of Giza */}
          <path d="M194 160 L218 122 L242 160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M218 122 L228 160 L242 160 Z" fill={p.terracotta} opacity="0.32" />
          <path d="M226 160 L244 132 L262 160 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
        </g>
      );

    // 13. 罗马：暖砂岩罗马斗兽场双层拱廊 + 圣彼得圆顶
    case 'rome':
      return (
        <g>
          {/* Left: St. Peter's Basilica dome */}
          <rect x="26" y="144" width="40" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M33 144 C33 125, 59 125, 59 144 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.15" />
          <line x1="46" y1="120" x2="46" y2="127" stroke={p.gold} strokeWidth="1.6" />
          {/* Right: Roman Colosseum (斗兽场) */}
          <path d="M200 160 V132 H242 V140 H256 V160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          {[206, 217, 228, 239].map((ax) => (
            <path key={ax} d={`M${ax} 160 V151 A3.5 3.5 0 0 1 ${ax + 7} 151 V160 Z`} fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.85" opacity={isNight ? 0.65 : 0.85} />
          ))}
          {[206, 217, 228].map((ax) => (
            <path key={`top-${ax}`} d={`M${ax} 145 V138 A3.5 3.5 0 0 1 ${ax + 7} 138 V145 Z`} fill={p.cream} stroke={p.ink} strokeWidth="0.85" opacity="0.85" />
          ))}
        </g>
      );

    // 14. 柏林：勃兰登堡门 + 柏林电视塔
    case 'berlin':
      return (
        <g>
          {/* Left: Brandenburg Gate (勃兰登堡门) */}
          <rect x="22" y="136" width="52" height="5" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <rect x="36" y="129" width="24" height="7" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <circle cx="48" cy="126" r="3" fill={p.jade} />
          {[27, 36, 45, 54, 63, 70].map((cx) => (
            <line key={cx} x1={cx} y1="141" x2={cx} y2="160" stroke={p.ochre} strokeWidth="3.2" />
          ))}
          {/* Right: Fernsehturm Berlin TV Tower (柏林电视塔) */}
          <path d="M222 160 L225 118 H229 L232 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <circle cx="227" cy="113" r="7" fill={p.blue} stroke={p.ink} strokeWidth="1.2" />
          <line x1="227" y1="86" x2="227" y2="106" stroke={p.slate} strokeWidth="1.6" strokeLinecap="round" />
          {isNight && <circle cx="227" cy="86" r="1.5" fill={p.glow} />}
        </g>
      );

    // 15. 马德里：阿尔卡拉门暖砂岩三拱门 + 皇宫
    case 'madrid':
      return (
        <g>
          {/* Left: Royal Palace facade */}
          <rect x="22" y="139" width="48" height="21" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <line x1="22" y1="147" x2="70" y2="147" stroke={p.ochre} strokeWidth="1.2" />
          {/* Right: Puerta de Alcalá (阿尔卡拉门) */}
          <rect x="200" y="134" width="54" height="26" fill={p.ochre} stroke={p.ink} strokeWidth="1.2" />
          <path d="M214 134 L227 123 L240 134 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          {[207, 222, 237].map((ax) => (
            <path key={ax} d={`M${ax} 160 V146 A5 5 0 0 1 ${ax + 10} 146 V160 Z`} fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.95" opacity={isNight ? 0.7 : 0.9} />
          ))}
        </g>
      );

    // 16. 里斯本：贝伦塔 + 标志性明黄色 28 路老电车
    case 'lisbon':
      return (
        <g>
          {/* Left: Iconic Lisbon Yellow Tram 28 */}
          <rect x="24" y="142" width="38" height="16" rx="3" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          <rect x="27" y="145" width="9" height="6" rx="1" fill={isNight ? p.glow : p.cream} />
          <rect x="38" y="145" width="9" height="6" rx="1" fill={isNight ? p.glow : p.cream} />
          <rect x="49" y="145" width="9" height="6" rx="1" fill={isNight ? p.glow : p.cream} />
          <path d="M39 142 L43 135 L47 142" fill="none" stroke={p.slate} strokeWidth="1.2" />
          {/* Right: Belém Tower (贝伦塔) */}
          <rect x="208" y="144" width="40" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <rect x="215" y="122" width="24" height="22" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M213 122 H241 M215 117 V122 M227 117 V122 M239 117 V122" stroke={p.ink} strokeWidth="1.4" />
        </g>
      );

    // 17. 阿姆斯特丹：运河彩色阶梯山墙屋 + 荷兰风车
    case 'amsterdam':
      return (
        <g>
          {/* Left: Dutch Windmill (荷兰风车) */}
          <path d="M34 160 L39 130 H51 L56 160 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" />
          <path d="M38 130 Q45 123, 52 130 Z" fill={p.slate} stroke={p.ink} strokeWidth="1" />
          <path d="M29 115 L61 143 M61 115 L29 143" stroke={p.ochre} strokeWidth="2.4" strokeLinecap="round" />
          {/* Right: Colorful Canal Stepped-Gable Houses (运河彩屋) */}
          <path d="M202 160 V135 H206 V130 H214 V135 H218 V160 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" />
          <path d="M218 160 V131 H222 V126 H232 V131 H236 V160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <path d="M236 160 V136 H240 V131 H250 V136 H254 V160 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          {[208, 225, 243].map((wx) => (
            <rect key={wx} x={wx} y="141" width="4" height="6" fill={isNight ? p.glow : p.cream} />
          ))}
        </g>
      );

    // 18. 布鲁塞尔：标志性银蓝原子球塔 (Atomium)
    case 'brussels':
      return (
        <g>
          {/* Left: Grand Place guildhouse gable */}
          <path d="M26 160 V135 L42 125 L58 135 V160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <line x1="28" y1="142" x2="56" y2="142" stroke={p.gold} strokeWidth="1.6" />
          {/* Right: Atomium (原子球塔) */}
          <path d="M227 104 V160 M210 120 L244 140 M244 120 L210 140 M210 120 L227 104 L244 120 L244 140 L227 154 L210 140 Z" fill="none" stroke={p.slate} strokeWidth="1.6" />
          {[[227, 104], [210, 120], [244, 120], [227, 130], [210, 140], [244, 140]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.6" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          ))}
        </g>
      );

    // 19. 维也纳：圣斯蒂芬大教堂彩瓦尖塔 + 美泉宫鹅黄立面
    case 'vienna':
      return (
        <g>
          {/* Left: Schönbrunn Palace signature yellow facade (美泉宫) */}
          <rect x="22" y="139" width="50" height="21" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          <path d="M36 139 L47 131 L58 139 Z" fill={p.cream} stroke={p.ink} strokeWidth="1" />
          {/* Right: St. Stephen's Cathedral Spire (圣斯蒂芬大教堂) */}
          <rect x="206" y="139" width="38" height="21" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M204 139 L221 124 L238 139 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M233 160 V120 L240 94 L247 120 V160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
        </g>
      );

    // 20. 伯尔尼 / 苏黎世：阿尔卑斯雪峰 + 瑞士红瓦钟楼
    case 'bern':
      return (
        <g>
          {/* Left: Swiss Alps Snow Peaks (阿尔卑斯雪峰) */}
          <path d="M18 160 L40 124 L54 140 L68 119 L88 160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M33 135 L40 124 L47 135 L42 133 L40 136 L38 133 Z M61 130 L68 119 L75 130 L70 128 L68 131 L66 128 Z" fill={p.cream} />
          {/* Right: Zytglogge Clock Tower (伯尔尼钟楼) */}
          <rect x="214" y="128" width="26" height="32" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M210 128 L227 108 L244 128 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="227" cy="138" r="5" fill={p.gold} stroke={p.ink} strokeWidth="1" />
        </g>
      );

    // 21. 布拉格：提恩教堂双尖塔 + 查理大桥石塔
    case 'prague':
      return (
        <g>
          {/* Left: Charles Bridge stone arches (查理大桥) */}
          <path d="M20 160 V148 H76 V160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <path d="M28 160 A7 7 0 0 1 42 160 M52 160 A7 7 0 0 1 66 160" fill={p.blue} stroke={p.ink} strokeWidth="1" />
          {/* Right: Týn Church Twin Gothic Spires (提恩教堂双尖塔) */}
          <rect x="206" y="138" width="44" height="22" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M206 138 L215 104 L224 138 Z M232 138 L241 104 L250 138 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M218 138 L228 122 L238 138 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.05" />
        </g>
      );

    // 22. 雅典：卫城帕特农神庙大理石列柱
    case 'athens':
      return (
        <g>
          {/* Left: Aegean sea wave & white hillside */}
          <path d="M20 160 Q48 144, 78 160 Z" fill={p.ochre} opacity="0.55" />
          <rect x="34" y="144" width="22" height="14" fill={p.cream} stroke={p.ink} strokeWidth="1" />
          <path d="M38 144 C38 136, 52 136, 52 144 Z" fill={p.blue} stroke={p.ink} strokeWidth="1" />
          {/* Right: Parthenon Marble Columns (帕特农神庙) */}
          <rect x="198" y="154" width="58" height="6" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M196 132 L227 119 L258 132 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          {[205, 214, 223, 232, 241, 250].map((cx) => (
            <rect key={cx} x={cx - 1.8} y="132" width="3.6" height="22" fill={p.cream} stroke={p.ink} strokeWidth="0.9" />
          ))}
        </g>
      );

    // 23. 斯德哥尔摩：红砖市政厅三王冠塔 + 北欧彩屋
    case 'stockholm':
      return (
        <g>
          {/* Left: Gamla Stan colorful Nordic houses (老城彩屋) */}
          <rect x="24" y="137" width="16" height="23" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          <rect x="40" y="133" width="16" height="27" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" />
          <rect x="56" y="140" width="14" height="20" fill={p.rose} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: Stockholm City Hall Red Brick Tower (市政厅三王冠) */}
          <rect x="200" y="142" width="36" height="18" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" />
          <rect x="234" y="106" width="14" height="54" fill={p.terracotta} stroke={p.ink} strokeWidth="1.2" />
          <path d="M233 106 L241 96 L249 106 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.1" />
          <circle cx="241" cy="94" r="2.2" fill={p.gold} />
        </g>
      );

    // 24. 哥本哈根：新港五彩童话屋与帆船
    case 'copenhagen':
      return (
        <g>
          {/* Left: Nyhavn wooden sailboat mast */}
          <path d="M24 155 H64 L57 160 H31 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <line x1="44" y1="126" x2="44" y2="155" stroke={p.slate} strokeWidth="1.6" />
          <path d="M44 128 L59 150 H44 Z" fill={p.cream} stroke={p.ink} strokeWidth="1" />
          {/* Right: Nyhavn colorful harbor rowhouses (新港彩屋) */}
          <path d="M198 160 V135 L206 127 L214 135 V160 Z" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" />
          <path d="M214 160 V133 L222 125 L230 133 V160 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          <path d="M230 160 V136 L238 128 L246 136 V160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <path d="M246 160 V138 L253 131 L260 138 V160 Z" fill={p.rose} stroke={p.ink} strokeWidth="1.1" />
        </g>
      );

    // 25. 雷克雅未克：哈尔格林姆斯阶梯教堂 + 极光丝带
    case 'reykjavik':
      return (
        <g>
          {/* Left: Subtle Nordic aurora ribbon & snowy volcano */}
          <path d="M20 160 L48 134 L76 160 Z" fill={p.blue} opacity="0.55" />
          <path d="M24 122 Q44 112, 66 120" fill="none" stroke={p.jade} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          {/* Right: Hallgrímskirkja Stepped Basalt Church (哈尔格林姆斯教堂) */}
          <path d="M204 160 V146 H210 V137 H216 V127 H222 V102 L227 94 L232 102 V127 H238 V137 H244 V146 H250 V160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <line x1="227" y1="106" x2="227" y2="160" stroke={p.slate} strokeWidth="1.2" opacity="0.5" />
        </g>
      );

    // 26. 莫斯科：圣瓦西里彩色洋葱穹顶 + 克里姆林宫红塔
    case 'moscow':
      return (
        <g>
          {/* Left: Kremlin Spasskaya Red Tower (红场钟塔) */}
          <rect x="34" y="128" width="22" height="32" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M36 128 L45 106 L54 128 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <circle cx="45" cy="103" r="2.2" fill={p.vermilion} />
          {/* Right: St. Basil's Cathedral Colorful Onion Domes (圣瓦西里大教堂) */}
          <rect x="202" y="138" width="50" height="22" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M219 138 V120 L227 104 L235 120 V138 Z" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M204 138 C202 128, 209 125, 212 118 C215 125, 222 128, 220 138 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <path d="M234 138 C232 128, 239 125, 242 118 C245 125, 252 128, 250 138 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.1" />
          <circle cx="227" cy="102" r="2.5" fill={p.gold} />
        </g>
      );

    // 27. 华盛顿：华盛顿纪念碑方尖碑 + 美国国会大厦白圆顶
    case 'washington-dc':
      return (
        <g>
          {/* Left: Washington Monument Obelisk (华盛顿纪念碑) */}
          <path d="M41 160 L44 98 L47 91 L50 98 L53 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          {/* Right: U.S. Capitol White Dome (国会大厦) */}
          <rect x="198" y="144" width="58" height="16" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <rect x="213" y="135" width="28" height="9" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M214 135 C214 116, 240 116, 240 135 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.2" />
          <line x1="227" y1="112" x2="227" y2="119" stroke={p.slate} strokeWidth="1.6" />
        </g>
      );

    // 28. 渥太华：国会山青铜尖顶和平塔 + 加拿大红枫
    case 'ottawa':
      return (
        <g>
          {/* Left: Canadian Red Maple Trees */}
          <path d="M36 160 V142 M56 160 V146" stroke={p.ochre} strokeWidth="2.2" />
          <circle cx="36" cy="136" r="10" fill={p.vermilion} stroke={p.ink} strokeWidth="1.05" />
          <circle cx="56" cy="141" r="8" fill={p.terracotta} stroke={p.ink} strokeWidth="1.05" />
          {/* Right: Parliament Hill Peace Tower (国会山和平塔) */}
          <rect x="200" y="143" width="54" height="17" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M200 143 L210 134 H244 L254 143 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.1" />
          <rect x="221" y="114" width="12" height="46" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M220 114 L227 96 L234 114 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <circle cx="227" cy="124" r="3" fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.85" />
        </g>
      );

    // 29. 悉尼 / 堪培拉：洁白悉尼歌剧院贝壳帆 + 钢拱海港大桥
    case 'sydney':
      return (
        <g>
          {/* Left: Sydney Harbour Bridge Steel Arch (海港大桥) */}
          <path d="M20 154 H82 M24 154 Q51 124, 78 154" fill="none" stroke={p.slate} strokeWidth="2" strokeLinecap="round" />
          <line x1="37" y1="141" x2="37" y2="154" stroke={p.slate} strokeWidth="1.1" />
          <line x1="51" y1="136" x2="51" y2="154" stroke={p.slate} strokeWidth="1.1" />
          <line x1="65" y1="141" x2="65" y2="154" stroke={p.slate} strokeWidth="1.1" />
          {/* Right: Sydney Opera House Iconic White Sails (悉尼歌剧院) */}
          <path d="M196 160 C200 142, 210 133, 222 130 C216 144, 217 154, 220 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M214 160 C220 137, 232 126, 245 123 C239 140, 240 153, 243 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M236 160 C242 145, 250 138, 260 136 C255 148, 256 155, 258 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M194 160 H260" stroke={p.blue} strokeWidth="2.2" />
        </g>
      );

    // 30. 惠灵顿 / 奥克兰：天空塔与南半球帆船海湾
    case 'wellington':
      return (
        <g>
          {/* Left: Harbor Sailboat (千帆之都) */}
          <path d="M26 155 H64 L57 160 H33 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <path d="M44 155 V123 L58 149 H44 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: Sky Tower slender spire & pod */}
          <path d="M222 160 L225 112 H229 L232 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <rect x="220" y="110" width="14" height="7" rx="3" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <line x1="227" y1="88" x2="227" y2="110" stroke={p.slate} strokeWidth="1.5" strokeLinecap="round" />
          {isNight && <circle cx="227" cy="88" r="1.5" fill={p.glow} />}
        </g>
      );

    default:
      return null;
  }
}
