# 哈吉鼠代肝

uni-app + Vue 3 + Vite + TypeScript + Pinia，可同时发布 H5 / PC 与微信、支付宝、抖音、快手小程序。
站点定位为《三角洲行动》代肝服务，所有业务内容由 JSON 配置驱动，页面不硬编码商品、打手、活动或图片。

- 品牌：哈吉鼠代肝，Logo 使用 `src/static/logo.png`（源文件 `apple-touch-icon.png`）
- 视觉：苹果液态玻璃 + 赛博朋克（深色底、磨砂半透明卡片、高光描边、霓虹蓝紫 / 青 / 品红）；移动端底部玻璃 Dock + 悬浮客服
- 动效：页面入场过渡、卡片悬停 / 按压反馈、滚动触发入场、列表错峰动画，均只使用 opacity / transform
- 结构：首页（主视觉 / 今日推荐 / 预存福利 / 热门推荐 / 板板权益 / 最新活动 / 陪玩团）、项目（端游 / 手游 + 分类 + 标签 + 排序）、陪玩、活动、权益、客服、订单草稿
- 数据：本地 JSON → 统一 service 层 → 后续可切换 HTTP 接口，页面无需改动
- 范围：仅展示与下单意向引导，不含后台、真实支付、真实登录、数据库

## 运行

```bash
npm install

# H5 / PC（默认 http://localhost:5173）
npm run dev:h5

# 微信小程序：生成 dist/dev/mp-weixin，用微信开发者工具导入
npm run dev:mp-weixin

# 支付宝小程序：生成 dist/dev/mp-alipay，用支付宝小程序开发者工具导入
npm run dev:mp-alipay

# 抖音小程序：生成 dist/dev/mp-toutiao，用抖音开发者工具导入
npm run dev:mp-toutiao

# 快手小程序：生成 dist/dev/mp-kuaishou，用快手开发者工具导入
npm run dev:mp-kuaishou

# 构建
npm run build:h5
npm run build:mp-weixin
npm run build:mp-alipay
npm run build:mp-toutiao
npm run build:mp-kuaishou

# 类型检查
npm run type-check
```

微信小程序需在 [src/manifest.json](src/manifest.json) 的 `mp-weixin.appid` 填入自己的 AppID（留空可用测试号）。
支付宝小程序需在 `manifest.json` 的 `mp-alipay.appid` 填入支付宝 AppID（留空可用工具内的测试应用）。
抖音小程序需在 `manifest.json` 的 `mp-toutiao.appid` 填入抖音小程序 AppID。
快手小程序需在 `manifest.json` 的 `mp-kuaishou.appid` 填入快手小程序 AppID。

## 目录结构

```
src/
├── pages/                 页面（路由见 pages.json）
│   ├── index/index        首页：轮播 / 快捷入口 / 热门服务 / 打手 / 活动 / 权益
│   ├── product/list       服务菜单：搜索 / 分类 / 标签 / 排序 / 加载更多
│   ├── product/detail     服务详情：规格 / 数量 / 预约 / 校验 / 订单摘要
│   ├── player/list        打手团队：游戏 / 段位 / 价格 / 标签筛选
│   ├── player/detail      打手详情
│   ├── activity/list      活动中心：状态筛选
│   ├── activity/detail    活动详情：奖励档位 / 规则 / 参与步骤
│   ├── rights/rights      权益规则
│   ├── service/service    客服联系
│   └── order/draft        订单草稿：复制 / 标记已发送 / 删除
├── components/            公共组件（导航、页脚、卡片、图片占位、状态视图、步进器）
├── services/              数据服务层（页面与 store 只依赖此处）
│   ├── config.ts          环境配置、接口地址与资源地址拼接
│   ├── http.ts            请求封装（超时 / token / loading / 统一错误）
│   ├── dataSource.ts      数据源单例（local / http 切换）
│   ├── adapters/          local.ts 读 JSON，http.ts 走接口
│   └── *Service.ts        config / product / player / activity / order / user / message
├── stores/                Pinia：site / product / player / activity / order
├── mock/data/             JSON 数据源（唯一直接读取 JSON 的位置在 adapters/local.ts）
├── types/                 业务类型与字段注释
├── utils/                 platform（分享/复制/拨号/预览）、format、storage
└── styles/theme.scss      主题变量与全局样式（App.vue 引入）
```

## 数据配置

| 文件 | 内容 | 对应类型 |
| --- | --- | --- |
| [src/mock/data/site.json](src/mock/data/site.json) | 站点信息、SEO、导航、轮播、客服、页脚、游戏字典 | `SiteConfig` |
| [src/mock/data/categories.json](src/mock/data/categories.json) | 商品分类 | `ProductCategory[]` |
| [src/mock/data/tags.json](src/mock/data/tags.json) | 商品标签字典（筛选用） | `TagItem[]` |
| [src/mock/data/products.json](src/mock/data/products.json) | 商品列表 + 详情（规格 / 保底 / 规则 / FAQ） | `ProductDetail[]` |
| [src/mock/data/players.json](src/mock/data/players.json) | 类型字典 + 打手列表 + 详情 | `{ types, list }` |
| [src/mock/data/activities.json](src/mock/data/activities.json) | 活动列表 + 详情（奖励 / 规则 / 步骤） | `ActivityDetail[]` |
| [src/mock/data/rights.json](src/mock/data/rights.json) | 权益规则 | `RightItem[]` |

字段说明在 [src/types](src/types) 中以注释形式给出，`common.ts` 包含 `MediaAsset`、`Money`、`PagedQuery`、`PagedResult` 等通用结构。

### 关键字段

- 图片：`MediaAsset = { src, label?, alt? }`，`src` 留空即渲染占位图，`label` 同时作为占位文案与加载失败兜底。
- 价格：`Money = { amount, unit }`，`unit` 支持「局 / 小时 / 单」，页面展示为 `¥金额/单位`。
- 商品规格：`specs[]` 的 `options[].priceDelta` 为相对基础价加价，`defaultSpecIds` 为默认选中的 optionId 列表。
- 活动状态：`startAt / endAt` 为 `YYYY-MM-DD HH:mm`，service 会按当前时间自动推导 `upcoming / ongoing / ended`。
- 分页：`PagedQuery`（page / pageSize / keyword / sortBy / sortOrder）→ `PagedResult`（list / total / page / pageSize / hasMore）。

## 图片替换

1. 站点 Logo 已放在 `src/static/logo.png`，修改 [site.json](src/mock/data/site.json) 的 `site.logo.image.src` 即可替换；H5 图标在 [index.html](index.html) 中引用同一文件。
2. 其他图片放到 `src/static/images/`（需自行新建目录）或上传到 CDN。
3. 将 JSON 中对应 `MediaAsset.src` 改为 `static/images/xxx.png`（本地）或 CDN 相对路径。
4. 若使用 CDN，在 `.env.local` 配置 `VITE_ASSETS_BASE_URL=https://cdn.example.com`，`src` 只需填相对路径，`resolveAssetUrl` 会自动拼接。
5. 未填写 `src` 时统一显示 CSS 占位图，不依赖任何真实图片。

## 新增内容

新增商品：
1. `categories.json` 确认分类存在（或新增分类）。
2. `products.json` 追加对象，必填 `id / title / categoryId / tags / cover / price / status / gallery / intro / highlights / specs / guarantees / rules / faq / minQty / maxQty / bookingRequired`。
3. 如需新标签，先在 `tags.json` 注册，再在商品 `tags` 中引用。

新增打手：
1. `players.json` 的 `list` 追加对象，`rankId` 必须存在于 `ranks`。
2. `gameIds` 引用 `site.json` 的 `games[].id`。

新增活动：
1. `activities.json` 追加对象，`startAt / endAt` 决定状态；`playIds` 可关联 `plays.json`。

新增页面：
1. 在 `src/pages/` 新建 `.vue`，在 `src/pages.json` 注册 `path` 与标题。
2. 需要出现在导航时，更新 `site.json` 的 `nav`。

## 接口切换与约定

`.env.local` 设置 `VITE_DATA_SOURCE=http` 与 `VITE_API_BASE_URL` 即切换为后台接口，页面与 store 无需修改。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/config/site` | 站点配置 |
| GET | `/api/products/categories` | 商品分类 |
| GET | `/api/products/tags` | 商品标签字典 |
| GET | `/api/products` | 商品列表（分页 / 搜索 / 筛选 / 排序） |
| GET | `/api/products/:id` | 商品详情 |
| GET | `/api/players` | 打手列表 |
| GET | `/api/players/:id` | 打手详情 |
| GET | `/api/players/filters` | 打手筛选字典 |
| GET | `/api/activities` | 活动列表（`status` 筛选） |
| GET | `/api/activities/:id` | 活动详情 |
| GET | `/api/rights` | 权益规则 |
| POST | `/api/orders` | 订单草稿提交（预留，orderService） |
| POST | `/api/orders/:id/pay` | 支付（预留，未接入） |
| POST | `/api/user/login` | 登录（预留，userService） |
| GET | `/api/messages` | 消息（预留，messageService） |

响应约定：`{ code: 0, data, message }`（`code` 为 0 / 200 视为成功），非包装结构也可直接返回数据。
错误统一抛 `ApiError`（`code` 为 `NETWORK / TIMEOUT / HTTP / BUSINESS / NOT_FOUND`），页面用 `getErrorMessage` 展示。

## 核心交互说明

- 商品列表：关键词搜索、分类、标签多选、排序、分页（触底 + 加载更多按钮）。
- 商品详情：必选规格校验、数量步进、预约时间快捷选择、联系人 / 联系方式 / 备注校验，生成订单草稿并跳转草稿页。
- 订单草稿：本地 Storage 保存（最多 30 条），可复制文本、标记已发送、删除、联系客服；本期不产生真实订单与支付。
- 打手列表：游戏 / 段位 / 价格区间 / 标签筛选与排序。
- 活动列表：状态筛选；活动状态由时间自动推导。
- 平台能力：复制、拨号、图片预览、分享、外链均封装在 `utils/platform.ts`，H5 与小程序自动分支。

## 新增游戏（只改 JSON）

1. [site.json](src/mock/data/site.json) 的 `games` 增加一项：`{ "id": "g-xxx", "name": "游戏名", "shortName": "简称", "desc": "玩法标签" }`
2. [products.json](src/mock/data/products.json) 新商品填 `gameId: "g-xxx"`，`platform` 区分 `pc` / `mobile` / `both`
3. [players.json](src/mock/data/players.json) 打手 `gameIds` 加入新 id（可多款游戏），`games` 内补充对应段位与位置
4. 完成后自动生效：游戏数 ≥ 2 时首页出现游戏切换条、项目页与打手页出现游戏筛选，当前选择会本地记住
5. 新游戏暂无商品时会显示空状态，无需改代码；活动、权益为全站共享配置

## 主 tab 架构

- 视图层：`src/views/*`（HomeView / MenuView / PlayerListView / ActivityListView / RightsView），纯渲染与交互，不依赖页面生命周期
- 宿主层：`src/pages/*` 薄页面，只负责 `AppHeader`、`BottomDock`、分享与页面生命周期
- 适配层：`src/composables/useTabPage.ts` 统一触底加载，视图通过 `defineExpose({ onActivate, loadMore })` 对外暴露
- 切换单页壳：新增一个壳页面，用 `v-show` 挂载同一批 `views/*`，调用 `onActivate` / `loadMore`，视图与业务代码无需改动
- 新增主 tab：新建 `views/XxxView.vue` + 薄宿主页面 + 在 `platform.ts` 的 `TAB_PATHS` 与 `site.json` 的 `dock` 登记

## 动效与适配

- 页面切换：`.app-page` 入场过渡（约 360ms，fade + 轻微上移）
- 卡片：PC 端悬停上浮与霓虹描边；H5 使用 `:active`，小程序使用 `hover-class` 按压反馈
- 滚动入场：`RevealBlock` 基于 `uni.createIntersectionObserver`，进入视口后淡入上移
- 列表：卡片错峰入场（45–60ms 间隔），只改变 opacity / transform
- 原生手感：去除点击高亮、文本选中、滚动条与下拉回弹，输入框恢复可选中
- 响应式：≥1024px 服务页为左侧筛选栏 + 右侧列表；≥900px 详情页双栏；移动端单列 + 底部下单条
- 性能：动画仅使用 transform / opacity，组件卸载自动断开观察器，支持 `prefers-reduced-motion`

## 测试步骤

1. `npm run dev:h5`，访问首页，确认轮播、快捷入口、各分区卡片正常。
2. 进入「服务菜单」，测试搜索、分类、标签、排序、触底加载更多。
3. 进入任一服务详情，不选必选规格直接生成 → 应提示「请选择…」；补全信息后生成 → 跳转订单草稿。
4. 草稿页测试「复制订单信息」（需在浏览器允许剪贴板）与「删除草稿」确认弹窗。
5. 进入「打手团队」，组合筛选条件，确认列表与空状态正确。
6. 进入「活动中心」，切换状态标签，打开活动详情查看奖励档位与规则。
7. 打开「联系客服」，点击微信 / QQ / 电话渠道，确认复制与拨号行为。
8. `npm run build:h5`、`build:mp-weixin`、`build:mp-alipay`、`build:mp-toutiao`、`build:mp-kuaishou` 均需通过，再分别用对应开发者工具导入 `dist/build/mp-*` 预览。

## 已知问题与限制

- 本期无真实支付、登录、订单入库、后台管理；相关 service 仅保留接口与占位返回。
- 未配置小程序 AppID 与客服 corpId 时，微信客服会话降级为复制微信号。
- 所有图片为 CSS 占位图，未使用任何真实素材；替换后需自行确认版权。
- 玻璃拟态的 `backdrop-filter` 在部分安卓微信 webview 上可能退化为半透明背景，不影响可读性与操作。
- 支付宝 / 抖音 / 快手小程序不支持 `position: sticky` 与部分 `backdrop-filter`，顶部导航会随页面滚动、玻璃效果降级为半透明。
- 微信客服会话（`openCustomerServiceChat`）仅在微信小程序生效，其余平台统一降级为复制微信号。
- 本地数据源带 120ms 模拟延迟，用于验证 loading 状态，可在 `services/adapters/local.ts` 调整。

## 下一阶段建议

1. 接入后台接口：按上表实现数据源，配置 `VITE_DATA_SOURCE=http` 即完成切换。
2. 增加登录与用户中心（`userService` 已预留），订单草稿改为服务端存储。
3. 接入真实支付与订单状态流转（`orderService.pay / getOrderDetail` 已预留）。
4. 补充商品评价、打手档期日历、优惠券与消息中心。
5. 引入骨架屏、图片懒加载与 CDN 压缩，优化小程序首屏。
6. 增加埋点与 SEO 静态化（H5 端），并接入 CI 构建校验。
