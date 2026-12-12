<script setup>
import { ref, onMounted } from 'vue'
import PostCard from '../components/PostCard.vue'
import { useRouter } from 'vue-router'

// Hoiame andmebaasist saadud postitusi
const posts = ref([])
// Näitab, kas kustutamine on pooleli
const isDeleting = ref(false)
// Hoiame kasutajale kuvatavat teadet
const message = ref('')

// Laeme postitused backendist
async function loadPosts() {
    try {
        const response = await fetch(
    'http://localhost:3000/api/posts', {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            )
            if (response.status === 401) {
                logout()
                return
            }   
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

 // Kustutab kõik postitused andmebaasist
async function deleteAllPosts() {
    // Küsime kasutajalt kinnitust
    const confirmed = window.confirm(
        'Are you sure you want to delete all posts?'
    )

    // Kui kasutaja ei kinnita, lõpetame funktsiooni
    if (!confirmed) {
        return
    }

    isDeleting.value = true
    message.value = ''

    try {
        // Saadame backendile DELETE-päringu
        const response = await fetch(
            'http://localhost:3000/api/posts', {
                method: 'DELETE',

                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            }
        )
        if (response.status === 401) {
            logout()
            return
        }
        // Kontrollime, kas kustutamine õnnestus
        if (!response.ok) {
            throw new Error('Failed to delete posts')
        }

        // Eemaldame kustutatud postitused ka avalehelt
        posts.value = []

        message.value = 'All posts deleted successfully'

    } catch (error) {
        console.error('Error deleting posts:', error)
        message.value = 'Failed to delete posts'

    } finally {
        isDeleting.value = false
    }
}

const router = useRouter()

// Logime kasutaja välja
function logout() {
    // Eemaldame salvestatud JWT tokeni
    localStorage.removeItem('token')

    // Suuname kasutaja sisselogimise lehele
    router.replace('/login')
}

// Laeme postitused lehe avamisel
onMounted(loadPosts)
</script>

<template>
    <main class="index-main">
        <aside class="side-panel"></aside>
        
        <!-- Suuname kasutaja postituse lisamise lehele -->
        <RouterLink to="/add-post" class="add-post-button">
            Add Post
        </RouterLink>

        <!-- Kõigi postituste kustutamise nupp -->
        <button
            type="button"
            class="delete-button"
            :disabled="isDeleting || posts.length === 0"
            @click="deleteAllPosts"
        >
            {{ isDeleting ? 'Deleting...' : 'Delete All Posts' }}
        </button>

        <!-- Kuvame kasutajale kustutamise tulemuse -->
        <p v-if="message">{{ message }}</p>
        
        <!-- Kasutaja väljalogimise nupp -->
        <button
            type="button"
            class="logout-button"
            @click="logout"
        >
            Logout
        </button>

        <section class="posts">
            <!-- Iga postitus on link selle postituse lehele -->
            <RouterLink
                v-for="post in posts"
                :key="post.id"
                :to="`/posts/${post.id}`"
                class="post-link"
            >
                <PostCard :post="post" />
            </RouterLink>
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

.post-link {
    text-decoration: none;
    color: inherit;
}

.delete-button {
    padding: 10px 16px;
    margin-bottom: 20px;
    background-color: #dc3545;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}

.delete-button:hover:not(:disabled) {
    background-color: #b02a37;
}

.delete-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.add-post-button {
    display: inline-block;
    padding: 10px 16px;
    margin-bottom: 20px;
    margin-right: 10px;
    background-color: #2563eb;
    color: white;
    text-decoration: none;
    border-radius: 6px;
}

.add-post-button:hover {
    background-color: #1d4ed8;
}

.logout-button {
    padding: 10px 16px;
    margin-bottom: 20px;
    margin-left: 10px;
    background-color: #6b7280;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}

.logout-button:hover {
    background-color: #4b5563;
}

</style>