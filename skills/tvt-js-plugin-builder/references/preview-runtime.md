# 预览中心

`src/plugins/preview.vue` 读取本地插件配置。`src/components/forPreview/catalog.js` 将顶层 `preview` 或 `child[].preview` 展开为卡片，`cardList.vue` 使用卡片保留的来源插件和分组信息跳转。

## 分类、搜索与菜单

- 内容分类按插件的 `catalog`、分组的 `catalog`、单张卡片的 `catalog` 依次合并，同名字段以后者为准。`type` 和 `category` 都要匹配社区接口下发的 `catalogTypes` 字典。字典缓存在 `localStorage` 的 `tvt-catalog-types`，缺少有效匹配时卡片进入“待分类”。新增分类先核对字典中的键。
- `tvtstore` 表示分发属性。本地 `tvtstore === 'LOCAL'` 且没有 `remotePluginMenu` 标记的卡片优先进入“我的插件”（`my-plugins`），按 `creatTime` 倒序排列。其他卡片按内容分类。
- 搜索匹配预览名、标题、插件、分组、分类标题和 `catalog.tags`，并能叠加状态筛选。`#类型/分类` 定位目录，旧的 `#插件名` 或 `#分组名` 会定位到该来源首个匹配分类。单插件页直接展示本插件符合筛选条件的卡片。

## 两个远端数据源

| 数据 | 什么时候读 | 如何影响本地结果 |
| --- | --- | --- |
| 状态标签 `menuSetup` | `src/app.jsx` 在开发环境且 `FES_APP_PLUGINS === 'true'`，或 `FES_APP_ONLINE_API` 为真值时调用 `getMenu()` | `src/stores/forPreview.js` 读取 `getMenuSetup` 并按插件或组名、卡片名索引，用于徽标、编辑器入口和状态筛选。 |
| 菜单与分类字典 | 全量预览首页加载时调用 `src/common/utils.js` 的 `getOnlinePluginConfig()`，包括生产环境。单插件首页跳过此调用。 | `setCatalogTypes` 接收字典。菜单合并跳过 `basic`，只处理有效且声明了 `tvtstore` 的远端插件。 |

本地已有同名插件时，`mergePluginCatalog` 合并插件级 `catalog`，再按 `name` 从远端顶层 `preview` 找到本地卡片（含子组）的分类字段。远端字段覆盖对应的本地字段，卡片列表、顺序、跳转地址和资源沿用本地值。仅在线上存在的插件才整项引入，并设置 `remotePluginMenu: true`。OSS 前缀只补到其顶层 `preview` 中图片类型的相对 `src`。

## 卡片媒体和操作

- `type` 支持 `img`、`text`、`video`。图片和视频的 `src` 是媒体地址，文本卡片的 `src` 作为 HTML 显示。`src/components/forPreview/oneImageQr.vue` 和 `previewWebp.ts` 从同一份多帧 WebP 提取静态首帧，悬停后播放动画。
- `preview.url` 优先决定演示地址。普通卡片按 `/plugins/<插件名>/<页面名>` 导航，分组卡片再带上组名。移动端二维码由 `FES_APP_ONLINE_API` 控制，插件市场和哔哩哔哩的指定链接前缀会跳过二维码。
- `catalog.sourceUrl` 可指定源码地址。默认源码链接要求本地页面存在，且卡片使用本地路由。`disableSrcBtn` 隐藏源码入口，`catalog.promptUrl` 和 `catalog.studioUrl` 分别提供 Prompt 和 Studio 入口。路由预览外壳 `src/components/forPreview/suspenseLayout.vue` 读取 `disableFPSGraph`、`disableSrcBtn` 和形如 `{ title, url }` 的 `referenceSource`。
