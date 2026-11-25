<template>
    <nav class="border-b border-gray-100 sticky top-0 z-50 backdrop-blur-sm bg-white/95">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                
                <!-- Logo/marca -->
                <div class="flex items-center">
                    <router-link to="/" class="flex items-center gap-3 group">
                        <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:from-blue-600 group-hover:to-blue-700 transition-all duration-200">
                            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <span class="text-xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                            Reciper
                        </span>
                    </router-link>
                </div>

                <!-- Navegación de escritorio -->
                <div class="hidden md:flex items-center space-x-1">
                    <router-link 
                        to="/" 
                        class="nav-link px-4 py-2 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                        :class="{ 'text-blue-600 bg-blue-50': $route.path === '/' }"
                    >
                        <div class="flex items-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Inicio
                        </div>
                    </router-link>
                    
                    <router-link 
                        to="/recetas" 
                        class="nav-link px-4 py-2 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                        :class="{ 'text-blue-600 bg-blue-50': $route.path.startsWith('/recetas') }"
                    >
                        <div class="flex items-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Recetas
                        </div>
                    </router-link>
                    
                    <router-link 
                        to="/nosotros" 
                        class="nav-link px-4 py-2 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                        :class="{ 'text-blue-600 bg-blue-50': $route.path === '/nosotros' }"
                    >
                        <div class="flex items-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Nosotros
                        </div>
                    </router-link>

                    <router-link
                        to="/cuenta"
                        class="nav-link px-4 py-2 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                        :class="{ 'text-blue-600 bg-blue-50': $route.path === '/cuenta' }"
                    >
                        Mi cuenta
                    </router-link>
                </div>

                <!-- Acciones de instalación y creación -->
                <div class="flex items-center gap-2">
                    <InstallPWA />
                    <div class="hidden md:flex">
                        <Button to="/recetas/crear">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Nueva Receta
                        </Button>
                    </div>
                </div>

                <!-- Botón de menú móvil -->
                <div class="md:hidden">
                    <button 
                        @click="toggleMobileMenu"
                        class="p-2 rounded-lg text-gray-700 cursor-pointer hover:text-blue-600 hover:bg-blue-50 transition duration-200"
                    >
                        <svg v-show="!mobileMenuOpen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                        <svg v-show="mobileMenuOpen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            <!-- Menú móvil -->
            <div v-if="mobileMenuOpen" class="md:hidden border-t border-gray-100 py-4">
                <div class="space-y-2">
                    <router-link 
                        to="/" 
                        @click="closeMobileMenu"
                        class="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                        :class="{ 'text-blue-600 bg-blue-50': $route.path === '/' }"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        Inicio
                    </router-link>
                    
                    <router-link 
                        to="/recetas" 
                        @click="closeMobileMenu"
                        class="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                        :class="{ 'text-blue-600 bg-blue-50': $route.path.startsWith('/recetas') }"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Recetas
                    </router-link>
                    
                    <router-link 
                        to="/nosotros" 
                        @click="closeMobileMenu"
                        class="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                        :class="{ 'text-blue-600 bg-blue-50': $route.path === '/nosotros' }"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Nosotros
                    </router-link>

                    <router-link
                        to="/cuenta"
                        @click="closeMobileMenu"
                        class="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium"
                        :class="{ 'text-blue-600 bg-blue-50': $route.path === '/cuenta' }"
                    >
                        Mi cuenta
                    </router-link>
                    
                    <div class="pt-2">
                        <Button 
                            to="/recetas/crear" 
                            @click="closeMobileMenu"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Nueva Receta
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    </nav>
</template>

<script>
import Button from './Button.vue';
import InstallPWA from './InstallPWA.vue';

export default {
    name: 'Navbar',
    components: {
        Button,
        InstallPWA
    },
    data() {
        return {
            mobileMenuOpen: false
        }
    },
    methods: {
        toggleMobileMenu() {
            this.mobileMenuOpen = !this.mobileMenuOpen;
        },
        closeMobileMenu() {
            this.mobileMenuOpen = false;
        }
    },
    mounted() {
        document.addEventListener('click', (e) => {
            const nav = this.$el;
            if (!nav.contains(e.target)) {
                this.mobileMenuOpen = false;
            }
        });
    }
}
</script>