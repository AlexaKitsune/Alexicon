import { createRouter, createWebHistory } from 'vue-router'
import { getSession } from '@/services/alexicon/auth'

import Home from '@/views/Home.vue'
import Access from '@/views/Access.vue'
import Dashboard from '@/views/Dashboard.vue'
import Settings from '@/views/Settings.vue'
import Subscriptions from '@/views/Subscriptions.vue'
import Updates from '@/views/Updates.vue'

const routes = [
    {
        path: '/',
        name: 'home',
        component: Home
    },
    {
        path: '/access',
        name: 'access',
        component: Access,
        meta: {
            guestOnly: true
        }
    },
    {
        path: '/dashboard',
        name: 'dashboard',
        component: Dashboard,
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/settings',
        name: 'settings',
        component: Settings,
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/subscriptions',
        name: 'subscriptions',
        component: Subscriptions,
        meta: {
            requiresAuth: true
        }
    },
    {
        path: '/updates',
        name: 'updates',
        component: Updates
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    },
    { path: '/dashboard/:id?', name: 'profile', component: Dashboard, meta: { requiresAuth: true } },
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach(async (to) => {
    const token = localStorage.getItem('alexicon_token')

    if (to.meta.guestOnly && token)
        return { name: 'dashboard' }

    if (!to.meta.requiresAuth)
        return true

    if (!token)
        return { name: 'access' }

    try {
        await getSession()
        return true
    } catch {
        localStorage.removeItem('alexicon_token')
        localStorage.removeItem('alexicon_user_id')
        return { name: 'access' }
    }
})

export default router