<template>
    <div
        v-if="isVisible"
        class="fixed bottom-4 left-4 z-40 flex items-center gap-3 rounded-full border px-4 py-2 text-sm shadow-lg"
        :class="toneClasses"
        role="status"
    >
        <span class="font-medium">{{ message }}</span>
        <button
            v-if="canRetry"
            type="button"
            class="rounded-full bg-white/70 px-3 py-1 font-semibold hover:bg-white transition cursor-pointer"
            @click="retry"
        >
            Reintentar
        </button>
    </div>
</template>

<script>
import { syncState, processSyncQueue } from '../services/autoSync.js';

const SUCCESS_VISIBLE_MS = 3000;

export default {
    name: 'SyncStatus',
    data() {
        return {
            state: syncState,
            showSuccess: false,
            successTimer: null
        }
    },
    computed: {
        isVisible() {
            return this.state.pending > 0 || this.state.isSyncing || !this.state.isOnline || this.showSuccess;
        },
        canRetry() {
            return this.state.pending > 0 && !this.state.isSyncing && this.state.isOnline;
        },
        message() {
            const pendingText = `${this.state.pending} ${this.state.pending === 1 ? 'cambio pendiente' : 'cambios pendientes'}`;

            if (this.state.isSyncing) {
                return 'Sincronizando...';
            }
            if (!this.state.isOnline) {
                return this.state.pending > 0 ? `Sin conexión · ${pendingText}` : 'Sin conexión';
            }
            if (this.state.pending > 0) {
                return this.state.lastResult === 'error' ? `${pendingText} · falló el envío` : pendingText;
            }
            return 'Cambios sincronizados';
        },
        toneClasses() {
            if (this.state.isSyncing) {
                return 'bg-blue-50 border-blue-200 text-blue-800';
            }
            if (!this.state.isOnline || this.state.pending > 0) {
                return 'bg-amber-50 border-amber-200 text-amber-800';
            }
            return 'bg-green-50 border-green-200 text-green-800';
        }
    },
    watch: {
        'state.lastResult'(result) {
            if (result === 'success' && this.state.pending === 0) {
                this.showSuccess = true;
                clearTimeout(this.successTimer);
                this.successTimer = setTimeout(() => {
                    this.showSuccess = false;
                }, SUCCESS_VISIBLE_MS);
            }
        }
    },
    beforeUnmount() {
        clearTimeout(this.successTimer);
    },
    methods: {
        async retry() {
            await processSyncQueue();
        }
    }
}
</script>
