# 宿主与运行模式

`package.json` 的 Node 基线为 `>=18.18`。当前宿主使用 Fes 4/Vite、Vue 3.5.21、Tres core/cientos 5.2.1 和 Three.js 0.180.0。遇到渲染或构建链行为差异时，同时查看 `patches/` 中的 Fes、Tres 补丁。`.fes.js` 将 `PLS` 指向 `src/plugins`，配置 Tres 模板编译、UnoCSS、GLSL 和 Module Federation，并对 `vue`、`@tresjs/core` 去重。

## 运行模式

| 模式 | `package.json` 中的脚本 | 配置和页面范围 |
| --- | --- | --- |
| 普通应用 | `dev`、`build` | `.fes.js` 与 `.env`。`FES_APP_PLUGINS=false` 关闭插件页面自动注册，首页使用 `src/pages/index.vue`。 |
| 全量预览 | `pre.dev`、`pre.build` | `FES_ENV=predev` 选择 `.fes.predev.js` 与 `.env.predev`。注册插件页面，`FES_APP_PREINDEX=true` 将首页换为 `src/plugins/preview.vue`。 |
| 单插件预览或构建 | `pre.dev.one`、`pre.build.one` | `FES_ENV=predev.one` 选择 `.fes.predev.one.js` 与 `.env.predev.one`。`FES_APP_PLSNAME` 必须与本次目标的目录名一致。 |

`pre.build.icegl` 在全量预览构建时额外开启 `FES_APP_ONLINE_API`。全量预览若涉及懒加载样式或依赖预构建，`.fes.predev.js` 可读取插件自己的 `predev.config.json`，其中 `sources` 提供额外扫描目录，`optimizeDeps.include` 提供预构建依赖。

## 页面发现与静态资源

- `src/app.jsx` 的 `patchRoutes` 扫描 `./plugins/**/pages/**/*.vue`。`pages/foo.vue` 映射为 `/plugins/<插件名>/foo`，`pages/group/foo.vue` 映射为 `/plugins/<插件名>/group/foo`。遇到更深的文件时函数直接返回，此次扫描的整组 `/plugins` 路由都来不及注册。把场景内部的 Vue 组件放到 `components/`。
- `src/common/utils.js` 的 `getPluginsConfig()` 读取 `PLS/*/config.js` 的默认导出，以插件目录名为键缓存在 `window.pluginsConfig`。设置 `FES_APP_PLSNAME` 时，页面和配置都在 `import.meta.glob` 之后筛选。这样限定了运行时可见的路由和菜单，产出的 JS 分块还取决于 glob 和模块引用。
- `pre.build.one` 关闭默认的 `copyPublicDir`。`src/common/copySelectedPublicDirsPlugin.js` 复制 `public` 下除 `plugins` 外的非隐藏内容，并从 `public/plugins` 复制目标插件及其 `config.require` **直接列出**的目录。检查运行时实际读取的静态路径，尤其是间接依赖的素材。这个选择只控制公共资源，源码模块仍由实际导入决定。

## Tres 场景

声明式场景可沿用相邻页面的 `TresCanvas`。移植带独立渲染循环的效果时，参考 `src/plugins/water/pages/submergedSnellOcean.vue` 和 `src/plugins/water/components/submergedSnellOcean/index.vue`。页面创建画布、相机和控件，子组件在 `Suspense` 下调用 `useTresExperience(adapter, props, onProgress)`。

`src/common/useTresExperience.ts` 将现有渲染器、场景、相机、控件及 `resolveAsset` 交给 `adapter.setup`。按需返回 `setParameters`、`update`、`resize`、`render` 或 `dispose`，由 Tres 驱动更新与卸载。WebGPU 案例在画布上传入 `src/common/createWebGPURenderer.ts` 导出的工厂，并在适配器中指定 `backend: 'webgpu'`。
