<script setup>
// Saame terve postituse objekti HomeView komponendilt
defineProps({
    post: {
        type: Object,
        required: true
    }
})
</script>

<template>
    <article class="post">
        <div class="post-header">
            <!-- Kõikidel postitustel on sama vaikimisi profiilipilt -->
            <img
                src="/images/default_pilt.webp"
                alt="Profile picture"
                class="post-profile"
            >

            <!-- Postituse loomise kuupäev -->
            <p>{{ new Date(post.created_at).toLocaleString('en-GB') }}</p>
        </div>

        <!-- Postituse sisu -->
        <h3>{{ post.body }}</h3>
    </article>
</template>

<style scoped>
.post {
    background-color: white;
    padding: 20px;
    border: 1px solid #ddd;
    border-radius: 8px;
}

.post-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
}

.post-profile {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
}
</style>