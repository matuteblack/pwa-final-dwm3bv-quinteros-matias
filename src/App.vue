<template>
    <Navbar />

    <div class="flex-grow">
        <router-view />
    </div>

    <Footer />

    <SyncStatus />

    <div v-if="syncError" class="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-lg" role="alert">
        <div class="flex items-start justify-between gap-3">
            <p class="font-medium">{{ syncError }}</p>
            <button type="button" class="text-red-500 hover:text-red-700 cursor-pointer" aria-label="Cerrar aviso" @click="dismissSyncError">&times;</button>
        </div>
        <ul v-if="syncErrorDetails.length" class="mt-2 list-disc pl-5 space-y-1">
            <li v-for="detail in syncErrorDetails" :key="detail">{{ detail }}</li>
        </ul>
    </div>
</template>

<script>
import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';
import SyncStatus from './components/SyncStatus.vue';

export default {
    name: 'App',
    components: {
        Navbar, Footer, SyncStatus
    },
    data() {
        return {
            syncError: '',
            syncErrorDetails: []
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
            this.syncErrorDetails = event.detail.details || [];
        },
        dismissSyncError() {
            this.syncError = '';
            this.syncErrorDetails = [];
        }
    }
}
</script>