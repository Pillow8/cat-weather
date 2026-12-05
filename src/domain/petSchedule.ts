import type { CityLocation, WeatherSnapshot } from './types';

export type CityLandmarkId =
  // 4 直辖市 + 3 港澳台
  | 'beijing'
  | 'shanghai'
  | 'tianjin'
  | 'chongqing'
  | 'hong-kong'
  | 'macau'
  | 'taipei'
  // 27 省会与自治区首府
  | 'shijiazhuang'
  | 'taiyuan'
  | 'hohhot'
  | 'shenyang'
  | 'changchun'
  | 'harbin'
  | 'nanjing'
  | 'hangzhou'
  | 'hefei'
  | 'fuzhou'
  | 'nanchang'
  | 'jinan'
  | 'zhengzhou'
  | 'wuhan'
  | 'changsha'
  | 'guangzhou'
  | 'nanning'
  | 'haikou'
  | 'chengdu'
  | 'guiyang'
  | 'kunming'
  | 'lhasa'
  | 'xian'
  | 'lanzhou'
  | 'xining'
  | 'yinchuan'
  | 'urumqi'
  // 10 热门一二线与计划单列市
  | 'shenzhen'
  | 'suzhou'
  | 'qingdao'
  | 'xiamen'
  | 'dalian'
  | 'ningbo'
  | 'wuxi'
  | 'foshan'
  | 'dongguan'
  | 'sanya'
  // 33 世界各国首都与国际热门都市
  | 'tokyo'
  | 'new-york'
  | 'paris'
  | 'london'
  | 'seoul'
  | 'singapore'
  | 'bangkok'
  | 'kuala-lumpur'
  | 'hanoi'
  | 'jakarta'
  | 'new-delhi'
  | 'dubai'
  | 'riyadh'
  | 'istanbul'
  | 'cairo'
  | 'rome'
  | 'berlin'
  | 'madrid'
  | 'lisbon'
  | 'amsterdam'
  | 'brussels'
  | 'vienna'
  | 'bern'
  | 'prague'
  | 'athens'
  | 'stockholm'
  | 'copenhagen'
  | 'reykjavik'
  | 'moscow'
  | 'washington-dc'
  | 'ottawa'
  | 'sydney'
  | 'wellington'
  | null;

export type ActiveCityLandmarkId = Exclude<CityLandmarkId, null>;

export interface CityLandmarkMeta {
  id: ActiveCityLandmarkId;
  cityName: string;
  landmarkLabel: string;
  cjkExact: string[];
  /** Expected Chinese province/region (if applicable) to prevent cross-province namesake collisions like 辽源西安区 vs 陕西西安. */
  provinceCjk?: string;
  /** Expected English province/country token when matching Latin geocoder names (e.g. "jiangsu", "france"). */
  latinProvinceOrCountry?: string;
  latinPattern: RegExp;
  /** Optional province guard for ambiguous Latin pinyin names (e.g. Suzhou Jiangsu vs Anhui, Fuzhou Fujian vs Jiangxi). */
  latinExcludePattern?: RegExp;
}

const CHINA_PROVINCE_TOKENS = new Set([
  '北京', '天津', '上海', '重庆', '河北', '山西', '内蒙古', '辽宁', '吉林', '黑龙江',
  '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南', '广东',
  '广西', '海南', '四川', '贵州', '云南', '西藏', '陕西', '甘肃', '青海', '宁夏',
  '新疆', '香港', '澳门', '台湾',
]);

const LATIN_PROVINCE_TOKENS = [
  'beijing', 'tianjin', 'shanghai', 'chongqing', 'hebei', 'shanxi', 'inner mongolia', 'neimenggu',
  'liaoning', 'jilin', 'heilongjiang', 'jiangsu', 'zhejiang', 'anhui', 'fujian', 'jiangxi',
  'shandong', 'henan', 'hubei', 'hunan', 'guangdong', 'guangxi', 'hainan', 'sichuan', 'guizhou',
  'yunnan', 'tibet', 'xizang', 'shaanxi', 'gansu', 'qinghai', 'ningxia', 'xinjiang', 'taiwan',
  'texas', 'ontario', 'kentucky', 'tennessee', 'illinois', 'maine', 'arkansas', 'idaho',
];

export const CITY_LANDMARKS: readonly CityLandmarkMeta[] = [
  // ---- 4 直辖市 ----
  { id: 'beijing', cityName: '北京', landmarkLabel: '故宫太和殿与角楼', cjkExact: ['北京'], provinceCjk: '北京', latinPattern: /(?:^|[^a-z])(?:beijing|peking)(?:$|[^a-z])/i },
  { id: 'shanghai', cityName: '上海', landmarkLabel: '东方明珠与外滩', cjkExact: ['上海'], provinceCjk: '上海', latinPattern: /(?:^|[^a-z])shanghai(?:$|[^a-z])/i },
  { id: 'tianjin', cityName: '天津', landmarkLabel: '天津之眼摩天轮', cjkExact: ['天津'], provinceCjk: '天津', latinPattern: /(?:^|[^a-z])tianjin(?:$|[^a-z])/i },
  { id: 'chongqing', cityName: '重庆', landmarkLabel: '洪崖洞与千厮门大桥', cjkExact: ['重庆', '重慶'], provinceCjk: '重庆', latinPattern: /(?:^|[^a-z])chongqing(?:$|[^a-z])/i },

  // ---- 3 港澳台 ----
  { id: 'hong-kong', cityName: '香港', landmarkLabel: '中银大厦与维港', cjkExact: ['香港'], provinceCjk: '香港', latinPattern: /(?:^|[^a-z])hong[\s-]?kong(?:$|[^a-z])/i },
  { id: 'macau', cityName: '澳门', landmarkLabel: '大三巴牌坊', cjkExact: ['澳门', '澳門'], provinceCjk: '澳门', latinPattern: /(?:^|[^a-z])maca[uo](?:$|[^a-z])/i },
  { id: 'taipei', cityName: '台北', landmarkLabel: '台北 101 大楼', cjkExact: ['台北', '臺北'], provinceCjk: '台湾', latinPattern: /(?:^|[^a-z])taipei(?:$|[^a-z])/i },

  // ---- 27 省会与自治区首府 ----
  { id: 'shijiazhuang', cityName: '石家庄', landmarkLabel: '正定古寺与电视塔', cjkExact: ['石家庄'], provinceCjk: '河北', latinPattern: /(?:^|[^a-z])shijiazhuang(?:$|[^a-z])/i },
  { id: 'taiyuan', cityName: '太原', landmarkLabel: '永祚寺凌霄双塔', cjkExact: ['太原'], provinceCjk: '山西', latinPattern: /(?:^|[^a-z])taiyuan(?:$|[^a-z])/i },
  { id: 'hohhot', cityName: '呼和浩特', landmarkLabel: '大召金顶与草原毡包', cjkExact: ['呼和浩特'], provinceCjk: '内蒙古', latinPattern: /(?:^|[^a-z])(?:hohhot|huhehaote)(?:$|[^a-z])/i },
  { id: 'shenyang', cityName: '沈阳', landmarkLabel: '沈阳故宫大政殿', cjkExact: ['沈阳', '瀋陽'], provinceCjk: '辽宁', latinPattern: /(?:^|[^a-z])shenyang(?:$|[^a-z])/i },
  { id: 'changchun', cityName: '长春', landmarkLabel: '太阳鸟雕塑与绿瓦宫殿', cjkExact: ['长春', '長春'], provinceCjk: '吉林', latinPattern: /(?:^|[^a-z])changchun(?:$|[^a-z])/i },
  { id: 'harbin', cityName: '哈尔滨', landmarkLabel: '圣索菲亚教堂穹顶', cjkExact: ['哈尔滨', '哈爾濱'], provinceCjk: '黑龙江', latinPattern: /(?:^|[^a-z])harbin(?:$|[^a-z])/i },
  { id: 'nanjing', cityName: '南京', landmarkLabel: '鸡鸣古寺与夫子庙牌坊', cjkExact: ['南京'], provinceCjk: '江苏', latinProvinceOrCountry: 'jiangsu', latinPattern: /(?:^|[^a-z])nanjing(?:$|[^a-z])/i },
  { id: 'hangzhou', cityName: '杭州', landmarkLabel: '西湖雷峰塔与断桥柳岸', cjkExact: ['杭州'], provinceCjk: '浙江', latinPattern: /(?:^|[^a-z])hangzhou(?:$|[^a-z])/i },
  { id: 'hefei', cityName: '合肥', landmarkLabel: '天鹅湖大剧院与包公园', cjkExact: ['合肥'], provinceCjk: '安徽', latinPattern: /(?:^|[^a-z])hefei(?:$|[^a-z])/i },
  {
    id: 'fuzhou',
    cityName: '福州',
    landmarkLabel: '三坊七巷马鞍墙与白塔',
    cjkExact: ['福州'],
    provinceCjk: '福建',
    latinPattern: /(?:^|[^a-z])fuzhou(?:$|[^a-z])/i,
    latinExcludePattern: /jiangxi/i,
  },
  { id: 'nanchang', cityName: '南昌', landmarkLabel: '滕王阁绿瓦重檐', cjkExact: ['南昌'], provinceCjk: '江西', latinPattern: /(?:^|[^a-z])nanchang(?:$|[^a-z])/i },
  { id: 'jinan', cityName: '济南', landmarkLabel: '大明湖超然楼与泉荷', cjkExact: ['济南', '濟南'], provinceCjk: '山东', latinPattern: /(?:^|[^a-z])jinan(?:$|[^a-z])/i },
  { id: 'zhengzhou', cityName: '郑州', landmarkLabel: '二七纪念塔与大玉米楼', cjkExact: ['郑州', '鄭州'], provinceCjk: '河南', latinPattern: /(?:^|[^a-z])zhengzhou(?:$|[^a-z])/i },
  { id: 'wuhan', cityName: '武汉', landmarkLabel: '黄鹤楼与长江大桥', cjkExact: ['武汉', '武漢'], provinceCjk: '湖北', latinPattern: /(?:^|[^a-z])wuhan(?:$|[^a-z])/i },
  { id: 'changsha', cityName: '长沙', landmarkLabel: '岳麓山爱晚亭与红枫', cjkExact: ['长沙', '長沙'], provinceCjk: '湖南', latinPattern: /(?:^|[^a-z])changsha(?:$|[^a-z])/i },
  { id: 'guangzhou', cityName: '广州', landmarkLabel: '广州塔小蛮腰与骑楼', cjkExact: ['广州', '廣州'], provinceCjk: '广东', latinPattern: /(?:^|[^a-z])(?:guangzhou|canton)(?:$|[^a-z])/i },
  { id: 'nanning', cityName: '南宁', landmarkLabel: '朱槿花会展穹顶与椰林', cjkExact: ['南宁', '南寧'], provinceCjk: '广西', latinPattern: /(?:^|[^a-z])nanning(?:$|[^a-z])/i },
  { id: 'haikou', cityName: '海口', landmarkLabel: '南洋骑楼与热带椰风', cjkExact: ['海口'], provinceCjk: '海南', latinPattern: /(?:^|[^a-z])haikou(?:$|[^a-z])/i },
  { id: 'chengdu', cityName: '成都', landmarkLabel: '安顺廊桥与翠竹', cjkExact: ['成都'], provinceCjk: '四川', latinPattern: /(?:^|[^a-z])chengdu(?:$|[^a-z])/i },
  { id: 'guiyang', cityName: '贵阳', landmarkLabel: '甲秀楼与浮玉桥', cjkExact: ['贵阳', '貴陽'], provinceCjk: '贵州', latinPattern: /(?:^|[^a-z])guiyang(?:$|[^a-z])/i },
  { id: 'kunming', cityName: '昆明', landmarkLabel: '金马碧鸡坊与滇池海鸥', cjkExact: ['昆明'], provinceCjk: '云南', latinPattern: /(?:^|[^a-z])kunming(?:$|[^a-z])/i },
  { id: 'lhasa', cityName: '拉萨', landmarkLabel: '布达拉宫红白金顶', cjkExact: ['拉萨', '拉薩'], provinceCjk: '西藏', latinPattern: /(?:^|[^a-z])(?:lhasa|lasa)(?:$|[^a-z])/i },
  { id: 'xian', cityName: '西安', landmarkLabel: '大雁塔与古城墙', cjkExact: ['西安'], provinceCjk: '陕西', latinProvinceOrCountry: 'shaanxi', latinPattern: /(?:^|[^a-z])(?:xi'an|xian)(?:$|[^a-z])/i },
  { id: 'lanzhou', cityName: '兰州', landmarkLabel: '中山铁桥与白塔山', cjkExact: ['兰州', '蘭州'], provinceCjk: '甘肃', latinPattern: /(?:^|[^a-z])lanzhou(?:$|[^a-z])/i },
  { id: 'xining', cityName: '西宁', landmarkLabel: '塔尔寺金顶与白塔', cjkExact: ['西宁', '西寧'], provinceCjk: '青海', latinPattern: /(?:^|[^a-z])xining(?:$|[^a-z])/i },
  { id: 'yinchuan', cityName: '银川', landmarkLabel: '海宝古塔与贺兰山', cjkExact: ['银川', '銀川'], provinceCjk: '宁夏', latinPattern: /(?:^|[^a-z])yinchuan(?:$|[^a-z])/i },
  { id: 'urumqi', cityName: '乌鲁木齐', landmarkLabel: '国际大巴扎与天山雪峰', cjkExact: ['乌鲁木齐', '烏魯木齊'], provinceCjk: '新疆', latinPattern: /(?:^|[^a-z])(?:urumqi|wulumuqi)(?:$|[^a-z])/i },

  // ---- 10 热门一二线与计划单列市 ----
  { id: 'shenzhen', cityName: '深圳', landmarkLabel: '春笋大厦与平安金融中心', cjkExact: ['深圳'], provinceCjk: '广东', latinPattern: /(?:^|[^a-z])shenzhen(?:$|[^a-z])/i },
  {
    id: 'suzhou',
    cityName: '苏州',
    landmarkLabel: '虎丘古塔与粉墙黛瓦',
    cjkExact: ['苏州', '蘇州'],
    provinceCjk: '江苏',
    latinPattern: /(?:^|[^a-z])suzhou(?:$|[^a-z])/i,
    latinExcludePattern: /(?:anhui|gansu)/i,
  },
  { id: 'qingdao', cityName: '青岛', landmarkLabel: '栈桥回澜阁与红瓦海湾', cjkExact: ['青岛', '青島'], provinceCjk: '山东', latinPattern: /(?:^|[^a-z])qingdao(?:$|[^a-z])/i },
  { id: 'xiamen', cityName: '厦门', landmarkLabel: '鼓浪屿八卦楼与椰湾', cjkExact: ['厦门', '廈門'], provinceCjk: '福建', latinPattern: /(?:^|[^a-z])(?:xiamen|amoy)(?:$|[^a-z])/i },
  { id: 'dalian', cityName: '大连', landmarkLabel: '星海湾大桥与欧式尖塔', cjkExact: ['大连', '大連'], provinceCjk: '辽宁', latinPattern: /(?:^|[^a-z])dalian(?:$|[^a-z])/i },
  { id: 'ningbo', cityName: '宁波', landmarkLabel: '天一阁书楼与老外滩', cjkExact: ['宁波', '寧波'], provinceCjk: '浙江', latinPattern: /(?:^|[^a-z])ningbo(?:$|[^a-z])/i },
  { id: 'wuxi', cityName: '无锡', landmarkLabel: '鼋头渚太湖帆影与春樱', cjkExact: ['无锡', '無錫'], provinceCjk: '江苏', latinPattern: /(?:^|[^a-z])wuxi(?:$|[^a-z])/i },
  { id: 'foshan', cityName: '佛山', landmarkLabel: '岭南祖庙镬耳屋山墙', cjkExact: ['佛山'], provinceCjk: '广东', latinPattern: /(?:^|[^a-z])foshan(?:$|[^a-z])/i },
  { id: 'dongguan', cityName: '东莞', landmarkLabel: '可园亭台与国贸双塔', cjkExact: ['东莞', '東莞'], provinceCjk: '广东', latinPattern: /(?:^|[^a-z])dongguan(?:$|[^a-z])/i },
  { id: 'sanya', cityName: '三亚', landmarkLabel: '凤凰岛帆楼与南海椰林', cjkExact: ['三亚', '三亞'], provinceCjk: '海南', latinPattern: /(?:^|[^a-z])sanya(?:$|[^a-z])/i },

  // ---- 33 世界各国首都与国际热门都市 ----
  { id: 'tokyo', cityName: '东京', landmarkLabel: '红白东京塔与富士山', cjkExact: ['东京', '東京'], latinProvinceOrCountry: 'japan', latinPattern: /(?:^|[^a-z])tokyo(?:$|[^a-z])/i },
  { id: 'new-york', cityName: '纽约', landmarkLabel: '自由女神与帝国大厦', cjkExact: ['纽约', '紐約'], latinProvinceOrCountry: 'united states', latinPattern: /(?:^|[^a-z])new[\s-]?york(?:$|[^a-z])/i },
  { id: 'paris', cityName: '巴黎', landmarkLabel: '埃菲尔铁塔与凯旋门', cjkExact: ['巴黎'], latinProvinceOrCountry: 'france', latinPattern: /(?:^|[^a-z])paris(?:$|[^a-z])/i },
  { id: 'london', cityName: '伦敦', landmarkLabel: '大本钟与红双层巴士', cjkExact: ['伦敦', '倫敦'], latinProvinceOrCountry: 'united kingdom', latinPattern: /(?:^|[^a-z])london(?:$|[^a-z])/i },
  { id: 'seoul', cityName: '首尔', landmarkLabel: 'N首尔塔与光化门', cjkExact: ['首尔', '首爾'], latinProvinceOrCountry: 'south korea', latinPattern: /(?:^|[^a-z])seoul(?:$|[^a-z])/i },
  { id: 'singapore', cityName: '新加坡', landmarkLabel: '滨海湾金沙与超级树', cjkExact: ['新加坡'], latinProvinceOrCountry: 'singapore', latinPattern: /(?:^|[^a-z])singapore(?:$|[^a-z])/i },
  { id: 'bangkok', cityName: '曼谷', landmarkLabel: '大皇宫金顶佛塔', cjkExact: ['曼谷'], latinProvinceOrCountry: 'thailand', latinPattern: /(?:^|[^a-z])bangkok(?:$|[^a-z])/i },
  { id: 'kuala-lumpur', cityName: '吉隆坡', landmarkLabel: '国油双子塔', cjkExact: ['吉隆坡'], latinProvinceOrCountry: 'malaysia', latinPattern: /(?:^|[^a-z])kuala[\s-]?lumpur(?:$|[^a-z])/i },
  { id: 'hanoi', cityName: '河内', landmarkLabel: '独柱寺与还剑湖龟塔', cjkExact: ['河内', '河內'], latinProvinceOrCountry: 'vietnam', latinPattern: /(?:^|[^a-z])hanoi(?:$|[^a-z])/i },
  { id: 'jakarta', cityName: '雅加达', landmarkLabel: '民族独立纪念碑火炬', cjkExact: ['雅加达', '雅加達'], latinProvinceOrCountry: 'indonesia', latinPattern: /(?:^|[^a-z])jakarta(?:$|[^a-z])/i },
  { id: 'new-delhi', cityName: '新德里', landmarkLabel: '印度门与白莲花寺', cjkExact: ['新德里', '德里'], latinProvinceOrCountry: 'india', latinPattern: /(?:^|[^a-z])(?:new[\s-]?)?delhi(?:$|[^a-z])/i },
  { id: 'dubai', cityName: '迪拜', landmarkLabel: '哈利法塔与帆船酒店', cjkExact: ['迪拜', '杜拜'], latinProvinceOrCountry: 'united arab emirates', latinPattern: /(?:^|[^a-z])dubai(?:$|[^a-z])/i },
  { id: 'riyadh', cityName: '利雅得', landmarkLabel: '王国中心拱顶塔', cjkExact: ['利雅得', '利雅德'], latinProvinceOrCountry: 'saudi arabia', latinPattern: /(?:^|[^a-z])riyadh(?:$|[^a-z])/i },
  { id: 'istanbul', cityName: '伊斯坦布尔', landmarkLabel: '蓝色清真寺多穹顶', cjkExact: ['伊斯坦布尔', '伊斯坦堡'], latinProvinceOrCountry: 'turkey', latinPattern: /(?:^|[^a-z])istanbul(?:$|[^a-z])/i },
  { id: 'cairo', cityName: '开罗', landmarkLabel: '吉萨金字塔与棕榈', cjkExact: ['开罗', '開羅'], latinProvinceOrCountry: 'egypt', latinPattern: /(?:^|[^a-z])cairo(?:$|[^a-z])/i },
  { id: 'rome', cityName: '罗马', landmarkLabel: '斗兽场与圣彼得圆顶', cjkExact: ['罗马', '羅馬'], latinProvinceOrCountry: 'italy', latinPattern: /(?:^|[^a-z])(?:rome|roma)(?:$|[^a-z])/i },
  { id: 'berlin', cityName: '柏林', landmarkLabel: '勃兰登堡门与电视塔', cjkExact: ['柏林'], latinProvinceOrCountry: 'germany', latinPattern: /(?:^|[^a-z])berlin(?:$|[^a-z])/i },
  { id: 'madrid', cityName: '马德里', landmarkLabel: '阿尔卡拉门与皇宫', cjkExact: ['马德里', '馬德里'], latinProvinceOrCountry: 'spain', latinPattern: /(?:^|[^a-z])madrid(?:$|[^a-z])/i },
  { id: 'lisbon', cityName: '里斯本', landmarkLabel: '贝伦塔与黄色老电车', cjkExact: ['里斯本'], latinProvinceOrCountry: 'portugal', latinPattern: /(?:^|[^a-z])(?:lisbon|lisboa)(?:$|[^a-z])/i },
  { id: 'amsterdam', cityName: '阿姆斯特丹', landmarkLabel: '运河彩屋与荷兰风车', cjkExact: ['阿姆斯特丹'], latinProvinceOrCountry: 'netherlands', latinPattern: /(?:^|[^a-z])amsterdam(?:$|[^a-z])/i },
  { id: 'brussels', cityName: '布鲁塞尔', landmarkLabel: '原子球塔与大广场', cjkExact: ['布鲁塞尔', '布魯塞爾'], latinProvinceOrCountry: 'belgium', latinPattern: /(?:^|[^a-z])(?:brussels|bruxelles)(?:$|[^a-z])/i },
  { id: 'vienna', cityName: '维也纳', landmarkLabel: '圣斯蒂芬大教堂与美泉宫', cjkExact: ['维也纳', '維也納'], latinProvinceOrCountry: 'austria', latinPattern: /(?:^|[^a-z])(?:vienna|wien)(?:$|[^a-z])/i },
  { id: 'bern', cityName: '伯尔尼', landmarkLabel: '阿尔卑斯雪峰与瑞士钟楼', cjkExact: ['伯尔尼', '伯恩'], latinProvinceOrCountry: 'switzerland', latinPattern: /(?:^|[^a-z])bern(?:$|[^a-z])/i },
  { id: 'prague', cityName: '布拉格', landmarkLabel: '查理大桥与提恩双尖塔', cjkExact: ['布拉格'], latinProvinceOrCountry: 'czechia', latinPattern: /(?:^|[^a-z])(?:prague|praha)(?:$|[^a-z])/i },
  { id: 'athens', cityName: '雅典', landmarkLabel: '卫城帕特农神庙', cjkExact: ['雅典'], latinProvinceOrCountry: 'greece', latinPattern: /(?:^|[^a-z])athens(?:$|[^a-z])/i },
  { id: 'stockholm', cityName: '斯德哥尔摩', landmarkLabel: '市政厅红砖塔与老城彩屋', cjkExact: ['斯德哥尔摩', '斯德哥爾摩'], latinProvinceOrCountry: 'sweden', latinPattern: /(?:^|[^a-z])stockholm(?:$|[^a-z])/i },
  { id: 'copenhagen', cityName: '哥本哈根', landmarkLabel: '新港五彩屋与帆船', cjkExact: ['哥本哈根'], latinProvinceOrCountry: 'denmark', latinPattern: /(?:^|[^a-z])(?:copenhagen|københavn)(?:$|[^a-z])/i },
  { id: 'reykjavik', cityName: '雷克雅未克', landmarkLabel: '哈尔格林姆斯阶梯教堂', cjkExact: ['雷克雅未克', '雷克雅維克'], latinProvinceOrCountry: 'iceland', latinPattern: /(?:^|[^a-z])reykjav[ií]k(?:$|[^a-z])/i },
  { id: 'moscow', cityName: '莫斯科', landmarkLabel: '圣瓦西里彩穹顶与红塔', cjkExact: ['莫斯科'], latinProvinceOrCountry: 'russia', latinPattern: /(?:^|[^a-z])moscow(?:$|[^a-z])/i },
  { id: 'washington-dc', cityName: '华盛顿', landmarkLabel: '华盛顿纪念碑与国会大厦', cjkExact: ['华盛顿', '華盛頓'], latinProvinceOrCountry: 'united states', latinPattern: /(?:^|[^a-z])washington(?:[\s-]?d\.?c\.?)?(?:$|[^a-z])/i },
  { id: 'ottawa', cityName: '渥太华', landmarkLabel: '国会山和平塔与红枫', cjkExact: ['渥太华', '渥太華'], latinProvinceOrCountry: 'canada', latinPattern: /(?:^|[^a-z])ottawa(?:$|[^a-z])/i },
  { id: 'sydney', cityName: '悉尼', landmarkLabel: '悉尼歌剧院与海港大桥', cjkExact: ['悉尼', '雪梨'], latinProvinceOrCountry: 'australia', latinPattern: /(?:^|[^a-z])sydney(?:$|[^a-z])/i },
  { id: 'wellington', cityName: '惠灵顿', landmarkLabel: '天空塔与帆船海湾', cjkExact: ['惠灵顿', '威靈頓'], latinProvinceOrCountry: 'new zealand', latinPattern: /(?:^|[^a-z])wellington(?:$|[^a-z])/i },
] as const;

const LANDMARK_BY_CJK = new Map<string, CityLandmarkMeta>();
for (const entry of CITY_LANDMARKS) {
  for (const token of entry.cjkExact) {
    LANDMARK_BY_CJK.set(token, entry);
  }
}

/**
 * Compute target city's current local hour (0-23) using its IANA timezone.
 * Falls back to observedAt ISO string hour if timezone formatting is unavailable.
 */
export function getTargetLocalHour(
  timezone: string | undefined,
  nowMs: number,
  observedAt?: string | null,
): number | null {
  if (timezone) {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        hour: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(nowMs);
      const raw = parts.find((p) => p.type === 'hour')?.value;
      if (raw !== undefined) {
        const hour = Number(raw);
        if (Number.isInteger(hour) && hour >= 0 && hour <= 23) {
          return hour;
        }
      }
    } catch {
      // Fallback below
    }
  }
  if (observedAt && observedAt.includes('T')) {
    const hour = Number(observedAt.slice(11, 13));
    if (Number.isInteger(hour) && hour >= 0 && hour <= 23) {
      return hour;
    }
  }
  return null;
}

/**
 * Unified sleep schedule across all weather conditions and timezones:
 * Pets sleep from 23:00 through 05:59 in the target city's local time,
 * and remain awake from 06:00 through 22:59.
 */
export function isPetSleepingTime(
  snapshot: WeatherSnapshot | null,
  nowMs = Date.now(),
): boolean {
  if (!snapshot) return false;
  const hour = getTargetLocalHour(snapshot.timezone, nowMs, snapshot.current.observedAt);
  if (hour === null) return false;
  return hour >= 23 || hour < 6;
}

/**
 * Determine whether the backdrop sky should be nocturnal.
 */
export function isNightBackdropTime(
  snapshot: WeatherSnapshot | null,
  nowMs = Date.now(),
): boolean {
  if (!snapshot) return false;
  if (snapshot.current.isDay === false) return true;
  if (snapshot.current.isDay === true) return false;
  const hour = getTargetLocalHour(snapshot.timezone, nowMs, snapshot.current.observedAt);
  return hour !== null && (hour >= 19 || hour < 6);
}

/**
 * Normalize a single Chinese administrative token without stripping "区"/"县"
 * so district namesakes like "西安区" (辽源/牡丹江) or "五大连池" (黑河) never collide with "西安" or "大连".
 */
function normalizeCjkAdminSegment(segment: string): string {
  return segment
    .trim()
    .replace(/(?:特别行政区|自治州|自治区|市|省)$/u, '')
    .trim();
}

/**
 * Conflict-free city landmark resolver:
 * 1. For CJK locations (all 3,577 Chinese regions & localized cities), splits name & region
 *    into clean administrative segments and checks exact normalized tokens (zero substring or pinyin collisions:
 *    e.g. 五大连池 != 大连, 西安区 != 西安, 宿州/肃州 != 苏州, 抚州 != 福州).
 * 2. For non-CJK international / English locations, applies word-bounded Latin regex with province guards.
 */
const COUNTRY_ALIASES: Record<string, RegExp> = {
  japan: /japan|日本/,
  'united states': /united states|usa|u\.s\.|美国/,
  france: /france|法国/,
  'united kingdom': /united kingdom|uk|britain|england|英国/,
  'south korea': /korea|韩国/,
  singapore: /singapore|新加坡/,
  thailand: /thailand|泰国/,
  malaysia: /malaysia|马来西亚/,
  vietnam: /vietnam|viet nam|越南/,
  indonesia: /indonesia|印度尼西亚|印尼/,
  india: /india|印度/,
  'united arab emirates': /emirates|uae|阿联酋/,
  'saudi arabia': /saudi|沙特/,
  turkey: /turkey|türkiye|土耳其/,
  egypt: /egypt|埃及/,
  italy: /italy|意大利/,
  germany: /germany|德国/,
  spain: /spain|西班牙/,
  portugal: /portugal|葡萄牙/,
  netherlands: /netherlands|holland|荷兰/,
  belgium: /belgium|比利时/,
  austria: /austria|奥地利/,
  switzerland: /switzerland|瑞士/,
  czechia: /czech|捷克/,
  greece: /greece|希腊/,
  sweden: /sweden|瑞典/,
  denmark: /denmark|丹麦/,
  iceland: /iceland|冰岛/,
  russia: /russia|俄罗斯/,
  canada: /canada|加拿大/,
  australia: /australia|澳大利亚/,
  'new zealand': /new zealand|新西兰/,
};

const US_CA_NAMESAKE_STATES = new Set([
  'texas', 'ontario', 'kentucky', 'tennessee', 'illinois', 'maine', 'arkansas', 'idaho', 'ohio', 'georgia', 'virginia',
]);

function passesGeoGuard(
  rule: CityLandmarkMeta,
  detectedCjkProvince: string | undefined,
  detectedLatinProvince: string | undefined,
  countryLower: string,
): boolean {
  if (rule.provinceCjk) {
    if (detectedCjkProvince && detectedCjkProvince !== rule.provinceCjk) return false;
    if (countryLower && !/china|中国|hong kong|macau|macao|taiwan|香港|澳门|台湾/.test(countryLower)) return false;
    if (rule.latinProvinceOrCountry && detectedLatinProvince && detectedLatinProvince !== rule.latinProvinceOrCountry) return false;
    return true;
  }
  if (rule.latinProvinceOrCountry) {
    const expectedCountry = rule.latinProvinceOrCountry;
    if (expectedCountry !== 'united states' && expectedCountry !== 'canada' && detectedLatinProvince && US_CA_NAMESAKE_STATES.has(detectedLatinProvince)) {
      return false;
    }
    if (countryLower) {
      const matcher = COUNTRY_ALIASES[expectedCountry];
      if (matcher && !matcher.test(countryLower)) return false;
    }
  }
  return true;
}

export function resolveCityLandmark(location: CityLocation | null | undefined): CityLandmarkId {
  if (!location) return null;

  const textForCjk = `${location.name} ${location.region ?? ''}`;
  const hasCjk = /[\u4e00-\u9fff]/.test(textForCjk);
  const nameHasCjk = /[\u4e00-\u9fff]/.test(location.name);
  const countryLower = (location.country ?? '').toLowerCase();
  const regionCountryLower = `${location.region ?? ''} ${location.country ?? ''}`.toLowerCase();
  const detectedLatinProvince = LATIN_PROVINCE_TOKENS.find((prov) =>
    new RegExp(`(?:^|[^a-z])${prov}(?:$|[^a-z])`, 'i').test(regionCountryLower),
  );

  if (hasCjk) {
    const cleanedRegionSegments = (location.region ? location.region.split(/[·,，/\s]+/) : [])
      .map(normalizeCjkAdminSegment)
      .filter(Boolean);
    const detectedCjkProvince = cleanedRegionSegments.find((seg) => CHINA_PROVINCE_TOKENS.has(seg));
    const candidates = [normalizeCjkAdminSegment(location.name), ...cleanedRegionSegments].filter(Boolean);

    for (const cleaned of candidates) {
      const matched = LANDMARK_BY_CJK.get(cleaned);
      if (!matched) continue;
      if (!passesGeoGuard(matched, detectedCjkProvince, detectedLatinProvince, countryLower)) continue;
      return matched.id;
    }
    // If the city name itself is Chinese (e.g. 宿州, 抚州, 五大连池), never fall back to Latin pinyin matching.
    if (nameHasCjk) return null;
  }

  // Match Latin names ONLY against location.name (never location.region, so "Vancouver, Washington" never hits Washington D.C.)
  const latinName = location.name.toLowerCase();
  const latinFull = `${location.name} ${location.region ?? ''} ${location.country ?? ''}`.toLowerCase();

  for (const rule of CITY_LANDMARKS) {
    if (rule.latinExcludePattern?.test(latinFull)) continue;
    if (!rule.latinPattern.test(latinName)) continue;
    if (!passesGeoGuard(rule, undefined, detectedLatinProvince, countryLower)) continue;
    return rule.id;
  }
  return null;
}
