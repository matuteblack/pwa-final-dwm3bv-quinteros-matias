<template>
    <Navbar />

    <div class="flex-grow">
        <router-view />
    </div>

    <Footer />

    <div v-if="syncError" class="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-lg" role="alert">
        {{ syncError }}
    </div>
</template>

<script>
import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';

export default {
    name: 'App',
    components: {
        Navbar, Footer
    },
    data() {
        return {
            syncError: ''
        }
    },
    mounted() {
        window.addEventListener('sync-error', this.showSyncError);
    },
    beforeUnmount() {
        window.removeEventListener('sync-error', this.showSyncError);
    },
    methods: {
        showSyncError(event) {
            this.syncError = event.detail.message;
        }
    }
}
</script>