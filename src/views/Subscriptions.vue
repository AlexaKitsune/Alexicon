<template>
    <AlexiconLayout
        :user-data="userData"
        :on-session="onSession"
    >
        <section class="mx-auto max-w-6xl pt-4 Subscriptions-MAIN">
            <UCard class="bg-[var(--alexicon-surface)] border-0" variant="ghost">
                <template #header>
                    <div>
                        <h1 class="text-2xl font-bold">
                            Subscriptions
                        </h1>
                        <p class="mt-1 text-sm opacity-60">
                            Choose the Alexicon services you want to activate.
                        </p>
                    </div>
                </template>

                <!-- tiles pricing -->
                <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <div
                        v-for="service in services"
                        :key="service.id"
                    >
                        <UPricingPlan
                            :title="service.name"
                            :description="service.description"
                            :price="servicePriceLabel(service)"
                            billing-cycle="/month"
                            :badge="service.enabled ? 'Selected' : undefined"
                            :features="features(service)"
                            :button="{
                                label: service.enabled ? (service.name.toLowerCase() == 'alexicon' ? 'Remove all' : 'Remove') : 'Add',
                                color: 'primary',
                                variant: service.enabled ? 'soft' : 'solid',
                                onClick: () => toggleService(service.id)
                            }"
                            class="bg-black/20 border-0"
                            variant="ghost"
                        />

                        <USelect
                            v-if="service.id === 'foxdrive'"
                            v-model="service.tier"
                            class="mt-3 w-full"
                            :items="service.tiers.map(tier => ({
                                label: `${tier.name} · ${tier.storage} · ${tier.priceLabel}`,
                                value: tier.tier
                            }))"
                            @update:model-value="selectServiceTier('foxdrive', $event)"
                        />
                    </div>
                </div>

                <!-- credits -->
                <UCard class="mt-6 bg-black/20 border-0" variant="ghost">
                    <template #header>
                        <div>
                            <h2 class="text-xl font-bold">
                                Alyx credits
                            </h2>
                            <p class="text-sm opacity-60">
                                Credits are used for AI messages, API calls and model usage.
                            </p>
                        </div>
                    </template>

                    <div class="grid gap-3 md:grid-cols-3">
                        <button
                            v-for="pack in creditPacks"
                            :key="pack.id"
                            type="button"
                            class="rounded-xl bg-black/20 p-4 text-left transition hover:bg-black/30"
                            :class="pack.enabled ? 'ring-2 ring-primary' : ''"
                            @click="toggleCreditPack(pack.id)"
                        >
                            <div class="flex items-center justify-between gap-3">
                                <div>
                                    <p class="font-semibold">
                                        {{ pack.label }}
                                    </p>
                                    <p class="text-sm opacity-60">
                                        ${{ pack.price }} MXN
                                    </p>
                                </div>

                                <UIcon
                                    :name="pack.enabled ? 'i-lucide-circle-check' : 'i-lucide-circle'"
                                    :class="pack.enabled ? 'text-green-500' : 'opacity-40'"
                                />
                            </div>
                        </button>
                    </div>

                    <p class="mt-3 text-sm opacity-60">
                        Alyx credits: {{ creditBalance }}
                    </p>
                </UCard>

                <!-- total -->
                <UCard class="mt-6 bg-black/20 border-0" variant="ghost">
                    <UAlert
                        v-if="message"
                        color="success"
                        variant="soft"
                        icon="i-lucide-check"
                        :title="message"
                        class="mb-4"
                    />
                    <UAlert
                        v-if="errorMessage"
                        color="error"
                        variant="soft"
                        icon="i-lucide-triangle-alert"
                        :title="errorMessage"
                        class="mb-4"
                    />

                    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 class="text-xl font-bold">
                                Total
                            </h2>
                            <p class="text-sm opacity-60">
                                Your estimated monthly subscription.
                            </p>
                        </div>

                        <div class="text-right">
                            <p class="text-3xl font-bold">
                                ${{ totalPrice }} MXN
                            </p>
                            <p class="text-sm opacity-60">
                                /month
                            </p>
                        </div>
                    </div>

                    <div class="mt-5 rounded-xl bg-black/20 p-4">
                        <p class="text-sm font-semibold">
                            Current subscription
                        </p>

                        <p class="mt-1 text-sm opacity-60">
                            Subscribed since: {{ formattedSubscriptionStartDate }}
                        </p>

                        <div v-if="activeServiceNames.length" class="mt-3 flex flex-wrap gap-2">
                            <UBadge
                                v-for="service in currentServiceBadges"
                                :key="service.key"
                                color="neutral"
                                variant="soft"
                            >
                                {{ service.label }}
                            </UBadge>
                        </div>

                        <p v-else class="mt-3 text-sm opacity-60">
                            No active services.
                        </p>
                    </div>

                    <div class="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                        <UButton
                            color="error"
                            variant="soft"
                            icon="i-lucide-ban"
                            :loading="saving"
                            :disabled="saving || !currentServices.length"
                            @click="cancelSubscriptions"
                        >
                            Cancel subscription
                        </UButton>

                        <UButton
                            icon="i-lucide-credit-card"
                            :loading="saving"
                            :disabled="!selectedServices.length && !selectedCreditPacks.length"
                            @click="continueCheckout"
                        >
                            Continue
                        </UButton>
                    </div>
                </UCard>
            </UCard>
        </section>

        <br/>
    </AlexiconLayout>
</template>

<script>
import AlexiconLayout from '@/layouts/AlexiconLayout.vue'
import { getSubscriptions, checkoutSubscriptionTest } from '@/services/alexicon/subscriptions'

import { getCredits } from '@/services/alexicon/credits'

export default {
    name: 'Subscriptions',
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
            services: [
                {
                    id: 'alexicon',
                    name: 'Alexicon',
                    description: 'Core account, identity and ecosystem access.',
                    price: 49,
                    priceLabel: '$49 MXN',
                    enabled: true,
                    locked: false,
                    features: [
                        'Unified Alexicon account',
                        'Global settings',
                        'Notifications center',
                        'Access to all services'
                    ]
                },
                {
                    id: 'yipnet',
                    name: 'YipNet',
                    description: 'Social features, profiles and premium posting tools.',
                    price: 39,
                    priceLabel: '$39 MXN',
                    enabled: false,
                    features: [
                        'Original quality images',
                        'Larger uploads',
                        'Premium badge',
                        'Profile frames'
                    ]
                },
                {
                    id: 'alyx',
                    name: 'Alyx',
                    description: 'AI assistant, API access and extended usage.',
                    price: 59,
                    priceLabel: '$59 MXN',
                    enabled: false,
                    features: [
                        'Higher message limits',
                        'Alyx API access',
                        'More memory options',
                        'Priority features'
                    ]
                },
                {
                    id: 'foxdrive',
                    name: 'FoxDrive',
                    description: 'Cloud storage and advanced file search.',
                    tier: 0,
                    tiers: [
                        {
                            tier: 0,
                            name: 'Free',
                            storage: '8 GB',
                            price: 0,
                            priceLabel: 'Free',
                            features: [
                                '8 GB storage',
                                'Basic file upload',
                                'Basic file management'
                            ]
                        },
                        {
                            tier: 1,
                            name: 'Plus',
                            storage: '64 GB',
                            price: 49,
                            priceLabel: '$49 MXN',
                            features: [
                                '64 GB storage',
                                'Large file uploads',
                                'Content-based search',
                                'Extended file history'
                            ]
                        },
                        {
                            tier: 2,
                            name: 'Pro',
                            storage: '128 GB',
                            price: 79,
                            priceLabel: '$79 MXN',
                            features: [
                                '128 GB storage',
                                'Large file uploads',
                                'Content-based search',
                                'Extended file history'
                            ]
                        },
                        {
                            tier: 3,
                            name: 'Ultra',
                            storage: '512 GB',
                            price: 149,
                            priceLabel: '$149 MXN',
                            features: [
                                '512 GB storage',
                                'Large file uploads',
                                'Content-based search',
                                'Extended file history'
                            ]
                        },
                        {
                            tier: 4,
                            name: 'Tera',
                            storage: '1 TB',
                            price: 249,
                            priceLabel: '$249 MXN',
                            features: [
                                '1 TB storage',
                                'Large file uploads',
                                'Content-based search',
                                'Extended file history'
                            ]
                        }
                    ],
                    enabled: false
                }
            ],
            creditPacks: [
                {
                    id: 'credits_100',
                    label: '100 credits',
                    credits: 100,
                    price: 29,
                    enabled: false
                },
                {
                    id: 'credits_500',
                    label: '500 credits',
                    credits: 500,
                    price: 99,
                    enabled: false
                },
                {
                    id: 'credits_1000',
                    label: '1000 credits',
                    credits: 1000,
                    price: 179,
                    enabled: false
                }
            ],
            loading: false,
            saving: false,
            creditBalance: 0,
            message: '',
            errorMessage: '',
            currentServices: [],
            subscriptionStartDate: null,
        }
    },
    methods: {
        features(service) {
            return this.serviceFeatures(service).map(feature => ({
                title: feature,
                icon: service.enabled
                    ? 'i-lucide-circle-check'
                    : 'i-lucide-circle'
            }))
        },

        toggleService(serviceId) {
            const service = this.services.find(item => item.id === serviceId)

            if (!service)
                return

            if (serviceId === 'alexicon') {
                const nextValue = !service.enabled

                this.services = this.services.map(item => ({
                    ...item,
                    enabled: nextValue ? item.enabled : false
                }))

                service.enabled = nextValue
                return
            }

            service.enabled = !service.enabled

            if (service.enabled) {
                const alexicon = this.services.find(item => item.id === 'alexicon')
                if (alexicon) alexicon.enabled = true
            }
        },

        toggleCreditPack(packId) {
            const pack = this.creditPacks.find(item => item.id === packId)
            if (!pack) return
            pack.enabled = !pack.enabled
        },

        async loadBillingData() {
            this.loading = true

            try {
                const [subscriptionsResult, creditsResult] = await Promise.all([
                    getSubscriptions(),
                    getCredits()
                ])

                const activeServices = subscriptionsResult.data?.services || []

                this.currentServices = activeServices.filter(item => Number(item.active) === 1)

                this.subscriptionStartDate = this.currentServices.length
                    ? this.currentServices
                        .map(item => item.subscription_date)
                        .filter(Boolean)
                        .sort()[0]
                    : null

                const credits = creditsResult.data?.credits || []

                this.services = this.services.map(service => {
                    const active = activeServices.find(
                        item => item.service === service.id && Number(item.active) === 1
                    )

                    return {
                        ...service,
                        enabled: !!active,
                        tier: active ? Number(active.tier || 1) : Number(service.tier || 0)
                    }
                })

                const alyxCredits = credits.find(item => item.service === 'alyx')
                this.creditBalance = Number(alyxCredits?.balance || 0)
            } catch (error) {
                console.error(error)
            } finally {
                this.loading = false
            }
        },

        async continueCheckout() {
            this.saving = true
            this.message = ''
            this.errorMessage = ''

            try {
                const payload = {
                    services: this.selectedServices.map(service => ({
                        service: service.id,
                        tier: service.tier || 1
                    })),
                    credit_packs: this.selectedCreditPacks.map(pack => ({
                        id: pack.id,
                        quantity: 1
                    }))
                }

                const result = await checkoutSubscriptionTest(payload)

                await this.loadBillingData()

                this.creditPacks = this.creditPacks.map(pack => ({
                    ...pack,
                    enabled: false
                }))

                this.message = result.message || 'Subscription updated.'
            } catch (error) {
                this.errorMessage = error.message || 'Could not update subscription.'
                console.error(error)
            } finally {
                this.saving = false
            }
        },

        async cancelSubscriptions() {
            const ok = window.confirm('Cancel all subscriptions?')

            if (!ok)
                return

            this.services = this.services.map(service => ({
                ...service,
                enabled: false
            }))

            await this.continueCheckout()
        },

        serviceTier(service) {
            if (!service.tiers)
                return null

            return service.tiers.find(tier => Number(tier.tier) === Number(service.tier || 0))
                || service.tiers[0]
        },

        servicePrice(service) {
            const tier = this.serviceTier(service)

            if (tier)
                return tier.price

            return service.price
        },

        servicePriceLabel(service) {
            const tier = this.serviceTier(service)

            if (tier)
                return service.enabled ? tier.priceLabel : 'Free'

            return service.enabled ? service.priceLabel : 'Free'
        },

        serviceFeatures(service) {
            const tier = this.serviceTier(service)

            if (tier)
                return tier.features

            return service.features || []
        },

        selectServiceTier(serviceId, tier) {
            const service = this.services.find(item => item.id === serviceId)

            if (!service || !service.tiers)
                return

            service.tier = Number(tier)

            if (service.tier > 0) {
                service.enabled = true

                const alexicon = this.services.find(item => item.id === 'alexicon')
                if (alexicon) alexicon.enabled = true
            } else {
                service.enabled = false
            }
        },
    },
    mounted() {
        this.loadBillingData()
    },
    computed: {
        selectedServices() {
            return this.services.filter(service => service.enabled)
        },

        selectedCreditPacks() {
            return this.creditPacks.filter(pack => pack.enabled)
        },

        servicesTotal() {
            return this.selectedServices.reduce(
                (total, service) => total + this.servicePrice(service),
                0
            )
        },

        creditsTotal() {
            return this.selectedCreditPacks.reduce(
                (total, pack) => total + pack.price,
                0
            )
        },

        totalPrice() {
            return this.servicesTotal + this.creditsTotal
        },

        activeServiceNames() {
            return (this.currentServices || []).map(item => {
                const service = this.services.find(service => service.id === item.service)
                return service?.name || item.service
            })
        },

        formattedSubscriptionStartDate() {
            if (!this.subscriptionStartDate)
                return 'No active subscription yet.'
            return new Date(this.subscriptionStartDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
        },

        currentServiceBadges() {
            return (this.currentServices || []).map(item => {
                const service = this.services.find(service => service.id === item.service)
                const tier = Number(item.tier || 0)

                let tierName = tier > 0 ? `Tier ${tier}` : 'Free'

                if (item.service === 'foxdrive') {
                    const selectedTier = service?.tiers?.find(t => Number(t.tier) === tier)
                    tierName = selectedTier?.name || tierName
                } else if (tier > 0) {
                    tierName = 'Plus'
                }

                return {
                    key: `${item.service}-${tier}`,
                    label: `${service?.name || item.service} · ${tierName}`
                }
            })
        },
    }
}
</script>