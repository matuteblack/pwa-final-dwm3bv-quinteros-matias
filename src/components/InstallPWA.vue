<template>
    <button
        v-if="showInstallButton"
        @click="installApp"
        class="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition flex items-center gap-2 text-sm"
        title="Instalar app en tu dispositivo"
    >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Instalar App
    </button>
</template>

<script>
export default {
    name: 'InstallPWA',
    data() {
        return {
            showInstallButton: false,
            deferredPrompt: null
        }
    },
    mounted() {
        // Escuchar el evento beforeinstallprompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton = true;
            console.log('[PWA] Install prompt available');
        });

        // Escuchar la instalación de la aplicación
        window.addEventListener('appinstalled', () => {
            console.log('[PWA] App installed successfully');
            this.showInstallButton = false;
            this.deferredPrompt = null;
            // Opcional: mostrar mensaje de éxito o analítica
            window.dispatchEvent(new CustomEvent('pwa-installed'));
        });

        // Escuchar beforeinstallprompt nuevamente (para mejoras en iOS)
        window.addEventListener('beforeinstallprompt', () => {
            console.log('[PWA] beforeinstallprompt event fired');
        });

        // Verificar si la aplicación ya está instalada
        if (window.navigator.standalone === true) {
            console.log('[PWA] App is running in standalone mode');
            this.showInstallButton = false;
        }

        // Detectar inicio de la aplicación
        if (window.matchMedia('(display-mode: standalone)').matches) {
            console.log('[PWA] App is in standalone mode (installed)');
            this.showInstallButton = false;
        }

        // Supervisar cambios de modo de visualización
        window.matchMedia('(display-mode: standalone)').addEventListener('change', (e) => {
            if (e.matches) {
                console.log('[PWA] App entered standalone mode');
                this.showInstallButton = false;
            }
        });
    },
    methods: {
        async installApp() {
            if (!this.deferredPrompt) {
                console.warn('[PWA] No install prompt available');
                return;
            }

            // Mostrar el aviso de instalación
            this.deferredPrompt.prompt();

            // Esperar respuesta del usuario
            const { outcome } = await this.deferredPrompt.userChoice;
            
            if (outcome === 'accepted') {
                console.log('[PWA] User accepted installation');
                this.showInstallButton = false;
            } else {
                console.log('[PWA] User dismissed installation');
                // Mantener el botón visible para reintentar
            }

            // Limpiar el aviso
            this.deferredPrompt = null;
        }
    }
}
</script>

<style scoped>
button {
    animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
