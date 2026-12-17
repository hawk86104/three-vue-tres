import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { defineBuildConfig } from '@fesjs/fes'
import copyPublicWithPluginExclusion from './src/common/copySelectedPublicDirsPlugin.js'
import { readFallbackPluginName } from './src/common/runPluginOne.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const toPosixPath = (filePath) => filePath.replace(/\\/g, '/')

function resolvePluginName() {
    const name = (process.env.FES_APP_PLSNAME || readFallbackPluginName()).trim()
    if (!name) {
        throw new Error('未指定插件名，请使用 yarn dev.one <插件名> 或 yarn build.one <插件名>')
    }
    process.env.FES_APP_PLSNAME = name
    return name
}

function collectPluginPages(pluginName, pluginConfig) {
    const pagesDir = resolve(__dirname, 'src/plugins', pluginName, 'pages')
    const pages = []
    const seen = new Set()

    const pushPage = (routePath, routeName, filePath, item) => {
        if (item?.url || seen.has(routePath) || !existsSync(filePath)) return
        seen.add(routePath)
        pages.push({
            routePath,
            name: routeName,
            component: toPosixPath(filePath),
            title: item?.title || routeName,
        })
    }

    for (const item of pluginConfig?.preview || []) {
        if (!item?.name) continue
        pushPage(`/${item.name}`, item.name, resolve(pagesDir, `${item.name}.vue`), item)
    }

    for (const group of pluginConfig?.child || []) {
        if (!group?.name) continue
        for (const item of group.preview || []) {
            if (!item?.name) continue
            pushPage(`/${group.name}/${item.name}`, `${group.name}_${item.name}`, resolve(pagesDir, group.name, `${item.name}.vue`), item)
        }
    }

    if (!pages.length) {
        throw new Error(`插件 ${pluginName} 的 config.js 未匹配到可用的本地页面`)
    }

    return pages
}

const pluginName = resolvePluginName()
const configPath = resolve(__dirname, 'src/plugins', pluginName, 'config.js')
if (!existsSync(configPath)) {
    throw new Error(`未找到插件配置: src/plugins/${pluginName}/config.js`)
}

const pluginConfig = (await import(`${pathToFileURL(configPath).href}?t=${Date.now()}`)).default
const pluginPages = collectPluginPages(pluginName, pluginConfig)

const routes = pluginPages.map((page, index) => ({
    path: index === 0 ? '/' : page.routePath,
    ...(index === 0 ? { alias: page.routePath } : {}),
    name: page.name,
    component: page.component,
    meta: {
        title: page.title,
    },
}))

console.log(`[one] 插件 ${pluginName}：默认首页 / -> ${pluginPages[0].routePath}，共 ${pluginPages.length} 个页面`)

export default defineBuildConfig({
    title: pluginConfig?.title || pluginName,
    dynamicImport: true,
    router: {
        routes,
    },
    viteOption: {
        build: {
            copyPublicDir: false,
        },
        plugins: [
            copyPublicWithPluginExclusion(),
        ],
        server: {
            proxy: {
                '/api.icegl': {
                    target: 'https://www.icegl.cn/',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api.icegl/, ''),
                },
            },
        },
    },
})
