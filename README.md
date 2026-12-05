# 小猫天气预报（Cat Weather）

一款暖纸极简风格的移动优先 PWA 天气应用——根据当地实时天气、温度、空气质量与昼夜作息，为小猫或小狗换上对应穿搭，并呈现所在城市的专属地标插画。

- **线上体验**：https://cat-weather-app.pages.dev
- **原创设计**：© 2026 先吃早茶

## 核心特性

- **12 种猫狗宠物与昼夜作息**：支持 6 大类常见家猫与 6 大类常见家犬自由切换，按城市当地时间 23:00–05:59 自动进入睡眠状态。
- **实时天气与智能穿搭引擎**：接入 Open-Meteo 实时天气、5 日预报与紫外线峰值，结合中国国标 HJ 633-2026 空气质量（AQI / PM2.5 / PM10 / O₃），自动匹配 8 套现代穿搭与出行配饰建议。
- **77 座国内外城市彩色地标插画**：覆盖全国 34 个省会/直辖市/特别行政区、10 座一二线热门城市及 33 座世界首都，并随晴、雨、雪、雾、昼夜切换背景氛围。
- **全国区县 + 全球首都搜索**：内置 3,577 个中国省市区县索引与 56 个全球主要城市/首都数据，并支持在线地理编码补全与浏览器定位。
- **本地收藏与顶栏快切**：支持本机持久化收藏最多 12 个常用地点（兼容 iPhone 添加到主屏幕后的独立 PWA），顶栏星标一键收藏、下方常驻横向胶囊快切，重名地点自动区分归属。
- **PWA 离线与桌面安装**：支持添加到手机/桌面主屏幕、15 分钟智能刷新与离线缓存兜底。

## 技术栈

- **前端**：React 19 + TypeScript + Vite 6 + 原生 CSS Design Tokens
- **边缘接口**：Cloudflare Pages Functions（`/api/air-quality` 空气质量代理，支持可选 `WAQI_TOKEN` 并自动回退 Open-Meteo CAMS）
- **测试**：Vitest（6 个测试套件，88 项自动化单测）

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
