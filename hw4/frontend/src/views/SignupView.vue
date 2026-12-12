<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const message = ref('')
const isSubmitting = ref(false)

const email = ref('')
const password = ref('')

const errors = ref([])

function validatePassword() {
  errors.value = []

  if (password.value.length < 8 || password.value.length > 14) {
    errors.value.push('Must contain 8–14 characters')
  }

  if (!/[A-Z]/.test(password.value)) {
    errors.value.push('Must contain an uppercase letter')
  }

  if ((password.value.match(/[a-z]/g) ?? []).length < 2) {
    errors.value.push('Must contain at least 2 lowercase letters')
  }

  if (!/[0-9]/.test(password.value)) {
    errors.value.push('Must contain a number')
  }

  if (!/^[A-Z]/.test(password.value)) {
    errors.value.push('Must start with an uppercase letter')
  }

  if (!password.value.includes('_')) {
    errors.value.push('Must contain _')
  }
}
async function signup() {
    message.value = ''

    validatePassword()

    if (errors.value.length > 0 || isSubmitting.value) {
        return
    }

    isSubmitting.value = true

    try {
        const response = await fetch(
            'http://localhost:3000/api/auth/signup', {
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
            throw new Error(data.error || 'Signup failed')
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
  <main class="signup-page">
    <h1>Sign Up</h1>
    <form @submit.prevent="signup">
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

      <button type="submit" :disabled="isSubmitting">Signup</button>
      <p v-if="message" class="errors">{{ message }}</p>
      <RouterLink to="/login">
        Already have an account? Login
      </RouterLink>

      <div v-if="errors.length > 0" class="errors">
        <p>Password is not valid:</p>
        <p v-for="error in errors" :key="error">
          {{ error }}
        </p>
      </div>
    </form>
  </main>
</template>

<style scoped>
.signup-page {
  max-width: 400px;
  margin: 40px auto;
  padding: 20px;
}

.signup-page form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.signup-page input {
  padding: 13px;
  border: 2px solid #ccc;
  border-radius: 5px;
}

.errors {
  color: red;
  font-size: 14px;
}

.errors p {
  margin: 4px 0;
}
</style>