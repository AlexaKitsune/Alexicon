<template>
    <AlexiconLayout
        :user-data="userData"
        :on-session="onSession"
    >
        <section class="mx-auto max-w-6xl pt-4 Settings-MAIN">
            <div v-if="loading" class="py-10 text-center opacity-60">
                Loading settings...
            </div>

            <UCard
                v-else
                class="bg-[var(--alexicon-surface)] border-0"
                variant="ghost"
            >
                <template #header>
                    <div>
                        <h1 class="text-2xl font-bold">
                            Settings
                        </h1>
                        <p class="mt-1 text-sm opacity-60">
                            Global preferences and service settings.
                        </p>
                    </div>
                </template>

                <div class="grid gap-4 lg:grid-cols-[1fr_360px]">
                    <div class="space-y-4">
                        <UCard class="bg-black/20 border-0" variant="ghost">
                            <template #header>
                                <h2 class="font-semibold">General</h2>
                            </template>

                            <div class="space-y-4">
                                <div class="grid gap-3 md:grid-cols-2">
                                    <UInput v-model="settings.general.name" placeholder="Name" />
                                    <UInput v-model="settings.general.surname" placeholder="Surname" />

                                    <UInput v-model="settings.general.nickname" placeholder="Nickname" />
                                    <UInput v-model="settings.general.username" placeholder="@ username" />

                                    <UInput v-model="settings.general.birthday" type="date" />

                                    <USelect
                                        v-model="settings.general.gender"
                                        :items="genderItems"
                                    />

                                    <UTextarea
                                        v-model="settings.general.description"
                                        placeholder="Description"
                                        :rows="5"
                                        class="md:col-span-2"
                                    />
                                </div>

                                <USeparator />

                                <label class="block">
                                    <span class="text-sm opacity-70">Language </span>

                                    <USelect
                                        v-model="settings.general.language"
                                        class="mt-1 max-w-48"
                                        :items="languageItems"
                                    />
                                </label>
                            </div>
                        </UCard>

                        <UCard class="bg-black/20 border-0" variant="ghost">
                            <template #header>
                                <h2 class="font-semibold">Alyx</h2>
                            </template>

                            <div class="space-y-4">
                                <label class="flex items-center justify-between gap-4">
                                    <span>
                                        <span class="block text-sm font-medium">Save chat history</span>
                                        <span class="block text-xs opacity-60">
                                            Keep your conversations available across devices.
                                        </span>
                                    </span>

                                    <USwitch v-model="settings.alyx.save_history" />
                                </label>

                                <label class="flex items-center justify-between gap-4">
                                    <span>
                                        <span class="block text-sm font-medium">Developer mode</span>
                                        <span class="block text-xs opacity-60">
                                            Show API and advanced Alyx options.
                                        </span>
                                    </span>

                                    <USwitch v-model="settings.alyx.developer_mode" />
                                </label>
                            </div>
                        </UCard>

                        <UCard class="bg-black/20 border-0" variant="ghost">
                            <template #header>
                                <div>
                                    <h2 class="font-semibold">YipNet</h2>
                                    <p class="text-sm opacity-60">
                                        Control how YipNet behaves for you.
                                    </p>
                                </div>
                            </template>

                            <div class="space-y-3">
                                <div class="flex items-center justify-between rounded-xl bg-black/20 p-4">
                                    <div>
                                        <p class="font-semibold">Show NSFW</p>
                                        <p class="text-sm opacity-60">
                                            Show sensitive posts without hiding them first.
                                        </p>
                                    </div>

                                    <USwitch v-model="settings.yipnet.show_nsfw" />
                                </div>

                                <div class="flex items-center justify-between rounded-xl bg-black/20 p-4">
                                    <div>
                                        <p class="font-semibold">Hide deadname</p>
                                        <p class="text-sm opacity-60">
                                            Hide your deadname in supported places.
                                        </p>
                                    </div>

                                    <USwitch v-model="settings.yipnet.hide_deadname" />
                                </div>

                                <div class="flex items-center justify-between rounded-xl bg-black/20 p-4">
                                    <div>
                                        <p class="font-semibold">Replace deadname</p>
                                        <p class="text-sm opacity-60">
                                            Replace it with your chosen name.
                                        </p>
                                    </div>

                                    <USwitch v-model="settings.yipnet.replace_deadname" />
                                </div>

                                <div class="grid gap-3 md:grid-cols-2">
                                    <UInput
                                        v-model="settings.yipnet.deadname"
                                        placeholder="Deadname"
                                    />

                                    <UInput
                                        v-model="settings.yipnet.chosen_name"
                                        placeholder="Chosen name"
                                    />
                                </div>
                            </div>
                        </UCard>
                    </div>

                    <div class="space-y-4">
                        <UCard class="bg-black/20 border-0" variant="ghost">
                            <template #header>
                                <h2 class="font-semibold">Actions</h2>
                            </template>

                            <div class="space-y-3">
                                <UButton
                                    block
                                    icon="i-lucide-save"
                                    :loading="saving"
                                    @click="saveSettings"
                                >
                                    Save settings
                                </UButton>

                                <UButton
                                    block
                                    color="neutral"
                                    variant="ghost"
                                    icon="i-lucide-rotate-ccw"
                                    @click="loadSettings"
                                >
                                    Reload
                                </UButton>
                            </div>

                            <UAlert
                                v-if="saved"
                                class="mt-4"
                                color="primary"
                                variant="soft"
                                icon="i-lucide-check"
                                title="Settings saved"
                            />
                        </UCard>

                        <UCard class="bg-black/20 border-0" variant="ghost">
                            <template #header>
                                <div class="flex items-center justify-between gap-3">
                                    <h2 class="font-semibold">API Keys</h2>

                                    <UButton
                                        icon="i-lucide-plus"
                                        size="sm"
                                        @click="createKey"
                                    >
                                        New
                                    </UButton>
                                </div>
                            </template>

                            <UAlert
                                v-if="newKey"
                                color="primary"
                                variant="soft"
                                icon="i-lucide-key"
                                title="Copy your API key now."
                                :description="newKey"
                                class="mb-4"
                            />

                            <div v-if="!apiKeys.length" class="rounded-xl bg-black/20 p-4 text-sm opacity-60">
                                No API keys yet.
                            </div>

                            <div v-else class="space-y-2">
                                <div
                                    v-for="key in apiKeys"
                                    :key="key.id"
                                    class="flex items-center justify-between rounded-xl bg-black/20 p-3"
                                >
                                    <div class="min-w-0">
                                        <p class="truncate font-semibold">
                                            {{ key.name }}
                                        </p>
                                        <p class="text-xs opacity-60">
                                            {{ key.key_prefix }}•••••••• ·
                                            {{ key.active ? 'Active' : 'Revoked' }}
                                        </p>
                                    </div>

                                    <UButton
                                        v-if="key.active"
                                        icon="i-lucide-trash-2"
                                        color="error"
                                        variant="ghost"
                                        @click="revokeKey(key)"
                                    />
                                </div>
                            </div>
                        </UCard>
                    </div>
                </div>
            </UCard>
        </section>
    </AlexiconLayout>
</template>

<script>
import AlexiconLayout from '@/layouts/AlexiconLayout.vue'
import { getSettings, updateSettings } from '@/services/alexicon/settings'
import { getApiKeys, createApiKey, deleteApiKey } from '@/services/alexicon/api_keys'
import { me, updateProfile } from '@/services/alexicon/users'

export default {
    name: 'Settings',

    components: {
        AlexiconLayout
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
    },

    data() {
        return {
            loading: false,
            saving: false,
            saved: false,
            newKey: null,
            apiKeys: [],
            settings: this.defaultSettings(),
            languageItems: [
                { label: 'English', value: 'en' },
                { label: 'Español', value: 'es' },
                { label: '日本語', value: 'ja' },
            ],
            genderItems: [
                { label: 'Woman', value: 'woman' },
                { label: 'Man', value: 'man' },
                { label: 'Non-binary', value: 'non_binary' },
                { label: 'Other', value: 'other' },
            ],
        }
    },

    methods: {
        defaultSettings() {
            return {
                general: {
                    name: '',
                    surname: '',
                    nickname: '',
                    username: '',
                    birthday: '',
                    gender: 'hidden',
                    description: '',
                    language: 'en'
                },
                alyx: {
                    save_history: true,
                    developer_mode: false
                },
                yipnet: {
                    show_nsfw: false,
                    hide_deadname: false,
                    replace_deadname: false,
                    deadname: '',
                    chosen_name: ''
                },
            }
        },

        mergeSettings(data) {
            return {
                general: {
                    ...this.defaultSettings().general,
                    ...(data.general || {})
                },
                alyx: {
                    ...this.defaultSettings().alyx,
                    ...(data.alyx || {})
                },
                yipnet: {
                    ...this.defaultSettings().yipnet,
                    ...(data.yipnet || {})
                }
            }
        },

        async loadSettings() {
            this.loading = true
            this.saved = false

            try {
                const [userResult, settingsResult, keysResult] = await Promise.all([
                    me(),
                    getSettings(),
                    getApiKeys()
                ])

                const user = userResult.data || {}
                const settings = settingsResult.data || {}

                this.settings = this.mergeSettings({
                    general: {
                        name: user.name || '',
                        surname: user.surname || '',
                        nickname: user.nickname || '',
                        username: user.at_sign || '',
                        birthday: user.birthday ? String(user.birthday).slice(0, 10) : '',
                        gender: user.gender || 'other',
                        description: user.description || '',
                        language: settings.language || 'en'
                    },
                    alyx: {
                        save_history: true,
                        developer_mode: false
                    },
                    yipnet: {
                        show_nsfw: !!settings.show_nsfw,
                        hide_deadname: !!settings.hide_deadname,
                        replace_deadname: !!settings.replace_deadname,
                        deadname: settings.deadname || '',
                        chosen_name: settings.chosen_name || ''
                    }
                })

                this.apiKeys = keysResult.data || []
            } catch (error) {
                console.error(error)
            } finally {
                this.loading = false
            }
        },

        async saveSettings() {
            this.saving = true
            this.saved = false

            try {
                await Promise.all([
                    updateProfile({
                        name: this.settings.general.name,
                        surname: this.settings.general.surname,
                        nickname: this.settings.general.nickname,
                        at_sign: this.settings.general.username,
                        birthday: this.settings.general.birthday,
                        gender: this.settings.general.gender,
                        description: this.settings.general.description
                    }),

                    updateSettings({
                        show_nsfw: this.settings.yipnet.show_nsfw,
                        hide_deadname: this.settings.yipnet.hide_deadname,
                        replace_deadname: this.settings.yipnet.replace_deadname,
                        deadname: this.settings.yipnet.deadname,
                        chosen_name: this.settings.yipnet.chosen_name,
                        language: this.settings.general.language
                    })
                ])

                this.saved = true
            } catch (error) {
                console.error(error)
            } finally {
                this.saving = false
            }
        },

        async createKey() {
            try {
                const result = await createApiKey({
                    name: 'Alexicon API Key',
                    services: ['alexicon', 'alyx', 'yipnet'],
                    scopes: ['alexicon:*', 'alyx:*', 'yipnet:*']
                })

                this.newKey = result.data.key
                await this.loadApiKeys()
            } catch (error) {
                console.error(error)
            }
        },

        async loadApiKeys() {
            const result = await getApiKeys()
            this.apiKeys = result.data || []
        },

        async revokeKey(key) {
            const ok = window.confirm('Revoke this API key?')

            if (!ok) return

            try {
                await deleteApiKey(key.id)
                await this.loadApiKeys()
            } catch (error) {
                console.error(error)
            }
        }
    },

    mounted() {
        this.loadSettings()
    }
}
</script>