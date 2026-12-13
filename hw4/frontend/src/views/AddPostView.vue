<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const body = ref('')

async function addPost() {
    try {
        const response = await fetch('http://localhost:3000/api/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ body: body.value })
        })
    
        if (!response.ok) {
            throw new Error('Failed to create post')
        }

        router.push('/')

    } catch (error) {
        console.error('Error creating post:', error.message)
    }
}
</script>


<template>
    <main class="add-post-page">
        <form @submit.prevent="addPost">
            <h1>Add Post</h1>
            <label>
                Body
                <textarea v-model="body" required placeholder="body"></textarea>
            </label>
            <button type="submit">Add</button>
        </form>
        
    </main>
</template>

<style scoped>
.add-post-page {
    max-width: 450px;
    margin: 40px auto;
    padding: 20px;
}

.add-post-page form {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    background-color: white;
    padding: 30px;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.add-post-page h1 {
    font-size: 24px;
    margin: 0;
}

.add-post-page label {
    display: flex;
    align-items: center;
    gap: 20px;
    width: 100%;
}

.add-post-page textarea {
    flex: 1;
    min-width: 0;
    min-height: 60px;
    padding: 12px;
    border: 1px solid #ccc;
    border-radius: 6px;
    font: inherit;
    resize: vertical;
}

.add-post-page button {
    padding: 10px 30px;
    background-color: #2563eb;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}

.add-post-page button:hover {
    background-color: #1d4ed8;
}
</style>
