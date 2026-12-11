<script setup>
import { ref, onMounted } from 'vue'
import PostCard from '../components/PostCard.vue'

// Hoiame andmebaasist saadud postitusi
const posts = ref([])

// Laeme postitused backendist
async function loadPosts() {
    try {
        const response = await fetch('http://localhost:3000/api/posts')

        // Kontrollime, kas päring õnnestus
        if (!response.ok) {
            throw new Error('Failed to load posts')
        }

        // Salvestame saadud postitused
        posts.value = await response.json()

    } catch (error) {
        console.error('Error loading posts:', error)
    }
}

// Laeme postitused lehe avamisel
onMounted(loadPosts)
</script>

<template>
    <main class="index-main">
        <aside class="side-panel"></aside>

        <section class="posts">
            <!-- Kuvame iga andmebaasist saadud postituse -->
            <PostCard
                v-for="post in posts"
                :key="post.id"
                :post="post"
            />
        </section>

        <aside class="side-panel"></aside>
    </main>
</template>

<style scoped>
.index-main {
    max-width: 700px;
    margin: 40px auto;
    padding: 20px;
}

.posts {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

</style>