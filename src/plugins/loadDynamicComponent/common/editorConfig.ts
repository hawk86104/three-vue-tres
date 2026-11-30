import { computed, effectScope, nextTick, ref, watch } from 'vue'
import { createConfigPane, type ConfigSchema, type ConfigSchemaItem } from './createConfigPane'

interface SceneComponent {
    dynamicComProp?: unknown
    extendProperties?: {
        config?: ConfigSchema
        curValue?: Record<string, unknown>
        syncConfig?: boolean
    }
}

export function getConfigChangeListeners(component: SceneComponent) {
    const properties = component.extendProperties
    if (!component.dynamicComProp || properties?.syncConfig !== true || !properties.curValue) return {}
    const values = properties.curValue
    return {
        configChange: (patch: unknown) => {
            if (!patch || typeof patch !== 'object') return
            for (const [key, value] of Object.entries(patch)) {
                if (Object.hasOwn(values, key)) values[key] = value
            }
        },
    }
}

export function useEditorConfigPane(
    getSelectedComponent: () => SceneComponent | undefined,
    onChange: () => void,
    onAction: (item: ConfigSchemaItem, key: string) => Promise<void>,
) {
    const configContainer = ref<HTMLElement | null>(null)
    const remoteConfig = computed(() => {
        const component = getSelectedComponent()
        const properties = component?.extendProperties
        if (!component?.dynamicComProp || !properties?.config || !properties.curValue) return null
        const { config, curValue: values, syncConfig } = properties
        const needsConfigPane = syncConfig === true
            || Object.values(config).some(field => field.searchable || field.variants || field.readonly || field.hideWhenEmpty)
        return needsConfigPane ? { config, values } : null
    })

    watch([configContainer, remoteConfig], ([container, state], _, onCleanup) => {
        if (!container || !state) return
        const { config, values } = state
        const entries = Object.entries(config)
        const editableKeys = entries.filter(([, field]) => !field.readonly && field.com !== 'ActionButton').map(([key]) => key)
        const readValues = () => JSON.stringify(editableKeys.map(key => values[key]))
        const scope = effectScope()
        scope.run(() => {
            const pane = createConfigPane(container, config, values, {
                onAction: ({ actionId }) => {
                    const entry = entries.find(([key, field]) => field.com === 'ActionButton' && (field.action || key) === actionId)
                    if (entry) return onAction(entry[1], entry[0])
                },
            })
            let savedValues = readValues()
            let refreshing = false
            pane.on('change', async ({ last }: { last?: boolean }) => {
                if (refreshing || last === false) return
                await nextTick()
                if (configContainer.value !== container || remoteConfig.value !== state) return
                const currentValues = readValues()
                if (currentValues !== savedValues) {
                    savedValues = currentValues
                    onChange()
                }
            })
            watch(values, () => {
                refreshing = true
                try { pane.refresh() } finally { refreshing = false }
            }, { flush: 'post' })
            onCleanup(() => {
                scope.stop()
                pane.dispose()
            })
        })
    }, { flush: 'post' })

    return { configContainer, remoteConfig }
}
