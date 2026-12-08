# 开发与交付插件

## 创建插件或增加案例

从仓库根目录执行 `node pluginMaker/index.cjs create <插件名>` 可生成新插件。`pluginMaker/template.zip` 提供 `config.js` 和 `pages/index.vue`，生成器另建 `public/plugins/<插件名>/preview/`。模板默认设置 `tvtstore: 'LOCAL'`，卡片出现在“我的插件”。如果保留模板的 `index` 卡片，把它借用的 `basic` 封面换成插件自己的资源。

给已有插件加案例时可参照两个实际入口。

| 形式 | 页面、配置与导航 |
| --- | --- |
| 普通案例 | `src/plugins/medical/pages/openAnatomy3D.vue` 对应 `/plugins/medical/openAnatomy3D`。`src/plugins/medical/config.js` 的顶层 `preview` 使用同名条目，`src` 指向 `plugins/medical/preview/openAnatomy3D.png`。 |
| `basic` 分组案例 | `src/plugins/basic/pages/base/shapesPage.vue` 对应 `/plugins/basic/base/shapesPage`。在 `src/plugins/basic/config.js` 的 `child[]` 中找到 `name: 'base'`、`pNode: 'basic'` 的组，将卡片放入该组的 `preview`。预览页外壳对 `basic` 专门按组名读取设置，新插件沿用普通案例结构。 |

- `config.js` 默认导出元数据对象。保留现有 `name`、`title`、`intro`、`version`、`author`、`website`、`state`、`require` 及相应预览列表。`name` 与插件目录同名，日期沿用 `creatTime`、`updateTime` 的原拼写。单插件复制器会通过 Node 直接导入这个文件，配置应能脱离浏览器和 Vite 别名读取。
- 卡片使用 `name`、`title`、`type`、`src`。本地案例的 `name` 对应 Vue 文件名去掉 `.vue`，外链案例保留稳定的 `name` 并设置 `url`。`catalog.type` 和 `catalog.category` 的取值参考同类案例与预览目录字典。
- 模型、纹理、静态数据和本地封面放在 `public/plugins/<插件名>/` 下。图片卡片的 `src` 使用 `plugins/<插件名>/…` 这样的公共目录相对路径，也支持完整的远程图片 URL。
- 跨插件复用组件或函数时，查看提供方的 `src/plugins/<插件名>/index.js`，经 `PLS/<插件名>` 导入公开接口。`PLS/resourceManager` 导出 `Resource`，`PLS/polyforkAssets` 导出模型搜索和实例接口。共享纹理、模型等公共文件可直接按提供方的资源 URL 加载。

## 依赖与交付

`config.require` 填依赖的插件目录名。全量模式读取本地配置时会检查这些插件是否已安装，单插件构建据此选择公共资源。例如 `PLS/water` 的 `gerstnerWater` 会按 URL 读取 `plugins/water/images/waternormals.jpg`。复用它的插件应把 `water` 写入 `require`，让单插件站点也带上这张纹理。

| 任务 | 从仓库根目录使用的命令 | 实际读写范围 |
| --- | --- | --- |
| 打包插件源码 | `node pluginMaker/index.cjs package <插件名>` | 写入 `pluginMaker/packages/<插件名>.zip`。包内只有目标的 `src/plugins/<插件名>` 和存在时的 `public/plugins/<插件名>`，依赖插件需另行提供或安装。 |
| 安装 ZIP | `node pluginMaker/index.cjs install <插件名>` | 读取 `pluginMaker/install/<插件名>.zip`，按包内相对路径解压到仓库根目录。已有同名源码目录时停止安装。 |
| 删除插件 | `node pluginMaker/index.cjs remove <插件名>` | 仅在用户明确要求删除时使用。工具要求输入 `yes` 确认，随后删除该插件的源码和公共资源目录。 |

用户明确要求构建独立预览站点时，先在 `.env.predev.one` 核对目标 `FES_APP_PLSNAME`，再用 `yarn pre.build.one` 生成并交付整个 `dist/`。
