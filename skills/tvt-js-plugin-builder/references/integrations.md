# 组件与宿主集成

## 动态组件服务

动态组件通过 Module Federation 接入。`.fes.js` 中 `tvt-host` 共享 `vue` 和 `three`。以下文件位于 `src/plugins/loadDynamicComponent/`。

1. `pages/readConfig.vue` 是完整的宿主演示。`components/ServiceLoader.vue` 接收服务根地址，`common/RemoteRegistry.ts` 用 `/assets/remoteEntry.js` 读取 `./config`，再以配置中的服务名注册。`common/RemoteInstance.ts` 维护模块缓存和按服务名索引的 `window.__REMOTE_ASSET_MAP__` 资源根地址。
2. `common/types.ts` 定义服务的 `name`、`version`、`components[]` 和可选的分类信息。组件条目记录 `comFile`，当前读取页实际用 `type` 拼出 `./<type>` 加载组件，远端暴露名应与它一致。`default` 提供组件属性，`defaultObject3D` 可提供初始位置、旋转和缩放，`config` 描述属性面板。
3. 面板字段以 `common/createConfigPane.ts` 为准。`Select` 的 `searchable` 开启可搜索选项，`jsonText` 的 `variants.by` 指向选择字段，`variants.fields` 按选中值描述 JSON 子字段。`ActionButton` 通过 `action` 或字段键调用组件暴露的方法。
4. 在 `components/oneRemoteCom.vue` 中，`syncConfig: true` 会启用 `configChange` 回写，只更新已有属性键。编辑器接入可复用 `common/editorConfig.ts` 的 `getConfigChangeListeners` 和 `useEditorConfigPane`，分别处理 `extendProperties.curValue` 的回写，以及选中组件的面板挂载、刷新和释放。

## 编辑器与 GoView

- 此仓库通过 `.fes.predev.js` 中的菜单链接打开在线 `zone3Deditor`。本地可参考 `src/plugins/zoneFreeScene/config.js` 的可运行场景与 `catalog.studioUrl`。修改编辑器本体时先定位实际包含编辑器源码的工作区。
- 需要给场景绑定 Web 数据源时，`src/common/webDataSource/index.ts` 导出 `useWebDataRuntime()`。它通过场景对象 UUID 关联配置和组件实例，并在卸载时释放运行时。
- `PLS/goView` 导出 `viewChart` 与 `goViewCom`。叠加数据大屏可参考 `src/plugins/goView/pages/goViewComPage.vue`，通过 `dataJson` 传入或替换配置。`.fes.js` 为 GoView 和区域编辑器路径注入共享 SCSS。

## 嵌入式宿主

- **qiankun** 的微应用配置在 `.fes.js`。`src/app.jsx` 在子应用模式传递 `__INJECTED_PUBLIC_PATH_BY_QIANKUN__`，并在 `mount` 中将宿主的 `onGlobalStateChange` 接入 `useQiankunTvtStore`。嵌入页面加载资源时核对宿主基础路径和容器尺寸，离开页面时释放自己创建的监听器与渲染资源。
- **uni-app / 小程序 WebView** 的桥接脚本由 `src/plugins/uniAppView/lib/initScript.js` 加载。`src/components/forPreview/cardList.vue` 用 `uni.getEnv` 判断是否在小程序中，随后选择 `uni.navigateTo` 或 `window.open`。页面要与宿主通信时可参照 `src/plugins/uniAppView/pages/h5demo.vue` 的 `postMessage`。
