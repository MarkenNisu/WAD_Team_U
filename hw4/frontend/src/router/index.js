import { h } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import SignupView from '../views/SignupView.vue'
import LoginView from '../views/LoginView.vue'
import ContactsView from '../views/ContactsView.vue'

const postViews = import.meta.glob('../views/*.vue')

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'home',
            component: HomeView,
            meta: { requiresAuth: true }
        },
        {
            path: '/signup',
            name: 'signup',
            component: SignupView
        },
        {
            path: '/login',
            name: 'login',
            component: LoginView
        },
        {
            path: '/contacts',
            name: 'contacts',
            component: ContactsView
        },
        {
            path: '/add-post',
            name: 'add-post',

            component: postViews['../views/AddPostView.vue']
                || { render: () => h('p', 'Not implemented yet') },

            meta: { requiresAuth: true }
        },

        {
            path: '/posts/:id',
            name: 'post',

            component: postViews['../views/PostView.vue']
                || { render: () => h('p', 'Not implemented yet') },

            meta: { requiresAuth: true }
        }
    ]
})

// Kontrollime autentimist enne lehe avamist
router.beforeEach(async (to) => {
    if (!to.meta.requiresAuth) {
        return true
    }
    const token = localStorage.getItem('token')
    if (!token) {
        return '/login'
    }
    try {
        const response = await fetch(
            'http://localhost:3000/api/auth/verify', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )
        if (response.ok) {
            return true
        }
        if (response.status === 401) {
            localStorage.removeItem('token')
        }
    } catch (error) {
        console.error('Token verification failed:', error)
    }
    return '/login'
})

export default router