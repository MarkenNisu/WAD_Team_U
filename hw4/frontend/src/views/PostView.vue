<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useRouter } from 'vue-router'
import { onMounted } from 'vue'

const router = useRouter()

const { id } = useRoute().params

const body = ref('')

async function loadPost() {
    try {
        const response = await fetch(`http://localhost:3000/api/posts/${id}`, {
            headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
        })

        if (!response.ok) {
            throw new Error('Failed to get post info')
        }

        const post = await response.json()
        body.value = post.body

    } catch (error) {
        console.error('Error getting post info:', error.message)
    }
}



async function updatePost() {
    try {
        const response = await fetch(`http://localhost:3000/api/posts/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({body: body.value})
        })

        if (!response.ok) {
            throw new Error('Failed to change post info')
        }

        router.push('/')
    } catch (error) {
        console.error('Error changing post info:', error.message)
    }
}

async function deletePost() {
    try {
        const response = await fetch(`http://localhost:3000/api/posts/${id}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
            }
        })

        if (!response.ok) {
            throw new Error('Failed to delete post')
        }

        router.push('/')
    } catch (error) {
        console.error('Error deleting post:', error.message)
    }
}


onMounted(loadPost)
</script>

<template>
    <main class="post-view">
        <form @submit.prevent="updatePost">
            <h1>A Post</h1>
            <label>
                Body
                <textarea v-model="body" placeholder="body"></textarea>
            </label>
            <div class="post-actions">
                <button type="submit">Update</button>
                <button type="button" @click="deletePost">Delete</button>
            </div>
        </form>
    </main>
</template>

<style scoped>
.post-view {
    max-width: 450px;
    margin: 40px auto;
    padding: 20px;
}

.post-view form {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    background-color: white;
    padding: 30px;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.post-view h1 {
    font-size: 24px;
    margin: 0;
}

.post-view label {
    display: flex;
    align-items: center;
    gap: 20px;
    width: 100%;
}

.post-view textarea {
    flex: 1;
    min-width: 0;
    min-height: 60px;
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 6px;
    font: inherit;
    resize: vertical;
}

.post-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
}

.post-view button {
    padding: 10px 25px;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}

.post-view button[type="submit"] {
    background-color: #2563eb;
}

.post-view button[type="submit"]:hover {
    background-color: #1d4ed8;
}

.post-view button[type="button"] {
    background-color: #dc2626;
}

.post-view button[type="button"]:hover {
    background-color: #b91c1c;
}
</style>