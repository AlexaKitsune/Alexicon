<template>
    <AlexiconLayout
        :user-data="userData"
        :on-session="onSession"
    >
    </AlexiconLayout>
</template>

<script>
import AlexiconLayout from '@/layouts/AlexiconLayout.vue'

export default {
    name: 'Dashboard',
    components: {
        AlexiconLayout
    },
}
</script>