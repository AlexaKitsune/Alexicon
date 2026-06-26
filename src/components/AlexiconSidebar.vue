<template>
    <div class="flex flex-col gap-4">
        <UNavigationMenu
            orientation="vertical"
            :items="mainItems"
            color="neutral"
            :ui="navigationUi"
            @click="$emit('navigate')"
        />

        <USeparator />

        <div>
            <p class="mb-2 px-3 text-xs font-semibold uppercase opacity-60">
                Services
            </p>

            <UNavigationMenu
                orientation="vertical"
                :items="serviceItems"
                color="neutral"
                :ui="navigationUi"
                @click="$emit('navigate')"
            />
        </div>

        <USeparator />

        <div>
            <p class="mb-2 px-3 text-xs font-semibold uppercase opacity-60">
                Account
            </p>

            <UNavigationMenu
                orientation="vertical"
                :items="accountItems"
                color="neutral"
                :ui="navigationUi"
                @click="$emit('navigate')"
            />
        </div>
    </div>
</template>

<script>
export default {
    name: 'AlexiconSidebar',

    emits: ['navigate'],

    data() {
        return {
            navigationUi: {
                link: 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#3a3a3a] hover:text-black dark:hover:text-white',
                linkLeadingIcon: 'text-gray-500 dark:text-gray-400'
            }
        }
    },

    computed: {
        mainItems() {
            return [
                {
                    label: 'Home',
                    icon: 'i-lucide-house',
                    to: '/'
                },
                {
                    label: 'Dashboard',
                    icon: 'i-lucide-layout-dashboard',
                    to: '/dashboard'
                },
                {
                    label: 'Updates',
                    icon: 'i-lucide-megaphone',
                    to: '/updates'
                }
            ]
        },

        serviceItems() {
            return [
                {
                    label: 'Alyx',
                    icon: 'i-lucide-message-square',
                    to: '/services/alyx'
                },
                {
                    label: 'YipNet',
                    icon: 'i-lucide-newspaper',
                    to: '/services/yipnet'
                },
                {
                    label: 'FoxDrive',
                    icon: 'i-lucide-hard-drive',
                    to: '/services/foxdrive'
                }
            ]
        },

        accountItems() {
            return [
                {
                    label: 'Subscriptions',
                    icon: 'i-lucide-credit-card',
                    to: '/subscriptions'
                },
                {
                    label: 'Settings',
                    icon: 'i-lucide-settings',
                    to: '/settings'
                },
                {
                    label: 'Access',
                    icon: 'i-lucide-log-in',
                    to: '/access'
                }
            ]
        }
    }
}
</script>