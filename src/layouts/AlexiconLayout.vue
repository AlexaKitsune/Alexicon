<template>
    <MainLayout
        :user-data="userData"
        :on-session="onSession"
    >
        <template #brand>
            <RouterLink to="/">
                Alexicon
            </RouterLink>
        </template>

        <template #header-actions>
            <UButton
                to="/dashboard"
                icon="i-lucide-layout-dashboard"
                variant="ghost"
            />

            <UButton
                to="/subscriptions"
                icon="i-lucide-credit-card"
                variant="ghost"
            />

            <UButton
                to="/settings"
                icon="i-lucide-settings"
                variant="ghost"
            />
        </template>

        <template #sidebar="{ closeSidebar }">
            <slot name="sidebar" :close-sidebar="closeSidebar">
                <AlexiconSidebar @navigate="closeSidebar" />
            </slot>
        </template>

        <slot />
    </MainLayout>
</template>

<script>
import MainLayout from '@/layouts/MainLayout.vue'
import AlexiconSidebar from '@/components/AlexiconSidebar.vue'

export default {
    name: 'AlexiconLayout',

    components: {
        MainLayout,
        AlexiconSidebar
    },

    props: {
        userData: {
            type: Object,
            default: () => ({})
        },
        onSession: {
            type: Boolean,
            default: false
        }
    }
}
</script>