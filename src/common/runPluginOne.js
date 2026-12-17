import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '../..')

export function readFallbackPluginName() {
    const envPath = resolve(rootDir, '.env.predev.one')
    if (!existsSync(envPath)) return ''
    const line = readFileSync(envPath, 'utf8')
        .split(/\r?\n/)
        .map((item) => item.trim())
        .find((item) => item && !item.startsWith('#') && /^FES_APP_PLSNAME\s*=/.test(item))
    if (!line) return ''
    return line
        .replace(/^FES_APP_PLSNAME\s*=\s*/, '')
        .replace(/^(['"])(.*)\1$/, '$2')
        .trim()
}

function run() {
    const [command, ...restArgs] = process.argv.slice(2)
    if (command !== 'dev' && command !== 'build') {
        console.error('用法: node src/common/runPluginOne.js <dev|build> [插件名]')
        process.exit(1)
    }

    let pluginName = ''
    let extraArgs = restArgs
    if (restArgs[0] && !restArgs[0].startsWith('-')) {
        pluginName = restArgs[0]
        extraArgs = restArgs.slice(1)
    }
    pluginName = (pluginName || process.env.FES_APP_PLSNAME || readFallbackPluginName()).trim()

    if (!pluginName) {
        console.error(`请指定插件名，例如: yarn ${command}.one gaussianSplatting`)
        process.exit(1)
    }

    const configPath = resolve(rootDir, 'src/plugins', pluginName, 'config.js')
    if (!existsSync(configPath)) {
        console.error(`未找到插件配置: src/plugins/${pluginName}/config.js`)
        process.exit(1)
    }

    const env = {
        ...process.env,
        FES_ENV: 'one',
        FES_APP_PLSNAME: pluginName,
    }
    if (command === 'build' && !env.NODE_OPTIONS?.includes('--max-old-space-size')) {
        env.NODE_OPTIONS = [env.NODE_OPTIONS, '--max-old-space-size=8088'].filter(Boolean).join(' ')
    }

    const fesBin = resolve(rootDir, 'node_modules/@fesjs/fes/bin/fes.mjs')
    const child = spawn(process.execPath, [fesBin, command, ...extraArgs], {
        cwd: rootDir,
        env,
        stdio: 'inherit',
    })

    child.on('exit', (code, signal) => {
        if (signal) {
            process.kill(process.pid, signal)
        } else {
            process.exit(code ?? 0)
        }
    })
}

const isDirectRun = process.argv[1] && (
    process.platform === 'win32'
        ? resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()
        : resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
if (isDirectRun) {
    run()
}
