import type { CatMood, WeatherRisk, WeatherRiskCode, WeatherSnapshot } from './types';

interface AdviceInput {
  mood: CatMood;
  snapshot: WeatherSnapshot;
  risks: WeatherRisk[];
  adviceStale: boolean;
}

const RISK_ADVICE: Record<WeatherRiskCode, string> = {
  storm: '遇到雷暴先留在室内，等预警解除后再出门。',
  freezing_precip: '冻雨容易让路面结冰，非必要出门可以先缓一缓。',
  snow: '出门穿防滑保暖的鞋，走台阶和斑马线时放慢些。',
  strong_wind: '出门避开树下和临时围挡，外套记得拉好拉链。',
  rain: '出门带一把伞，路上积水多的话换双防水鞋。',
  extreme_heat: '尽量避开午后高温时段，出门带水并走阴凉处。',
  muggy: '穿轻薄透气的衣服，长时间在户外记得喝水。',
  cold: '出门穿件保暖外套，骑车的话再带上手套。',
  freezing_night: '早晚出门穿暖些，遇到湿滑路面记得放慢脚步。',
  cooling: '预计今天最高温比昨天低，出门可以多带件外套。',
  fog: '雾大时放慢车速，步行过街多留意来往车辆。',
  poor_air: '外面空气不太透亮，出门备个口罩，尽量少做户外剧烈运动。',
  high_uv: '紫外线偏强，白天出门记得涂防晒或戴顶帽子。',
  temp_swing: '早晚温差大，出门加件薄外套，热了方便脱下。',
};

const MOOD_ADVICE: Record<CatMood, string> = {
  sunny_day: '白天出门可带帽子，阳光直晒时记得找些阴凉。',
  sunny_night: '晚上出门可带件薄外套，散步尽量走照明好的路。',
  cloudy: '衣服可以分层穿，走动热了就脱掉一件外套。',
  rainy: RISK_ADVICE.rain,
  windy: RISK_ADVICE.strong_wind,
  chilly: RISK_ADVICE.cold,
  snowy: RISK_ADVICE.snow,
  stormy: RISK_ADVICE.storm,
  foggy: RISK_ADVICE.fog,
  unknown: '天气信息暂不完整，出门前可以再看一眼预报。',
};

export function buildCatAdvice({ mood, snapshot, risks, adviceStale }: AdviceInput): string {
  if (adviceStale) return '天气数据更新时间较早，刷新后再查看出门建议。';

  const topRisk = risks.reduce<WeatherRisk | undefined>(
    (top, risk) => (!top || risk.priority < top.priority ? risk : top),
    undefined,
  );
  if (topRisk?.code === 'strong_wind' && risks.some((risk) => risk.code === 'rain')) {
    return '风大又有雨，出门优先穿带帽雨衣，避开树下和围挡。';
  }
  if (topRisk?.code === 'cooling') {
    const drop = Math.round(-(snapshot.cooling.deltaMaxC ?? 0));
    if (drop >= 5 && drop <= 99) {
      return `预计今天最高温比昨天低约${drop}℃，出门多带件外套。`;
    }
  }
  return topRisk ? RISK_ADVICE[topRisk.code] : MOOD_ADVICE[mood];
}
