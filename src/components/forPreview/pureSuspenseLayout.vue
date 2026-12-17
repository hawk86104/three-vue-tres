<template>
    <Suspense>
        <router-view v-slot="{ Component, route }">
            <div :key="route.path" class="plugin-page">
                <component :is="Component" />
            </div>
        </router-view>
    </Suspense>
</template>
<style scoped>
.plugin-page {
    height: 100vh;
    position: relative;
}
</style>
