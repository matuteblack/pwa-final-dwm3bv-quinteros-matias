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

    <div v-if="pushNotification" class="fixed right-4 top-20 z-50 max-w-sm rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900 shadow-lg" role="status">
        <div class="flex items-start justify-between gap-3">
            <div>
                <img
                    v-if="pushNotification.image"
                    :src="pushNotification.image"
                    :alt="pushNotification.title"
                    class="mb-3 max-h-48 w-full rounded-md object-cover"
                >
                <p class="font-semibold">{{ pushNotification.title }}</p>
                <p class="mt-1">{{ pushNotification.body }}</p>
            </div>
            <button type="button" class="text-blue-600 hover:text-blue-800 cursor-pointer" aria-label="Cerrar notificación" @click="pushNotification = null">&times;</button>
        </div>
    </div>
</template>

<script>
import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';
import SyncStatus from './components/SyncStatus.vue';
import { isFirebaseConfigured } from './services/firebaseConfig.js';

export default {
    name: 'App',
    components: {
        Navbar, Footer, SyncStatus
    },
    data() {
        return {
            syncError: '',
            syncErrorDetails: [],
            pushNotification: null,
            unsubscribeForegroundMessages: null,
            isUnmounted: false
        }
    },
    mounted() {
        window.addEventListener('sync-error', this.showSyncError);
        window.addEventListener('firebase-notification', this.showFirebaseNotification);
        if (isFirebaseConfigured) {
            import('./services/firebase.js').then(({ listenForForegroundMessages }) => (
                listenForForegroundMessages()
            )).then(unsubscribe => {
                if (this.isUnmounted) {
                    unsubscribe();
                } else {
                    this.unsubscribeForegroundMessages = unsubscribe;
                }
            }).catch(error => {
                console.error('[FCM] Foreground messaging initialization failed:', error);
            });
        }
    },
    beforeUnmount() {
        this.isUnmounted = true;
        window.removeEventListener('sync-error', this.showSyncError);
        window.removeEventListener('firebase-notification', this.showFirebaseNotification);
        this.unsubscribeForegroundMessages?.();
    },
    methods: {
        showSyncError(event) {
            this.syncError = event.detail.message;
            this.syncErrorDetails = event.detail.details || [];
        },
        dismissSyncError() {
            this.syncError = '';
            this.syncErrorDetails = [];
        },
        showFirebaseNotification(event) {
            this.pushNotification = event.detail;
        }
    }
}
</script>