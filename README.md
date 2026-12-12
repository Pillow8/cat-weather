# 小猫天气预报（Cat Weather）

一款**苹果液态玻璃（Liquid Glass）**风格的移动优先 3D PWA 天气应用——根据当地实时天气、温度、空气质量与昼夜作息，让 12 种自然四足 Q 版软陶猫狗换上材质分明的极简宠物穿搭，置身于专属 3D 微缩城市地标与动态雨雪风场景之中。

- **线上体验**：https://cat-weather-app.pages.dev
- **12 品种 3D 交互预览台**：https://cat-weather-app.pages.dev/?preview=3d-gate
- **原创设计**：© 2026 先吃早茶

## 核心特性

- **全 12 种自然四足 Q 版 3D 软陶猫狗**：覆盖 6 大类常见家猫（大橘、英短、布偶、美短、三花、暹罗）与 6 大类常见家犬（柴犬、柯基、金毛、泰迪、哈士奇、比熊），支持水平阻尼拖拽把玩、轻点摸摸互动与 23:00–05:59 趴睡团子姿态；全应用严格单 WebGL 渲染器复用，按需懒加载且保留 0ms SVG 离线兜底。
- **3D 立体微缩城市地标与雨雪风特效**：内置圆润软陶微缩岛屿与立体城景（北京、上海、广州、深圳、成都、东京、纽约、巴黎、伦敦等及夜间暖光窗，SVG 模式保留全量 77 座国内外城市插画），支持真 3D 多层飘雪、斜向雨丝与地面扩散水圈涟漪、3D 流动风带与翻飞落叶及轻雾效果。
- **实时天气与莫兰迪材质穿搭引擎**：接入 Open-Meteo 实时天气、5 日可展开温差条预报与紫外线峰值，结合中国国标 HJ 633-2026 空气质量（AQI / PM2.5 / PM10 / O₃），自动匹配低饱和莫兰迪宠物背心、缎面羽绒背心、柔亮奶油雨披及医用浅蓝 / N95 雾蓝口罩。
- **苹果液态玻璃（Liquid Glass）零卡顿视觉**：随天气与昼夜自动切换乳白亮玻璃 / 深曜烟熏玻璃与动态静态渐变天色，真 `backdrop-filter` 严格控制在 1–2 层，主卡片采用光学镜面拟态与 WCAG AA 高对比度色板，搜索与宠物切换采用弹簧悬浮玻璃抽屉。
- **全国区县 + 全球首都搜索与本地收藏**：内置 3,577 个中国省市区县索引与 56 个全球主要城市/首都，支持本机持久收藏最多 12 个常用地点（兼容桌面 PWA）及顶栏常驻横向胶囊快切。
- **PWA 离线与桌面安装**：支持添加到手机/桌面主屏幕、15 分钟智能刷新、Service Worker 入口壳与 3D 运行时缓存隔离。

## 技术栈

- **前端与 3D**：React 19 + TypeScript + Vite 6 + Three.js（按需分包懒加载）+ 原生 CSS Design Tokens
- **边缘接口**：Cloudflare Pages Functions（`/api/air-quality` 空气质量代理，支持可选 `WAQI_TOKEN` 并自动回退 Open-Meteo CAMS）
- **测试**：Vitest（13 个测试套件，172 项自动化单测）

## 目录结构

```text
├── functions/api/          # Cloudflare Pages Functions 边缘接口
├── public/                 # PWA Manifest、Service Worker、图标与全国区县索引
├── scripts/                # 本地静态构建预览脚本
├── src/
│   ├── api/                # Open-Meteo、地理逆解析、中国区县与全球城市搜索
│   ├── components/         # 天气卡片、搜索栏、宠物与城市地标 SVG 组件
│   ├── domain/             # 天气归一化、国标 AQI、穿搭/建议引擎、状态机与单测
│   ├── storage/            # 本地缓存、收藏城市与宠物偏好持久化
│   └── styles/             # 暖纸视觉设计 Token 与响应式样式
└── vite.config.ts
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动本地开发
npm run dev

# 运行全部单测
npm test

# 类型检查并构建生产包
npm run build

# 部署到 Cloudflare Pages
npm run deploy
```

> 可选配置：在 Cloudflare Pages 环境变量或本地 `.dev.vars` 中配置 `WAQI_TOKEN`，可优先获取实时地面监测站 AQI 数据；未配置时自动降级为 Open-Meteo 空气质量模型估算。
