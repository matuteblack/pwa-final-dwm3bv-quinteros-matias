<template>
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 py-8 px-4">
        <div class="max-w-7xl mx-auto">
            
            <!-- Sección de encabezado -->
            <div class="text-center mb-12">
                <h1 class="text-4xl font-light text-gray-800 mb-4">Mis Recetas</h1>
                <p class="text-lg text-gray-600 max-w-2xl mx-auto">
                    Creá y organizá tus recetas favoritas. Tu colección personal de sabores únicos.
                </p>
            </div>

            <p v-if="serverError" class="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {{ serverError }} Se muestran las recetas guardadas en este dispositivo.
            </p>

            <!-- Barra de estadísticas y acciones -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
                <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    
                    <!-- Estadísticas -->
                    <div class="flex items-center gap-6">
                        <div class="flex items-center gap-3">
                            <div class="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <span class="text-gray-700">
                                <span class="font-semibold text-gray-800">{{ recipes.length }}</span> 
                                {{ recipes.length === 1 ? 'receta' : 'recetas' }}
                            </span>
                        </div>
                    </div>

                    <!-- Búsqueda y acciones -->
                    <div class="flex items-center gap-3">
                        <!-- Barra de búsqueda -->
                        <div class="relative">
                            <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                            </svg>
                            <input
                                v-model="searchQuery"
                                type="text"
                                placeholder="Buscar recetas..."
                                class="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-800 placeholder-gray-400 w-64"
                            />
                        </div>

                        <!-- Botón de creación -->
                        <Button 
                            to="/recetas/crear" 
                            title="Crear una nueva receta"
                        >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                            </svg>
                            Nueva Receta
                        </Button>
                    </div>
                </div>
            </div>

            <!-- Estado de carga -->
            <div v-if="isLoading" class="text-center py-16">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p class="mt-4 text-gray-600">Cargando recetas...</p>
            </div>

            <!-- Estado vacío -->
            <div v-else-if="filteredRecipes.length === 0 && !searchQuery" class="text-center py-16">
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 max-w-md mx-auto">
                    <svg class="mx-auto h-24 w-24 text-gray-300 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    <h3 class="text-xl font-semibold text-gray-800 mb-2">¡Comienza tu colección!</h3>
                    <p class="text-gray-600 mb-6">Aún no tienes recetas guardadas. Crea tu primera receta y comienza a construir tu libro de cocina personal.</p>
                    <Button to="/recetas/crear">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                        </svg>
                        Crear Mi Primera Receta
                    </Button>
                </div>
            </div>

            <!-- Sin resultados de búsqueda -->
            <div v-else-if="filteredRecipes.length === 0 && searchQuery" class="text-center py-16">
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 max-w-md mx-auto">
                    <svg class="mx-auto h-16 w-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                    <h3 class="text-lg font-semibold text-gray-800 mb-2">Sin resultados</h3>
                    <p class="text-gray-600 mb-4">No encontramos recetas que coincidan con "<span class="font-medium">{{ searchQuery }}</span>"</p>
                    <button 
                        @click="searchQuery = ''"
                        class="text-blue-600 hover:text-blue-700 font-medium transition-colors"
                    >
                        Limpiar búsqueda
                    </button>
                </div>
            </div>

            <!-- Cuadrícula de recetas -->
            <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <RecipeCard
                    v-for="recipe in filteredRecipes"
                    :key="recipe.id"
                    :recipe="recipe"
                    @delete="handleDelete"
                />
            </div>

            <!-- Botón de acción flotante (móvil) -->
            <div class="fixed bottom-6 right-6 md:hidden">
                <Button 
                    to="/recetas/crear" 
                    title="Crear una nueva receta"
                >
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                    </svg>
                </Button>
            </div>
        </div>

        <ConfirmModal
            :open="pendingDeleteId !== null"
            title="Eliminar receta"
            message="¿Estás seguro de que quieres eliminar esta receta? Esta acción no se puede deshacer."
            confirm-text="Eliminar"
            @confirm="confirmDelete"
            @cancel="pendingDeleteId = null"
        />
        <ConfirmModal
            :open="showDeleteError"
            title="No se pudo eliminar"
            message="Hubo un error al eliminar la receta. Por favor intenta de nuevo."
            cancel-text=""
            variant="primary"
            @confirm="showDeleteError = false"
            @cancel="showDeleteError = false"
        />
    </div>
</template>

<script>
import Button from '../components/Button.vue';
import RecipeCard from '../components/RecipeCard.vue';
import ConfirmModal from '../components/ConfirmModal.vue';
import { getAllRecipes, deleteRecipe, mergeRemoteRecipes } from '../services/recipes';
import { getRemoteRecipes } from '../services/autoSync.js';

export default {
    name: 'Recipes',
    components: {
        RecipeCard, Button, ConfirmModal
    },
    data() {
        return {
            recipes: [],
            searchQuery: '',
            isLoading: true,
            serverError: '',
            pendingDeleteId: null,
            showDeleteError: false
        }
    },
    computed: {
        filteredRecipes() {
            if (!this.searchQuery) {
                return this.recipes;
            }
            
            const query = this.searchQuery.toLowerCase();
            return this.recipes.filter(recipe => {
                return (
                    recipe.title.toLowerCase().includes(query) || recipe.description.toLowerCase().includes(query)
                );
            });
        }
    },
    async mounted() {
        await this.loadRecipes();
    },
    methods: {
        async loadRecipes() {
            try {
                this.recipes = getAllRecipes();
                this.isLoading = false;
                this.recipes = mergeRemoteRecipes(await getRemoteRecipes());
            } catch (error) {
                console.error('Error loading recipes:', error);
                this.serverError = 'No se pudieron actualizar las recetas desde el servidor.';
                this.recipes = getAllRecipes();
            } finally {
                this.isLoading = false;
            }
        },
        handleDelete(id) {
            this.pendingDeleteId = id;
        },
        async confirmDelete() {
            const id = this.pendingDeleteId;
            this.pendingDeleteId = null;
            try {
                await deleteRecipe(id);
                this.recipes = this.recipes.filter(recipe => recipe.id !== id);
            } catch (error) {
                console.error('Error deleting recipe:', error);
                this.showDeleteError = true;
            }
        }
    }
}
</script>