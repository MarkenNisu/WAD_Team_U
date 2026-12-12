<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const message = ref('')
const isSubmitting = ref(false)

const router = useRouter()

async function login() {
    if (isSubmitting.value) return

    message.value = ''
    isSubmitting.value = true

    try {
        const response = await fetch(
            'http://localhost:3000/api/auth/login', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    email: email.value,
                    password: password.value
                })
            }
        )

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.error || 'Login failed')
        }

        // Salvestame JWT tokeni
        localStorage.setItem('token', data.token)

        // Suuname kasutaja avalehele
        router.replace('/')

    } catch (error) {
        message.value = error.message

    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <main class="login-page">
        <h1>Login</h1>

        <form @submit.prevent="login">

            <label for="email">Email</label>

            <input
                id="email"
                type="email"
                v-model="email"
                required
            >

            <label for="password">Password</label>

            <input
                id="password"
                type="password"
                v-model="password"
                required
            >

            <button type="submit" :disabled="isSubmitting">
                Login
            </button>

            <span>Or</span>

            <button
                type="button"
                @click="router.push('/signup')"
            >
                Signup
            </button>

            <p v-if="message" class="errors">
                {{ message }}
            </p>

        </form>
    </main>
</template>

<style scoped>
.login-page {
    max-width: 400px;
    margin: 40px auto;
    padding: 20px;
}

.login-page form {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.login-page input {
    padding: 13px;
    border: 2px solid #ccc;
    border-radius: 5px;
}

.errors {
    color: red;
    font-size: 14px;
}
</style>