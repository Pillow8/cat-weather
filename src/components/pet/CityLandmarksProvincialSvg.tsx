import type { ActiveCityLandmarkId } from '../../domain/petSchedule';
import type { LandmarkPalette } from './landmarkPalette';

interface ProvincialLandmarkProps {
  landmark: ActiveCityLandmarkId;
  p: LandmarkPalette;
  isNight: boolean;
}

/**
 * Colored simplified picture-book architectural illustrations (23 cities:
 * remaining Chinese provincial capitals/autonomous capitals + 3 global cities).
 * Every single city has a distinct architectural silhouette & authentic color palette.
 */
export function CityLandmarksProvincialSvg({ landmark, p, isNight }: ProvincialLandmarkProps) {
  switch (landmark) {
    // 25. 石家庄：正定古寺红墙重檐殿 + 河北电视塔
    case 'shijiazhuang':
      return (
        <g>
          {/* Left: Zhengding Longxing Temple (正定隆兴寺) */}
          <rect x="24" y="143" width="46" height="17" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M19 143 Q47 137, 75 143 L67 135 H27 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" />
          <path d="M28 135 Q47 127, 66 135 L58 126 H36 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: Hebei TV Tower (电视塔) */}
          <path d="M218 160 L225 110 H231 L238 160 Z" fill={p.slateSoft} stroke={p.ink} strokeWidth="1.15" />
          <ellipse cx="228" cy="112" rx="9" ry="4" fill={p.blue} stroke={p.ink} strokeWidth="1.15" />
          <line x1="228" y1="88" x2="228" y2="108" stroke={p.slate} strokeWidth="1.6" strokeLinecap="round" />
          {isNight && <circle cx="228" cy="88" r="1.6" fill={p.glow} />}
        </g>
      );

    // 26. 太原：永祚寺标志性成对凌霄双塔
    case 'taiyuan':
      return (
        <g>
          {/* Left: Subtle Jin-style courtyard gate */}
          <rect x="26" y="144" width="40" height="16" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <path d="M22 144 Q46 138, 70 144 L64 137 H28 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: Iconic Twin Pagodas of Yongzuo Temple (双塔寺) */}
          {[212, 238].map((tx) => (
            <g key={tx}>
              <path d={`M${tx - 8} 160 L${tx - 6} 112 H${tx + 6} L${tx + 8} 160 Z`} fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
              {[148, 138, 128, 118].map((ey) => (
                <path key={ey} d={`M${tx - 10} ${ey} H${tx + 10} L${tx + 7} ${ey - 4} H${tx - 7} Z`} fill={p.jade} stroke={p.ink} strokeWidth="0.95" />
              ))}
              <path d={`M${tx - 7} 112 L${tx} 102 L${tx + 7} 112 Z`} fill={p.jade} stroke={p.ink} strokeWidth="1.05" />
            </g>
          ))}
        </g>
      );

    // 27. 呼和浩特：奶白草原蒙古包蓝纹带 + 大召寺金顶
    case 'hohhot':
      return (
        <g>
          {/* Left: Mongolian Yurt (蒙古包) */}
          <rect x="26" y="146" width="42" height="14" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M24 146 Q47 130, 70 146 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <line x1="26" y1="149" x2="68" y2="149" stroke={p.blue} strokeWidth="2.4" />
          <rect x="43" y="151" width="8" height="9" fill={p.terracotta} stroke={p.ink} strokeWidth="0.9" />
          {/* Right: Dazhao Temple Golden Roof (大召寺) */}
          <rect x="206" y="141" width="44" height="19" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M200 141 Q228 134, 256 141 L248 131 H208 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.2" />
          <path d="M220 131 L228 119 L236 131 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
        </g>
      );

    // 28. 沈阳：沈阳故宫大政殿八角攒尖琉璃顶
    case 'shenyang':
      return (
        <g>
          {/* Left: Ten Princes Pavilion flank */}
          <rect x="28" y="144" width="38" height="16" fill={p.vermilion} stroke={p.ink} strokeWidth="1.1" />
          <path d="M23 144 Q47 137, 71 144 L63 135 H31 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          {/* Right: Shenyang Imperial Palace Dazheng Hall (大政殿) */}
          <rect x="204" y="152" width="46" height="8" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <rect x="209" y="138" width="36" height="14" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M200 138 Q227 132, 254 138 L244 128 H210 Z" fill={p.gold} stroke={p.jade} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M208 128 Q227 121, 246 128 L227 110 Z" fill={p.gold} stroke={p.jade} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="227" cy="109" r="2.2" fill={p.gold} stroke={p.ink} strokeWidth="0.9" />
        </g>
      );

    // 29. 长春：文化广场金色太阳鸟雕塑 + 绿琉璃古典大屋顶
    case 'changchun':
      return (
        <g>
          {/* Left: Classic green-glazed Manchurian/Changchun heritage roof */}
          <rect x="24" y="141" width="48" height="19" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M19 141 Q48 134, 77 141 L68 130 H28 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <rect x="43" y="148" width="10" height="12" fill={p.cream} stroke={p.ink} strokeWidth="0.9" />
          {/* Right: Cultural Square Sun Bird Pillar (太阳鸟雕塑) */}
          <rect x="218" y="152" width="22" height="8" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <rect x="226" y="114" width="6" height="38" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <circle cx="229" cy="112" r="7" fill="none" stroke={p.gold} strokeWidth="2.4" />
          <path d="M217 109 Q229 101, 241 109 Q229 113, 217 109 Z" fill={p.gold} stroke={p.ink} strokeWidth="1" />
        </g>
      );

    // 30. 哈尔滨：圣索菲亚教堂墨绿洋葱穹顶 + 红砖拱窗
    case 'harbin':
      return (
        <g>
          {/* Left: Central Street Baroque dome roof */}
          <rect x="24" y="140" width="40" height="20" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <path d="M32 140 C32 128, 56 128, 56 140 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          {/* Right: St. Sophia Cathedral (圣索菲亚教堂) */}
          <rect x="204" y="135" width="46" height="25" fill={p.terracotta} stroke={p.ink} strokeWidth="1.2" />
          <rect x="216" y="122" width="22" height="13" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" />
          {/* Iconic large & small green onion domes */}
          <path d="M214 123 C211 112, 222 108, 227 98 C232 108, 243 112, 240 123 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M204 135 C202 128, 208 126, 211 120 C214 126, 220 128, 218 135 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.05" />
          <path d="M236 135 C234 128, 240 126, 243 120 C246 126, 252 128, 250 135 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.05" />
          <path d="M227 92 V98 M224.5 94.5 H229.5" stroke={p.gold} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M222 160 V146 A5 5 0 0 1 232 146 V160 Z" fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.95" />
        </g>
      );

    // 31. 合肥：天鹅湖波浪流线大剧院 + 包公园清风阁
    case 'hefei':
      return (
        <g>
          {/* Left: Qingfeng Pavilion / Bao Park (包公园亭) */}
          <rect x="28" y="143" width="38" height="17" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M22 143 Q47 137, 72 143 L64 134 H30 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.15" />
          <path d="M30 134 Q47 127, 64 134 L47 121 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: Hefei Grand Theatre Swan Lake wave curves (天鹅湖大剧院) */}
          <path d="M194 160 C200 134, 214 126, 228 136 C240 124, 254 132, 260 160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M202 152 Q227 138, 252 152" fill="none" stroke={p.cream} strokeWidth="1.5" opacity="0.7" />
        </g>
      );

    // 32. 福州：三坊七巷翘角马鞍墙 + 乌塔/白塔与榕树
    case 'fuzhou':
      return (
        <g>
          {/* Left: Three Lanes & Seven Alleys Saddle Wall (三坊七巷马鞍墙) */}
          <path d="M22 160 V138 Q34 127, 46 138 Q58 127, 70 138 V160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M20 138 Q34 125, 46 138 Q58 125, 72 138" fill="none" stroke={p.slate} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="41" y="147" width="10" height="13" fill={p.ochre} stroke={p.ink} strokeWidth="0.95" />
          {/* Right: Fuzhou White Pagoda + Banyan Tree (白塔古榕) */}
          <circle cx="206" cy="145" r="10" fill={p.leaf} stroke={p.ink} strokeWidth="1" />
          <path d="M222 160 L225 118 H237 L240 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          {[148, 138, 128].map((ey) => (
            <path key={ey} d={`M220 ${ey} H242 L239 ${ey - 4} H223 Z`} fill={p.slate} stroke={p.ink} strokeWidth="0.95" />
          ))}
          <path d="M224 118 L231 107 L238 118 Z" fill={p.gold} stroke={p.ink} strokeWidth="1" />
        </g>
      );

    // 33. 南昌：滕王阁丹红高台 + 三层碧绿琉璃飞檐
    case 'nanchang':
      return (
        <g>
          {/* Left: Bayi / Ganjiang bridge arch */}
          <path d="M20 156 H76 M38 160 V132 M38 134 L22 156 M38 134 L60 156" stroke={p.blue} strokeWidth="1.8" strokeLinecap="round" />
          {/* Right: Pavilion of Prince Teng (滕王阁) */}
          <rect x="198" y="151" width="56" height="9" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <rect x="204" y="139" width="44" height="12" fill={p.vermilion} stroke={p.ink} strokeWidth="1.15" />
          <path d="M196 139 Q226 133, 256 139 L247 131 H205 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <rect x="210" y="125" width="32" height="6" fill={p.vermilion} stroke={p.ink} strokeWidth="1.05" />
          <path d="M203 125 Q226 119, 249 125 L241 118 H211 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M210 118 Q226 111, 242 118 L226 105 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <circle cx="226" cy="104" r="2" fill={p.gold} />
        </g>
      );

    // 34. 济南：大明湖超然楼铜棕重檐 + 泉荷莲叶
    case 'jinan':
      return (
        <g>
          {/* Left: Baotu Spring lotus pond (泉水荷叶) */}
          <path d="M20 158 Q48 152, 76 158" stroke={p.blue} strokeWidth="2.4" fill="none" opacity="0.7" />
          <ellipse cx="36" cy="154" rx="10" ry="3.8" fill={p.leaf} stroke={p.ink} strokeWidth="0.95" />
          <ellipse cx="58" cy="155" rx="9" ry="3.5" fill={p.leaf} stroke={p.ink} strokeWidth="0.95" />
          <path d="M46 153 C44 146, 48 143, 50 149 C52 143, 56 146, 54 153 Z" fill={p.blush} stroke={p.ink} strokeWidth="0.9" />
          {/* Right: Chaoran Pavilion (超然楼) */}
          <rect x="206" y="148" width="42" height="12" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M200 148 Q227 142, 254 148 L245 140 H209 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <rect x="211" y="132" width="32" height="8" fill={p.vermilion} stroke={p.ink} strokeWidth="1.1" />
          <path d="M205 132 Q227 126, 249 132 L241 124 H213 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M212 124 Q227 117, 242 124 L227 110 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          {isNight && <circle cx="227" cy="136" r="2" fill={p.glow} />}
        </g>
      );

    // 35. 郑州：二七双联绿瓦纪念塔 + 金黄大玉米楼
    case 'zhengzhou':
      return (
        <g>
          {/* Left: Erqi Memorial Twin Tower (二七纪念塔) */}
          <rect x="30" y="128" width="16" height="32" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <rect x="46" y="128" width="16" height="32" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M27 128 L38 117 L46 125 L54 117 L65 128 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M27 140 H65 M27 150 H65" stroke={p.jade} strokeWidth="2.1" />
          {/* Right: Greenland Plaza "Big Corn" Tower (大玉米) */}
          <path d="M218 160 V110 C218 98, 238 98, 238 110 V160 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.2" />
          {[118, 128, 138, 148].map((ry) => (
            <line key={ry} x1="219" y1={ry} x2="237" y2={ry} stroke={p.cream} strokeWidth="1.2" opacity="0.65" />
          ))}
          {isNight && <circle cx="228" cy="102" r="1.8" fill={p.glow} />}
        </g>
      );

    // 36. 南宁：乳白朱槿花会展中心大穹顶 + 绿城椰林
    case 'nanning':
      return (
        <g>
          {/* Left: Green City tropical palms */}
          <path d="M36 160 Q38 142, 41 128" fill="none" stroke={p.ochre} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M41 128 Q30 124, 24 131 M41 128 Q51 123, 58 130 M41 128 Q36 118, 31 120" fill="none" stroke={p.leaf} strokeWidth="2" strokeLinecap="round" />
          {/* Right: Nanning Convention Center Hibiscus Dome (朱槿花穹顶) */}
          <rect x="198" y="148" width="58" height="12" fill={p.blue} stroke={p.ink} strokeWidth="1.1" />
          <path d="M202 148 C202 126, 214 114, 227 114 C240 114, 252 126, 252 148 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.2" />
          {/* Signature hibiscus petal ribs */}
          <path d="M227 114 V148 M215 119 Q221 134, 215 148 M239 119 Q233 134, 239 148" fill="none" stroke={p.gold} strokeWidth="1.4" />
        </g>
      );

    // 37. 海口：南洋浅黄骑楼老街 + 海风灯塔椰影
    case 'haikou':
      return (
        <g>
          {/* Left: Nanyang Arcade Old Street (海口骑楼老街) */}
          <rect x="22" y="135" width="48" height="25" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          <path d="M22 135 Q34 127, 46 135 Q58 127, 70 135 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          {[29, 41, 53].map((ax) => (
            <path key={ax} d={`M${ax} 160 V149 A4 4 0 0 1 ${ax + 8} 149 V160 Z`} fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.9" />
          ))}
          {/* Right: Coastal Lighthouse & Coconut Palm */}
          <path d="M214 160 L219 118 H227 L232 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <rect x="218" y="132" width="10" height="6" fill={p.vermilion} />
          <rect x="219" y="112" width="8" height="6" fill={isNight ? p.glow : p.gold} stroke={p.ink} strokeWidth="1" />
          <path d="M244 160 Q246 144, 250 132 M250 132 Q242 128, 236 134 M250 132 Q258 128, 262 134" fill="none" stroke={p.leaf} strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    // 38. 贵阳：甲秀楼三层攒尖青瓦 + 浮玉石拱桥
    case 'guiyang':
      return (
        <g>
          {/* Left: Fuyu Stone Arch Bridge (浮玉桥) */}
          <path d="M20 160 V148 H78 V160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <path d="M28 160 A8 8 0 0 1 44 160 M52 160 A8 8 0 0 1 68 160" fill={p.blue} stroke={p.ink} strokeWidth="1" />
          {/* Right: Jiaxiu Pavilion (甲秀楼) */}
          <rect x="212" y="147" width="32" height="13" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M206 147 Q228 141, 250 147 L243 139 H213 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <rect x="216" y="133" width="24" height="6" fill={p.vermilion} stroke={p.ink} strokeWidth="1.05" />
          <path d="M210 133 Q228 127, 246 133 L240 125 H216 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M214 125 Q228 119, 242 125 L228 111 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
        </g>
      );

    // 39. 昆明：金马碧鸡金红牌坊 + 滇池海鸥
    case 'kunming':
      return (
        <g>
          {/* Left: Dianchi Lake gulls (滇池海鸥) */}
          <path d="M22 158 Q48 153, 76 158" stroke={p.blue} strokeWidth="2.2" fill="none" opacity="0.65" />
          <path d="M32 134 Q38 128, 44 134 Q50 128, 56 134" fill="none" stroke={p.cream} strokeWidth="2" strokeLinecap="round" />
          <path d="M48 122 Q53 117, 58 122 Q63 117, 68 122" fill="none" stroke={p.cream} strokeWidth="1.8" strokeLinecap="round" />
          {/* Right: Jinma Biji Archway (金马碧鸡坊) */}
          <path d="M204 160 V132 M217 160 V126 M235 160 V126 M248 160 V132" stroke={p.vermilion} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M198 134 Q226 128, 254 134 L247 127 H205 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          <path d="M211 127 Q226 119, 241 127 L235 120 H217 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <rect x="220" y="134" width="12" height="5.5" fill={p.gold} stroke={p.ink} strokeWidth="0.9" />
        </g>
      );

    // 40. 拉萨：布达拉宫依山层叠红宫白宫与鎏金顶
    case 'lhasa':
      return (
        <g>
          {/* Left: Distant snowy plateau ridge & prayer flags */}
          <path d="M18 160 L44 130 L74 160 Z" fill={p.blue} opacity="0.45" />
          <path d="M37 138 L44 130 L51 138 L47 136 L44 139 L41 136 Z" fill={p.cream} />
          {/* Right: Potala Palace (布达拉宫红白金顶) */}
          <path d="M192 160 L200 137 H256 L262 160 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M202 137 L206 126 H248 L252 137 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M212 126 L215 113 H241 L244 126 Z" fill={p.vermilion} stroke={p.ink} strokeWidth="1.2" />
          {/* Golden Tibetan palace roofs */}
          <path d="M213 113 H243 L238 108 H218 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
          <line x1="205" y1="131" x2="249" y2="131" stroke={p.ink} strokeWidth="1.2" strokeDasharray="3 4" opacity="0.65" />
          <line x1="200" y1="145" x2="254" y2="145" stroke={p.ink} strokeWidth="1.2" strokeDasharray="3 5" opacity="0.6" />
        </g>
      );

    // 41. 兰州：黄河五孔中山铁桥 + 白塔山覆钵白塔
    case 'lanzhou':
      return (
        <g>
          {/* Left: Zhongshan Iron Bridge over Yellow River (中山铁桥) */}
          <path d="M18 154 H82" stroke={p.slate} strokeWidth="2.2" />
          <path d="M20 154 Q35 138, 50 154 Q65 138, 80 154" fill="none" stroke={p.slate} strokeWidth="2" />
          <path d="M18 159 Q50 156, 82 159" stroke={p.ochre} strokeWidth="2.2" fill="none" opacity="0.7" />
          {/* Right: White Pagoda Mountain (白塔山白塔) */}
          <path d="M200 160 Q228 144, 256 160 Z" fill={p.ochre} opacity="0.55" />
          <rect x="219" y="140" width="18" height="10" fill={p.cream} stroke={p.ink} strokeWidth="1.1" />
          <path d="M218 140 C218 127, 238 127, 238 140 Z" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <path d="M223 128 L228 111 L233 128 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.1" />
        </g>
      );

    // 42. 西宁：塔尔寺金顶白墙红带 + 藏式佛塔
    case 'xining':
      return (
        <g>
          {/* Left: Row of Tibetan Stupas (塔尔寺如意八塔简化) */}
          {[32, 47, 62].map((sx) => (
            <g key={sx}>
              <rect x={sx - 5} y="148" width="10" height="12" fill={p.cream} stroke={p.ink} strokeWidth="1" />
              <path d={`M${sx - 5} 148 C${sx - 5} 139, ${sx + 5} 139, ${sx + 5} 148 Z`} fill={p.cream} stroke={p.ink} strokeWidth="1" />
              <path d={`M${sx - 2.5} 140 L${sx} 131 L${sx + 2.5} 140 Z`} fill={p.gold} stroke={p.ink} strokeWidth="0.9" />
            </g>
          ))}
          {/* Right: Kumbum Monastery Golden Roof Hall (塔尔寺金顶) */}
          <rect x="206" y="137" width="44" height="23" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <rect x="206" y="137" width="44" height="5" fill={p.vermilion} />
          <path d="M202 137 Q228 129, 254 137 L245 126 H211 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.2" />
          <circle cx="228" cy="124" r="2.2" fill={p.gold} stroke={p.ink} strokeWidth="0.85" />
        </g>
      );

    // 43. 银川：海宝赭红古塔 + 远景淡青贺兰山
    case 'yinchuan':
      return (
        <g>
          {/* Left: Helan Mountain Range (贺兰山) */}
          <path d="M18 160 L38 134 L52 146 L68 128 L86 160 Z" fill={p.slate} opacity="0.48" stroke={p.ink} strokeWidth="1" strokeLinejoin="round" />
          {/* Right: Haibao Pagoda (海宝塔) */}
          <rect x="215" y="146" width="26" height="14" fill={p.terracotta} stroke={p.ink} strokeWidth="1.15" />
          <path d="M211 146 H245 L240 140 H216 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <rect x="218" y="131" width="20" height="9" fill={p.terracotta} stroke={p.ink} strokeWidth="1.1" />
          <path d="M214 131 H242 L238 125 H218 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <rect x="220" y="117" width="16" height="8" fill={p.terracotta} stroke={p.ink} strokeWidth="1.05" />
          <path d="M217 117 H239 L228 104 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.1" />
        </g>
      );

    // 44. 乌鲁木齐：国际大巴扎暖砂金宣礼塔与绿松石穹顶 + 天山雪峰
    case 'urumqi':
      return (
        <g>
          {/* Left: Tianshan Snow Peaks (天山雪峰) */}
          <path d="M18 160 L42 126 L56 141 L70 122 L88 160 Z" fill={p.blue} opacity="0.55" stroke={p.ink} strokeWidth="1" strokeLinejoin="round" />
          <path d="M35 136 L42 126 L49 136 L44 134 L42 137 L40 134 Z M63 132 L70 122 L77 132 L72 130 L70 133 L68 130 Z" fill={p.cream} />
          {/* Right: Xinjiang Grand Bazaar Minaret & Dome (国际大巴扎) */}
          <rect x="200" y="140" width="34" height="20" fill={p.ochre} stroke={p.ink} strokeWidth="1.15" />
          <path d="M204 140 C204 126, 230 126, 230 140 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.15" />
          <path d="M212 160 V149 A5 5 0 0 1 222 149 V160 Z" fill={isNight ? p.glow : p.cream} stroke={p.ink} strokeWidth="0.9" />
          {/* Signature tall brick Silk Road watchtower */}
          <path d="M238 160 L241 108 H251 L254 160 Z" fill={p.gold} stroke={p.ink} strokeWidth="1.15" />
          <path d="M239 108 C240 100, 252 100, 253 108 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.1" />
          <line x1="246" y1="95" x2="246" y2="101" stroke={p.gold} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );

    // 45. 东京：蓝白富士山 + 红白东京塔
    case 'tokyo':
      return (
        <g>
          {/* Left: Mount Fuji (富士山) */}
          <path d="M18 160 L46 128 H60 L88 160 Z" fill={p.blue} stroke={p.ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M40 135 L46 128 H60 L66 135 L59 133 L53 137 L47 133 Z" fill={p.cream} />
          {/* Right: Red & White Tokyo Tower (东京塔) */}
          <path d="M212 160 C219 144, 223 125, 226 98 C229 125, 233 144, 240 160 Z" fill={p.vermilion} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <rect x="219" y="140" width="14" height="5" fill={p.cream} stroke={p.ink} strokeWidth="0.9" />
          <rect x="222" y="122" width="8" height="4.5" fill={p.cream} stroke={p.ink} strokeWidth="0.85" />
          <path d="M219 160 Q226 150, 233 160 Z" fill={isNight ? '#323A46' : '#F3ECE2'} />
          <line x1="226" y1="88" x2="226" y2="98" stroke={p.cream} strokeWidth="1.7" strokeLinecap="round" />
          {isNight && <circle cx="226" cy="88" r="1.6" fill={p.glow} />}
        </g>
      );

    // 46. 纽约：淡铜绿自由女神像剪影 + 暖灰帝国大厦
    case 'new-york':
      return (
        <g>
          {/* Left: Statue of Liberty copper-jade silhouette */}
          <rect x="34" y="147" width="22" height="13" fill={p.ochre} stroke={p.ink} strokeWidth="1.1" />
          <path d="M39 147 L42 124 H48 L51 147 Z" fill={p.jade} stroke={p.ink} strokeWidth="1.1" />
          <circle cx="45" cy="120" r="3.4" fill={p.jade} stroke={p.ink} strokeWidth="1" />
          <path d="M48 127 L55 113" stroke={p.jade} strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="55.5" cy="110.5" r="2.5" fill={p.gold} />
          {/* Right: Empire State Building */}
          <path d="M213 160 V135 H218 V119 H223 V107 H233 V119 H238 V135 H243 V160 Z" fill={p.slate} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <line x1="228" y1="90" x2="228" y2="107" stroke={p.cream} strokeWidth="1.6" strokeLinecap="round" />
          {[124, 134, 144].map((wy) => (
            <line key={wy} x1="222" y1={wy} x2="234" y2={wy} stroke={isNight ? p.glow : p.cream} strokeWidth="1.3" strokeDasharray="2 3" opacity="0.75" />
          ))}
        </g>
      );

    // 47. 巴黎：暖铁棕埃菲尔铁塔 + 奶白凯旋门
    case 'paris':
      return (
        <g>
          {/* Left: Arc de Triomphe (凯旋门) */}
          <rect x="26" y="131" width="40" height="29" fill={p.cream} stroke={p.ink} strokeWidth="1.15" />
          <rect x="24" y="129" width="44" height="5" fill={p.ochre} stroke={p.ink} strokeWidth="1.05" />
          <path d="M39 160 V146 A7 7 0 0 1 53 146 V160 Z" fill={isNight ? '#323A46' : '#E7DEC8'} stroke={p.ink} strokeWidth="1.1" />
          {/* Right: Eiffel Tower warm iron-ochre (埃菲尔铁塔) */}
          <path d="M212 160 C220 142, 224 122, 227 94 C230 122, 234 142, 242 160 Z" fill={p.ochre} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M219 160 Q227 149, 235 160 Z" fill={isNight ? '#323A46' : '#F3ECE2'} stroke={p.ink} strokeWidth="1" />
          <rect x="218" y="141" width="18" height="3.2" fill={p.terracotta} stroke={p.ink} strokeWidth="0.9" />
          <rect x="222" y="124" width="10" height="2.8" fill={p.terracotta} stroke={p.ink} strokeWidth="0.85" />
          <line x1="227" y1="86" x2="227" y2="94" stroke={p.ochre} strokeWidth="1.6" strokeLinecap="round" />
          {isNight && <circle cx="227" cy="86" r="1.6" fill={p.glow} />}
        </g>
      );

    default:
      return null;
  }
}
