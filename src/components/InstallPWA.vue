<template>
    <button
        v-if="showInstallButton"
        type="button"
        @click="installApp"
        class="px-3 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition flex items-center gap-2 text-sm cursor-pointer"
        aria-label="Instalar aplicación"
        title="Instalar app en tu dispositivo"
    >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        <span class="hidden sm:inline">Instalar App</span>
    </button>
</template>

<script>
export default {
    name: 'InstallPWA',
    data() {
        return {
            showInstallButton: false,
            deferredPrompt: null,
            displayModeQuery: null
        }
    },
    mounted() {
        window.addEventListener('beforeinstallprompt', this.onBeforeInstallPrompt);
        window.addEventListener('appinstalled', this.onAppInstalled);

        this.displayModeQuery = window.matchMedia('(display-mode: standalone)');
        this.displayModeQuery.addEventListener('change', this.onDisplayModeChange);
        this.updateInstalledState();
    },
    beforeUnmount() {
        window.removeEventListener('beforeinstallprompt', this.onBeforeInstallPrompt);
        window.removeEventListener('appinstalled', this.onAppInstalled);
        this.displayModeQuery?.removeEventListener('change', this.onDisplayModeChange);
    },
    methods: {
        updateInstalledState() {
            const isInstalled = window.navigator.standalone === true
                || this.displayModeQuery?.matches === true;
            if (isInstalled) {
                this.showInstallButton = false;
                this.deferredPrompt = null;
            }
        },
        onBeforeInstallPrompt(event) {
            event.preventDefault();
            if (window.navigator.standalone === true || this.displayModeQuery?.matches) {
                return;
            }
            this.deferredPrompt = event;
            this.showInstallButton = true;
        },
        onAppInstalled() {
            this.showInstallButton = false;
            this.deferredPrompt = null;
            window.dispatchEvent(new CustomEvent('pwa-installed'));
        },
        onDisplayModeChange(event) {
            if (event.matches) {
                this.showInstallButton = false;
                this.deferredPrompt = null;
            }
        },
        async installApp() {
            if (!this.deferredPrompt) {
                this.showInstallButton = false;
                return;
            }

            const installPrompt = this.deferredPrompt;
            this.deferredPrompt = null;
            this.showInstallButton = false;

            try {
                await installPrompt.prompt();
                const { outcome } = await installPrompt.userChoice;
                console.log(`[PWA] Install prompt ${outcome}`);
            } catch (error) {
                console.error('[PWA] Failed to show install prompt:', error);
            }
        }
    }
}
</script>
