---
name: tvt-js-plugin-builder
description: 在 TvT.js（icegl-three-vue-tres）中开发插件和 Tres 场景案例。用于配置页面与预览卡片、PLS 跨插件依赖、pluginMaker 打包安装、单插件预览与交付，以及动态组件和编辑器接入。
---

# TvT.js 插件开发

从目标插件的 `src/plugins/<插件名>/config.js` 和相邻案例入手。下文的源码路径都相对 TvT.js 仓库根目录，目录名和导入路径保留原有大小写。

| 要完成的工作 | 对应说明 |
| --- | --- |
| 新建插件、给已有插件加案例、复用其他插件、交付或安装 ZIP | [插件工作流](references/plugin-workflow.md) |
| 确认页面路由、运行模式、单插件资源范围，或接入 Tres/WebGPU 场景 | [宿主与运行模式](references/foundation.md) |
| 修改卡片分类、缩略图、外链或源码入口，排查本地和线上菜单的差异 | [预览中心](references/preview-runtime.md) |
| 读取远程组件配置，接入区域编辑器、GoView、qiankun 或小程序 | [组件与宿主集成](references/integrations.md) |

新增本地案例时，沿 `pages` 文件、`config.js` 预览条目和 `public/plugins` 资源逐项核对。三处分别决定路由能否注册、卡片打开哪里、封面能否加载。外链卡片可直接设置 `preview.url`。

遵循当前仓库的 `AGENTS.md`。本项目默认用源码、文件路径和 `git diff --check` 做只读核对。只有用户在当前对话中明确要求相应验证时，才运行 `package.json` 脚本、构建、开发或预览服务、浏览器调试或截图。按默认方式交付时，说明已依项目规则跳过 build/debug 验证。
